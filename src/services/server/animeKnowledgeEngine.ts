import type {
  AnimeCharacterDetail,
  AnimeRankingBadge,
  AnimeStaffMember,
  SpecialItem,
  VerifiedAnimeItem,
} from '../../types';

export interface CharacterLookupResult {
  id: number;
  name: string;
  nativeName?: string;
  alternativeNames?: string[];
  description: string;
  image?: string | null;
  siteUrl: string;
  mediaTitles: { title: string; format?: string; startYear?: number; siteUrl?: string }[];
}

export interface CriteriaSearchParams {
  search?: string;
  genres?: string[];
  startYear?: number;
  endYear?: number;
  minEpisodes?: number;
  maxEpisodes?: number;
  status?: 'RELEASING' | 'FINISHED' | 'NOT_YET_RELEASED';
  format?: 'TV' | 'MOVIE' | 'OVA' | 'ONA' | 'SPECIAL';
  sort?: 'POPULARITY_DESC' | 'SCORE_DESC' | 'TRENDING_DESC' | 'START_DATE_DESC';
  perPage?: number;
}

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const mediaCache = new Map<string, CacheEntry<VerifiedAnimeItem | null>>();
const listCache = new Map<string, CacheEntry<VerifiedAnimeItem[]>>();
const charCache = new Map<string, CacheEntry<CharacterLookupResult | null>>();

const MEDIA_TTL_MS = 1000 * 60 * 30; // 30 minutes
const LIST_TTL_MS = 1000 * 60 * 15; // 15 minutes
const JIKAN_COOLDOWN_MS = 1000 * 60 * 15; // 15 minutes cooldown after timeout/connect error
let lastJikanCallAt = 0;
let jikanUnreachableUntil = 0;
let jikanQueue: Promise<any> = Promise.resolve();
let lastAniListCallAt = 0;
let aniListQueue: Promise<any> = Promise.resolve();

export function isJikanUnavailable(): boolean {
  return Date.now() < jikanUnreachableUntil;
}

export function markJikanUnavailable(durationMs = JIKAN_COOLDOWN_MS): void {
  jikanUnreachableUntil = Math.max(jikanUnreachableUntil, Date.now() + durationMs);
}

async function throttledAniListPost(query: string, variables: Record<string, any>, timeoutMs = 5500): Promise<any | null> {
  const run = async (): Promise<any | null> => {
    const gap = Math.max(0, 220 - (Date.now() - lastAniListCallAt));
    if (gap > 0) await new Promise((r) => setTimeout(r, gap));
    lastAniListCallAt = Date.now();

    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch('https://graphql.anilist.co', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ query, variables }),
          signal: AbortSignal.timeout(timeoutMs),
        });
        if (res.status === 429 && attempt === 0) {
          const retryAfter = parseInt(res.headers.get('retry-after') || '1', 10);
          await new Promise((r) => setTimeout(r, Math.min(2000, Math.max(700, retryAfter * 1000))));
          continue;
        }
        if (!res.ok) return null;
        return await res.json();
      } catch {
        if (attempt === 1) return null;
      }
    }
    return null;
  };

  // Serialize burst spacing cleanly without dropping calls
  const next = aniListQueue.then(run, run);
  aniListQueue = next.catch(() => null);
  return next;
}

export function slugifyTitle(title: string): string {
  if (!title) return '';
  return title
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

function stripHtml(text?: string | null): string {
  if (!text) return '';
  return text
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]*>?/gm, '')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&#039;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();
}

async function throttledJikanFetch(url: string, timeoutMs = 2800): Promise<Response | null> {
  if (isJikanUnavailable()) {
    return null;
  }

  const run = async (): Promise<Response | null> => {
    if (isJikanUnavailable()) {
      return null;
    }
    const gap = Math.max(0, 400 - (Date.now() - lastJikanCallAt));
    if (gap > 0) {
      await new Promise((r) => setTimeout(r, gap));
    }
    lastJikanCallAt = Date.now();
    try {
      const res = await fetch(url, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (res.status >= 500) {
        markJikanUnavailable();
      }
      return res;
    } catch {
      markJikanUnavailable();
      return null;
    }
  };

  const next = jikanQueue.then(run, run);
  jikanQueue = next.catch(() => null);
  return next;
}

function normalizeWatchPlatformsFromAniList(
  externalLinks?: any[],
  streamingEpisodes?: any[],
  title?: string,
  siteUrl?: string
) {
  const platforms: any[] = [];
  const seenUrls = new Set<string>();
  const seenNames = new Set<string>();

  const add = (name: string, url: string, source: string, type: 'streaming' | 'external', verified: boolean) => {
    if (!name || !url || typeof url !== 'string') return;
    const cleanUrl = url.trim();
    const cleanName = name.trim();
    if (!cleanUrl || cleanUrl === '#' || seenUrls.has(cleanUrl) || seenNames.has(cleanName.toLowerCase())) return;
    seenUrls.add(cleanUrl);
    seenNames.add(cleanName.toLowerCase());
    platforms.push({
      name: cleanName,
      url: cleanUrl,
      source,
      type,
      verified,
      verifiedAnimeSpecific: verified,
    });
  };

  if (Array.isArray(externalLinks)) {
    for (const l of externalLinks) {
      const siteName = l.site || l.name || '';
      const isStreaming =
        String(l.type || '').toLowerCase() === 'streaming' ||
        /crunchyroll|netflix|hulu|disney|funimation|hidive|amazon|prime|bilibili|iqiyi|tubi|muse|ani-one/i.test(siteName);
      add(siteName, l.url, 'AniList', isStreaming ? 'streaming' : 'external', true);
    }
  }

  if (Array.isArray(streamingEpisodes)) {
    for (const s of streamingEpisodes) {
      add(s.site || s.name || 'Streaming', s.url, 'AniList', 'streaming', true);
    }
  }

  add('AnimeXstream', 'https://animexstream.site/', 'configured-external-provider', 'external', false);
  add('AniMovie', 'https://animovie.ai.studio', 'configured-external-provider', 'external', false);
  if (siteUrl) {
    add('AniList Details', siteUrl, 'AniList', 'external', true);
  }

  return platforms;
}

function normalizeWatchLinksFromAniList(externalLinks?: any[], streamingEpisodes?: any[]) {
  const watchLinks: { site: string; url: string; type?: string }[] = [];
  const seen = new Set<string>();

  const add = (site: string, url: string, type = 'streaming') => {
    if (!url || typeof url !== 'string') return;
    const clean = url.trim();
    if (!clean || clean === '#' || seen.has(clean)) return;
    seen.add(clean);
    watchLinks.push({ site: (site || 'Official Streaming').trim(), url: clean, type });
  };

  if (Array.isArray(externalLinks)) {
    for (const l of externalLinks) {
      if (l?.url) {
        const siteName = l.site || l.name || '';
        const isStreaming =
          String(l.type || '').toLowerCase() === 'streaming' ||
          /crunchyroll|netflix|hulu|disney|funimation|hidive|amazon|prime|bilibili|iqiyi|tubi|muse|ani-one/i.test(siteName);
        if (isStreaming) add(siteName, l.url, 'streaming');
      }
    }
  }

  if (Array.isArray(streamingEpisodes)) {
    for (const s of streamingEpisodes) {
      if (s?.url) add(s.site || s.name || 'Streaming Episode', s.url, 'episode');
    }
  }

  return watchLinks;
}

function categorizeStaffRole(role: string): AnimeStaffMember['category'] {
  const lower = (role || '').toLowerCase();
  if (/original creator|original story|creator|mangaka|author/i.test(lower)) return 'Original Creator';
  if (/director|storyboard|chief director/i.test(lower)) return 'Director';
  if (/script|series composition|screenplay|writer/i.test(lower)) return 'Writer';
  if (/music|composer|sound director/i.test(lower)) return 'Music';
  if (/producer|planning|executive/i.test(lower)) return 'Producer';
  return 'Studio Staff';
}

function formatFuzzyDate(d?: { year?: number; month?: number; day?: number } | null): string | undefined {
  if (!d?.year) return undefined;
  if (!d.month) return `${d.year}`;
  const m = String(d.month).padStart(2, '0');
  if (!d.day) return `${d.year}-${m}`;
  return `${d.year}-${m}-${String(d.day).padStart(2, '0')}`;
}

export function mapAniListMediaToVerifiedItem(media: any): VerifiedAnimeItem | null {
  if (!media || !media.title) return null;
  const mainTitle = media.title.english || media.title.romaji || media.title.native;
  if (!mainTitle) return null;

  const year = media.seasonYear || media.startDate?.year || undefined;
  const seasonLabel =
    media.season && (media.seasonYear || year)
      ? `${media.season.charAt(0) + media.season.slice(1).toLowerCase()} ${media.seasonYear || year}`
      : media.format || undefined;

  const statusMap: Record<string, VerifiedAnimeItem['status']> = {
    RELEASING: 'Airing',
    FINISHED: 'Finished',
    NOT_YET_RELEASED: 'Upcoming',
    CANCELLED: 'Finished',
    HIATUS: 'Airing',
  };

  const status: VerifiedAnimeItem['status'] = statusMap[media.status] || 'Unknown';
  const trailerSite = (media.trailer?.site || 'youtube').toLowerCase();
  const isYt = trailerSite === 'youtube' && Boolean(media.trailer?.id);

  const studioEdges: any[] = Array.isArray(media.studios?.edges) ? media.studios.edges : [];
  const mainStudios: string[] = studioEdges
    .filter((e) => e?.isMain && e?.node?.name)
    .map((e) => e.node.name);
  const producerCompanies: string[] = studioEdges
    .filter((e) => !e?.isMain && e?.node?.name)
    .map((e) => e.node.name);
  const fallbackStudios: string[] = Array.isArray(media.studios?.nodes)
    ? media.studios.nodes.map((s: any) => s?.name).filter(Boolean)
    : [];
  const studios = Array.from(new Set(mainStudios.length > 0 ? mainStudios : fallbackStudios));
  const producers = Array.from(new Set(producerCompanies));

  const staff: AnimeStaffMember[] = Array.isArray(media.staff?.edges)
    ? media.staff.edges
        .map((e: any) => ({
          name: e?.node?.name?.full || '',
          role: e?.role || 'Staff',
          category: categorizeStaffRole(e?.role || ''),
        }))
        .filter((s: AnimeStaffMember) => Boolean(s.name))
        .slice(0, 12)
    : [];

  const characters: AnimeCharacterDetail[] = Array.isArray(media.characters?.edges)
    ? media.characters.edges
        .map((e: any) => {
          const jpActors = Array.isArray(e?.voiceActors)
            ? e.voiceActors.map((va: any) => ({
                name: va?.name?.full || '',
                language: va?.languageV2 || 'Japanese',
                image: va?.image?.large || undefined,
              }))
            : [];
          const enActors = Array.isArray(e?.voiceActorsEn)
            ? e.voiceActorsEn.map((va: any) => ({
                name: va?.name?.full || '',
                language: va?.languageV2 || 'English',
              }))
            : [];
          const voiceActors = [...jpActors, ...enActors].filter((v) => Boolean(v.name)).slice(0, 4);

          return {
            name: e?.node?.name?.full || '',
            nativeName: e?.node?.name?.native || undefined,
            role: e?.role || 'Character',
            image: e?.node?.image?.large || undefined,
            url: e?.node?.siteUrl || undefined,
            description: stripHtml(e?.node?.description).slice(0, 420) || undefined,
            voiceActors: voiceActors.length > 0 ? voiceActors : undefined,
          };
        })
        .filter((c: AnimeCharacterDetail) => Boolean(c.name))
        .slice(0, 12)
    : [];

  const relations: NonNullable<VerifiedAnimeItem['relations']> = Array.isArray(media.relations?.edges)
    ? media.relations.edges
        .filter((e: any) => e?.node && (e.node.type === 'ANIME' || e.relationType === 'ADAPTATION' || e.relationType === 'SOURCE'))
        .map((e: any) => {
          const relTitle = e.node.title?.english || e.node.title?.romaji || '';
          return {
            relationType: e.relationType || 'RELATED',
            title: relTitle,
            format: e.node.format || e.node.type,
            slug: e.node.type === 'ANIME' ? slugifyTitle(relTitle) : undefined,
            year: e.node.startDate?.year || undefined,
            url: e.node.siteUrl || undefined,
            poster: e.node.coverImage?.large || null,
          };
        })
        .filter((r: any) => Boolean(r.title))
        .slice(0, 18)
    : [];

  const watchLinks = normalizeWatchLinksFromAniList(media.externalLinks, media.streamingEpisodes);
  const siteUrl = media.siteUrl || `https://anilist.co/anime/${media.id}`;
  const watchPlatforms = normalizeWatchPlatformsFromAniList(media.externalLinks, media.streamingEpisodes, mainTitle, siteUrl);

  const seasonsList = relations
    .filter((r) => (r.format === 'TV' || r.relationType === 'PREQUEL' || r.relationType === 'SEQUEL') && r.format !== 'MOVIE')
    .slice(0, 10)
    .map((r, idx) => ({
      seasonNumber: idx + 1,
      title: r.title,
      releaseYear: r.year,
      episodes: 'See entry',
      status: 'Finished' as const,
      poster: r.poster || null,
      watchUrl: r.url,
    }));

  const moviesList: SpecialItem[] = relations
    .filter((r) => r.format === 'MOVIE')
    .slice(0, 12)
    .map((r) => ({
      type: 'Movie',
      title: r.title,
      releaseYear: r.year,
      poster: r.poster || null,
      watchUrl: r.url,
    }));

  const specialsList: SpecialItem[] = relations
    .filter((r) => r.format === 'OVA' || r.format === 'ONA' || r.format === 'SPECIAL')
    .slice(0, 12)
    .map((r) => ({
      type: r.format === 'OVA' ? 'OVA' : r.format === 'ONA' ? 'ONA' : 'Special',
      title: r.title,
      releaseYear: r.year,
      poster: r.poster || null,
      watchUrl: r.url,
    }));

  const rankings: AnimeRankingBadge[] = Array.isArray(media.rankings)
    ? media.rankings
        .slice(0, 6)
        .map((r: any) => ({
          rank: r.rank,
          type: r.type,
          allTime: Boolean(r.allTime),
          year: r.year || null,
          season: r.season || null,
          context: r.context || 'ranking',
        }))
    : [];

  const similarRecommendations = Array.isArray(media.recommendations?.nodes)
    ? media.recommendations.nodes
        .map((n: any) => n?.mediaRecommendation)
        .filter((mr: any) => Boolean(mr?.title?.english || mr?.title?.romaji))
        .map((mr: any) => {
          const recTitle = mr.title.english || mr.title.romaji;
          return {
            title: recTitle,
            slug: slugifyTitle(recTitle),
            poster: mr.coverImage?.large || null,
            year: mr.startDate?.year || undefined,
            rating: mr.averageScore ? Number((mr.averageScore / 10).toFixed(1)) : undefined,
            format: mr.format || 'TV',
          };
        })
        .slice(0, 8)
    : [];

  const synonyms: string[] = Array.from(
    new Set([
      ...(media.title.romaji && media.title.romaji !== mainTitle ? [media.title.romaji] : []),
      ...(Array.isArray(media.synonyms)
        ? media.synonyms.filter((s: any) => typeof s === 'string' && s.trim().length > 1).slice(0, 5)
        : []),
    ])
  );

  const sourceLabelMap: Record<string, string> = {
    ORIGINAL: 'Original Screenplay',
    MANGA: 'Manga',
    LIGHT_NOVEL: 'Light Novel',
    VISUAL_NOVEL: 'Visual Novel',
    VIDEO_GAME: 'Video Game',
    WEB_NOVEL: 'Web Novel',
    NOVEL: 'Novel',
    OTHER: 'Other Media',
  };
  const sourceMaterial = media.source ? sourceLabelMap[media.source] || media.source : undefined;

  const mangaRelation = relations.find((r) => r.relationType === 'ADAPTATION' || r.relationType === 'SOURCE' || r.format === 'MANGA' || r.format === 'NOVEL');
  const sourceLinks: { title: string; url: string }[] = [{ title: 'AniList Official Database', url: siteUrl }];
  if (media.idMal) {
    sourceLinks.push({ title: 'MyAnimeList Official Page', url: `https://myanimelist.net/anime/${media.idMal}` });
  }

  const releaseDateStr = formatFuzzyDate(media.startDate);
  const endDateStr = formatFuzzyDate(media.endDate);

  const tags: string[] = Array.isArray(media.tags)
    ? media.tags
        .filter((t: any) => !t.isMediaSpoiler && (t.rank || 0) >= 60)
        .slice(0, 10)
        .map((t: any) => t.name)
    : [];

  const episodeDisplay = media.episodes
    ? `${media.episodes} ${media.format === 'MOVIE' ? 'Movie' : 'Episodes'}`
    : status === 'Airing'
    ? media.nextAiringEpisode
      ? `Ongoing (Ep ${media.nextAiringEpisode.episode - 1}+)`
      : 'Ongoing'
    : status === 'Upcoming'
    ? 'Upcoming / TBA'
    : 'Check Official Schedule';

  const nowIso = new Date().toISOString();

  return {
    id: `anilist-${media.id}`,
    mal_id: media.idMal || undefined,
    idMal: media.idMal || media.id,
    canonicalSlug: slugifyTitle(mainTitle),
    title: mainTitle,
    englishTitle: media.title.english || mainTitle,
    japaneseTitle: media.title.native || '',
    synonyms: synonyms.length > 0 ? synonyms : undefined,
    poster: media.coverImage?.extraLarge || media.coverImage?.large || null,
    bannerImage: media.bannerImage || media.coverImage?.extraLarge || undefined,
    verificationStatus: 'SUCCESS',
    status,
    format: media.format || 'TV',
    duration: media.duration || undefined,
    rating: media.averageScore ? Number((media.averageScore / 10).toFixed(1)) : undefined,
    ratingSource: media.averageScore ? 'AniList Community Score' : undefined,
    year,
    season: seasonLabel,
    seasonYear: media.seasonYear || year,
    seasons: media.format === 'MOVIE' ? 'Theatrical Movie' : 'TV Series',
    episodes: episodeDisplay,
    episodeBreakdown: {
      tvEpisodes: episodeDisplay,
      tvSeasons: media.format === 'MOVIE' ? 'Movie' : `${Math.max(1, seasonsList.length)} Entry`,
      movies: moviesList.length,
      specials: specialsList.length,
    },
    genres: Array.isArray(media.genres) ? media.genres : [],
    tags,
    studios,
    producers: producers.length > 0 ? producers : undefined,
    staff,
    characters,
    rankings: rankings.length > 0 ? rankings : undefined,
    relations,
    similarRecommendations: similarRecommendations.length > 0 ? similarRecommendations : undefined,
    moviesList: moviesList.length > 0 ? moviesList : undefined,
    specialsList: specialsList.length > 0 ? specialsList : undefined,
    nextAiringEpisode: media.nextAiringEpisode || null,
    hindiDub: 'Unknown',
    englishDub: watchLinks.some((w) => /crunchyroll|netflix|hulu/i.test(w.site)) ? 'Verified' : 'Unknown',
    streaming: watchLinks.map((w) => ({ name: w.site, url: w.url, verified: true })),
    externalLinks: media.externalLinks || [],
    streamingEpisodes: media.streamingEpisodes || [],
    watchLinks,
    watchPlatforms,
    releaseDate: releaseDateStr,
    endDate: endDateStr,
    sourceMaterial,
    animexstreamUrl: 'https://animexstream.site/',
    animovieUrl: 'https://animovie.ai.studio',
    siteUrl,
    synopsis: stripHtml(media.description),
    popularity: media.popularity || undefined,
    seasonsList: seasonsList.length > 0 ? seasonsList : undefined,
    trailer: isYt
      ? {
          id: media.trailer.id,
          site: 'youtube',
          thumbnail: media.trailer.thumbnail || `https://img.youtube.com/vi/${media.trailer.id}/hqdefault.jpg`,
        }
      : null,
    trailerYoutubeId: isYt ? media.trailer.id : undefined,
    trailerEmbedUrl: isYt ? `https://www.youtube.com/embed/${media.trailer.id}` : undefined,
    trailerUrl: isYt ? `https://www.youtube.com/watch?v=${media.trailer.id}` : undefined,
    mangaSource: mangaRelation
      ? {
          isMangaBased: true,
          sourceType: mangaRelation.format || sourceMaterial || 'Adaptation',
          mangaTitle: mangaRelation.title,
          url: mangaRelation.url,
        }
      : undefined,
    sourceLinks,
    sourceAttribution: 'AniList GraphQL & Multi-Source Metadata',
    lastUpdated: nowIso,
  };
}

const RICH_ANILIST_MEDIA_FIELDS = `
  id
  idMal
  siteUrl
  title { romaji english native }
  synonyms
  format
  source
  duration
  season
  seasonYear
  episodes
  status
  description(asHtml: false)
  coverImage { extraLarge large }
  bannerImage
  genres
  tags { name rank isMediaSpoiler }
  averageScore
  popularity
  startDate { year month day }
  endDate { year month day }
  nextAiringEpisode { episode airingAt timeUntilAiring }
  studios { edges { isMain node { name siteUrl } } }
  rankings { rank type allTime year season context }
  recommendations(sort: RATING_DESC, perPage: 6) {
    nodes {
      mediaRecommendation {
        title { english romaji }
        format
        startDate { year }
        coverImage { large }
        averageScore
      }
    }
  }
  staff(sort: RELEVANCE, perPage: 12) {
    edges {
      role
      node { name { full } }
    }
  }
  characters(sort: [ROLE, FAVOURITES_DESC], perPage: 12) {
    edges {
      role
      node {
        name { full native }
        description(asHtml: false)
        siteUrl
        image { large }
      }
      voiceActors(language: JAPANESE, sort: RELEVANCE) {
        name { full }
        languageV2
        image { large }
      }
      voiceActorsEn: voiceActors(language: ENGLISH, sort: RELEVANCE) {
        name { full }
        languageV2
      }
    }
  }
  relations {
    edges {
      relationType
      node {
        id
        idMal
        type
        format
        status
        title { romaji english }
        startDate { year }
        coverImage { large }
        siteUrl
      }
    }
  }
  trailer { id site thumbnail }
  externalLinks { site url type }
  streamingEpisodes { title url site thumbnail }
`;

export async function fetchAniListRichMediaByTitle(title: string): Promise<VerifiedAnimeItem | null> {
  const clean = title.trim();
  if (!clean) return null;
  const cacheKey = clean.toLowerCase();
  const cached = mediaCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const query = `
    query ($search: String) {
      Page(page: 1, perPage: 8) {
        media(search: $search, type: ANIME, isAdult: false, sort: [SEARCH_MATCH, POPULARITY_DESC]) {
          ${RICH_ANILIST_MEDIA_FIELDS}
        }
      }
    }
  `;

  try {
    const json = await throttledAniListPost(query, { search: clean }, 5500);
    const list = json?.data?.Page?.media;
    if (Array.isArray(list) && list.length > 0) {
      const targetSlug = slugifyTitle(clean);
      const scored = list.map((m: any) => {
        const engSlug = slugifyTitle(m.title?.english || '');
        const romSlug = slugifyTitle(m.title?.romaji || '');
        let score = (m.popularity || 0) / 50000;
        if (engSlug === targetSlug || romSlug === targetSlug) score += 1000;
        else if ((engSlug && engSlug.startsWith(targetSlug)) || (romSlug && romSlug.startsWith(targetSlug))) score += 250;
        else if ((engSlug && engSlug.includes(targetSlug)) || (romSlug && romSlug.includes(targetSlug))) score += 120;
        if (m.format === 'TV' || m.format === 'MOVIE') score += 40;
        if (m.format === 'SPECIAL' || m.format === 'MUSIC') score -= 30;
        return { score, media: m };
      });
      scored.sort((a: any, b: any) => b.score - a.score);
      const bestMedia = scored[0]?.media;
      const mapped = mapAniListMediaToVerifiedItem(bestMedia);
      mediaCache.set(cacheKey, { data: mapped, expiresAt: Date.now() + MEDIA_TTL_MS });
      return mapped;
    }
  } catch (err) {
    console.warn(`[KnowledgeEngine] AniList title lookup failed for "${clean}":`, err instanceof Error ? err.message : err);
  }

  return null;
}

export async function fetchJikanRichAnimeByTitle(title: string): Promise<VerifiedAnimeItem | null> {
  const clean = title.trim();
  if (!clean) return null;

  try {
    const res = await throttledJikanFetch(`https://api.jikan.moe/v4/anime?q=${encodeURIComponent(clean)}&limit=1`);
    if (!res || !res.ok) return null;
    const json = await res.json();
    const item = json?.data?.[0];
    if (!item) return null;

    const malTitle = item.title_english || item.title;
    const year = item.year || (item.aired?.from ? new Date(item.aired.from).getFullYear() : undefined);
    const status: VerifiedAnimeItem['status'] = item.status?.includes('Currently')
      ? 'Airing'
      : item.status?.includes('Finished')
      ? 'Finished'
      : 'Upcoming';

    const studios: string[] = Array.isArray(item.studios) ? item.studios.map((s: any) => s.name).filter(Boolean) : [];
    const genres: string[] = Array.isArray(item.genres) ? item.genres.map((g: any) => g.name).filter(Boolean) : [];
    const streaming = Array.isArray(item.streaming)
      ? item.streaming.map((s: any) => ({ name: s.name, url: s.url, verified: true }))
      : [];
    const watchLinks = streaming.map((s: any) => ({ site: s.name, url: s.url, type: 'streaming' }));
    const watchPlatforms = normalizeWatchPlatformsFromAniList(streaming, [], malTitle, item.url);

    return {
      id: `jikan-${item.mal_id}`,
      mal_id: item.mal_id,
      idMal: item.mal_id,
      canonicalSlug: slugifyTitle(malTitle),
      title: malTitle,
      englishTitle: item.title_english || malTitle,
      japaneseTitle: item.title_japanese || '',
      poster: item.images?.jpg?.large_image_url || item.images?.jpg?.image_url || null,
      verificationStatus: 'SUCCESS',
      status,
      format: item.type || 'TV',
      rating: item.score || undefined,
      year,
      season: item.season ? `${item.season.charAt(0).toUpperCase() + item.season.slice(1)} ${year || ''}` : undefined,
      seasonYear: year,
      seasons: item.type === 'Movie' ? 'Theatrical Movie' : 'TV Series',
      episodes: item.episodes ? `${item.episodes} Episodes` : status === 'Airing' ? 'Ongoing' : 'TBA',
      episodeBreakdown: {
        tvEpisodes: item.episodes ? `${item.episodes} Episodes` : 'TBA',
        tvSeasons: '1 Entry',
      },
      genres,
      studios,
      hindiDub: 'Unknown',
      englishDub: 'Unknown',
      streaming,
      watchLinks,
      watchPlatforms,
      animexstreamUrl: 'https://animexstream.site/',
      animovieUrl: 'https://animovie.ai.studio',
      siteUrl: item.url || `https://myanimelist.net/anime/${item.mal_id}`,
      synopsis: item.synopsis || '',
      trailer: item.trailer?.youtube_id
        ? {
            id: item.trailer.youtube_id,
            site: 'youtube',
            thumbnail: item.trailer.images?.medium_image_url || `https://img.youtube.com/vi/${item.trailer.youtube_id}/hqdefault.jpg`,
          }
        : null,
      trailerUrl: item.trailer?.url,
      trailerEmbedUrl: item.trailer?.embed_url,
      trailerYoutubeId: item.trailer?.youtube_id,
      sourceLinks: [{ title: 'MyAnimeList Official Page', url: item.url || `https://myanimelist.net/anime/${item.mal_id}` }],
      sourceAttribution: 'Jikan / MyAnimeList Official Data',
      lastUpdated: new Date().toISOString(),
    };
  } catch {
    markJikanUnavailable();
    return null;
  }
}

export async function searchAniListCriteria(params: CriteriaSearchParams): Promise<VerifiedAnimeItem[]> {
  const key = JSON.stringify(params);
  const cached = listCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const query = `
    query (
      $search: String,
      $genre_in: [String],
      $startDate_greater: FuzzyDateInt,
      $startDate_lesser: FuzzyDateInt,
      $episodes_greater: Int,
      $episodes_lesser: Int,
      $status: MediaStatus,
      $format: MediaFormat,
      $sort: [MediaSort],
      $perPage: Int
    ) {
      Page(page: 1, perPage: $perPage) {
        media(
          type: ANIME,
          isAdult: false,
          search: $search,
          genre_in: $genre_in,
          startDate_greater: $startDate_greater,
          startDate_lesser: $startDate_lesser,
          episodes_greater: $episodes_greater,
          episodes_lesser: $episodes_lesser,
          status: $status,
          format: $format,
          sort: $sort
        ) {
          ${RICH_ANILIST_MEDIA_FIELDS}
        }
      }
    }
  `;

  const variables: Record<string, any> = {
    perPage: Math.min(params.perPage || 10, 20),
    sort: [params.sort || 'POPULARITY_DESC'],
  };
  if (params.search) variables.search = params.search;
  if (params.genres && params.genres.length > 0) variables.genre_in = params.genres;
  if (params.startYear) variables.startDate_greater = params.startYear * 10000 + 100;
  if (params.endYear) variables.startDate_lesser = params.endYear * 10000 + 1231;
  if (params.minEpisodes) variables.episodes_greater = params.minEpisodes - 1;
  if (params.maxEpisodes) variables.episodes_lesser = params.maxEpisodes + 1;
  if (params.status) variables.status = params.status;
  if (params.format) variables.format = params.format;

  try {
    const json = await throttledAniListPost(query, variables, 5500);
    const mediaList = json?.data?.Page?.media;
    if (Array.isArray(mediaList)) {
      const items = mediaList
        .map(mapAniListMediaToVerifiedItem)
        .filter((x): x is VerifiedAnimeItem => Boolean(x));
      listCache.set(key, { data: items, expiresAt: Date.now() + LIST_TTL_MS });
      return items;
    }
  } catch (err) {
    console.warn('[KnowledgeEngine] AniList criteria search error:', err instanceof Error ? err.message : err);
  }
  return [];
}

export async function searchAniListCharacter(name: string): Promise<CharacterLookupResult | null> {
  const clean = name.trim();
  if (!clean) return null;
  const key = clean.toLowerCase();
  const cached = charCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const query = `
    query ($search: String) {
      Character(search: $search, sort: FAVOURITES_DESC) {
        id
        name { full native alternative }
        description(asHtml: false)
        siteUrl
        image { large }
        media(sort: POPULARITY_DESC, page: 1, perPage: 5, type: ANIME) {
          nodes {
            title { english romaji }
            format
            startDate { year }
            siteUrl
          }
        }
      }
    }
  `;

  try {
    const json = await throttledAniListPost(query, { search: clean }, 4500);
    const ch = json?.data?.Character;
      if (ch) {
        const result: CharacterLookupResult = {
          id: ch.id,
          name: ch.name?.full || clean,
          nativeName: ch.name?.native || undefined,
          alternativeNames: Array.isArray(ch.name?.alternative) ? ch.name.alternative.filter(Boolean) : [],
          description: stripHtml(ch.description).slice(0, 1200),
          image: ch.image?.large || null,
          siteUrl: ch.siteUrl || `https://anilist.co/character/${ch.id}`,
          mediaTitles: Array.isArray(ch.media?.nodes)
            ? ch.media.nodes.map((m: any) => ({
                title: m.title?.english || m.title?.romaji || '',
                format: m.format,
                startYear: m.startDate?.year,
                siteUrl: m.siteUrl,
              }))
            : [],
        };
        charCache.set(key, { data: result, expiresAt: Date.now() + MEDIA_TTL_MS });
        return result;
      }
  } catch (err) {
    console.warn(`[KnowledgeEngine] Character lookup failed for "${clean}":`, err instanceof Error ? err.message : err);
  }
  return null;
}

export async function fetchJikanSeasonalAnime(mode: 'now' | 'upcoming' | 'top', limit = 15): Promise<VerifiedAnimeItem[]> {
  const key = `jikan-${mode}-${limit}`;
  const cached = listCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const fallbackFromAniList = async (): Promise<VerifiedAnimeItem[]> => {
    const fallbackParams: CriteriaSearchParams =
      mode === 'now'
        ? { status: 'RELEASING', sort: 'TRENDING_DESC', perPage: limit }
        : mode === 'upcoming'
        ? { status: 'NOT_YET_RELEASED', sort: 'POPULARITY_DESC', perPage: limit }
        : { sort: 'SCORE_DESC', perPage: limit };
    const fallback = await searchAniListCriteria(fallbackParams);
    if (fallback.length > 0) {
      listCache.set(key, { data: fallback, expiresAt: Date.now() + LIST_TTL_MS });
    }
    return fallback;
  };

  if (isJikanUnavailable()) {
    return fallbackFromAniList();
  }

  const endpoint =
    mode === 'now'
      ? `https://api.jikan.moe/v4/seasons/now?limit=${limit}`
      : mode === 'upcoming'
      ? `https://api.jikan.moe/v4/seasons/upcoming?limit=${limit}`
      : `https://api.jikan.moe/v4/top/anime?limit=${limit}`;

  try {
    const res = await throttledJikanFetch(endpoint);
    if (!res || !res.ok) {
      return fallbackFromAniList();
    }
    const json = await res.json();
    const list = Array.isArray(json?.data) ? json.data : [];
    const mapped: VerifiedAnimeItem[] = list.map((item: any) => {
      const malTitle = item.title_english || item.title;
      const year = item.year || (item.aired?.from ? new Date(item.aired.from).getFullYear() : undefined);
      const status: VerifiedAnimeItem['status'] =
        mode === 'upcoming' || item.status?.includes('Not yet aired')
          ? 'Upcoming'
          : item.status?.includes('Currently')
          ? 'Airing'
          : 'Finished';

      return {
        id: `jikan-${item.mal_id}`,
        mal_id: item.mal_id,
        idMal: item.mal_id,
        canonicalSlug: slugifyTitle(malTitle),
        title: malTitle,
        englishTitle: item.title_english || malTitle,
        japaneseTitle: item.title_japanese || '',
        poster: item.images?.jpg?.large_image_url || item.images?.jpg?.image_url || null,
        verificationStatus: 'SUCCESS',
        status,
        format: item.type || 'TV',
        rating: item.score || undefined,
        year,
        season: item.season ? `${item.season.charAt(0).toUpperCase() + item.season.slice(1)} ${year || ''}` : undefined,
        episodes: item.episodes ? `${item.episodes} Episodes` : status === 'Upcoming' ? 'Upcoming / TBA' : 'Ongoing',
        genres: Array.isArray(item.genres) ? item.genres.map((g: any) => g.name).filter(Boolean) : [],
        studios: Array.isArray(item.studios) ? item.studios.map((s: any) => s.name).filter(Boolean) : [],
        synopsis: item.synopsis || '',
        siteUrl: item.url || `https://myanimelist.net/anime/${item.mal_id}`,
        animexstreamUrl: 'https://animexstream.site/',
        animovieUrl: 'https://animovie.ai.studio',
        sourceLinks: [{ title: 'MyAnimeList Official Page', url: item.url || `https://myanimelist.net/anime/${item.mal_id}` }],
        sourceAttribution: 'Jikan / MyAnimeList Live Seasonal Feed',
        lastUpdated: new Date().toISOString(),
      };
    });

    if (mapped.length === 0) {
      return fallbackFromAniList();
    }
    listCache.set(key, { data: mapped, expiresAt: Date.now() + LIST_TTL_MS });
    return mapped;
  } catch {
    markJikanUnavailable();
    return fallbackFromAniList();
  }
}

export async function fetchVerifiedLiveAnime(title: string): Promise<VerifiedAnimeItem | null> {
  // AniList returns rich characters, voice actors, studios, producers, staff, rankings, relations, trailers, and externalLinks in one request
  const ani = await fetchAniListRichMediaByTitle(title);
  if (ani) return ani;
  // Jikan fallback
  return await fetchJikanRichAnimeByTitle(title);
}

const multiSourceCache = new Map<
  string,
  {
    data: {
      historicalSummary?: string;
      wikipediaUrl?: string;
      kitsuUrl?: string;
      kitsuCoverImage?: { url: string; width?: number; height?: number };
      kitsuPosterImage?: { url: string; width?: number; height?: number };
      sourceDiscrepancies: string[];
    };
    expiresAt: number;
  }
>();

export async function fetchMultiSourceAnimeComparison(anime: VerifiedAnimeItem): Promise<{
  historicalSummary?: string;
  wikipediaUrl?: string;
  kitsuUrl?: string;
  kitsuCoverImage?: { url: string; width?: number; height?: number };
  kitsuPosterImage?: { url: string; width?: number; height?: number };
  sourceDiscrepancies: string[];
}> {
  const key = slugifyTitle(anime.title);
  const cached = multiSourceCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const discrepancies: string[] = [];
  let historicalSummary: string | undefined;
  let wikipediaUrl: string | undefined;
  let kitsuUrl: string | undefined;
  let kitsuCoverImage: { url: string; width?: number; height?: number } | undefined;
  let kitsuPosterImage: { url: string; width?: number; height?: number } | undefined;

  const cleanTitle = anime.englishTitle || anime.title;

  const [wikiRes, kitsuRes] = await Promise.allSettled([
    (async () => {
      const slugTitle = encodeURIComponent(cleanTitle.replace(/\s+/g, '_'));
      const r = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${slugTitle}`, {
        headers: { 'User-Agent': 'AnimeFinder/1.0', Accept: 'application/json' },
        signal: AbortSignal.timeout(3000),
      });
      if (!r.ok) return null;
      return r.json();
    })(),
    (async () => {
      const r = await fetch(
        `https://kitsu.io/api/edge/anime?filter[text]=${encodeURIComponent(cleanTitle)}&page[limit]=4`,
        {
          headers: { Accept: 'application/vnd.api+json', 'User-Agent': 'AnimeFinder/1.0' },
          signal: AbortSignal.timeout(3000),
        }
      );
      if (!r.ok) return null;
      return r.json();
    })(),
  ]);

  if (wikiRes.status === 'fulfilled' && wikiRes.value) {
    const w = wikiRes.value;
    const extract = typeof w.extract === 'string' ? w.extract.trim() : '';
    const desc = typeof w.description === 'string' ? w.description.toLowerCase() : '';
    const isAnimeRelated =
      /anime|manga|japanese|television|animated|series|film/i.test(desc) ||
      /anime|manga|animated|studio/i.test(extract);
    if (extract && isAnimeRelated) {
      historicalSummary = extract;
      wikipediaUrl = w.content_urls?.desktop?.page || undefined;
    }
  }

  if (kitsuRes.status === 'fulfilled' && Array.isArray(kitsuRes.value?.data)) {
    const targetSlug = slugifyTitle(cleanTitle);
    const match =
      kitsuRes.value.data.find((d: any) => {
        const titles = [d.attributes?.titles?.en, d.attributes?.titles?.en_jp, d.attributes?.canonicalTitle].filter(Boolean);
        return titles.some((t: string) => slugifyTitle(t) === targetSlug);
      }) || kitsuRes.value.data[0];

    if (match?.attributes) {
      const attr = match.attributes;
      const matchedTitles = [attr.titles?.en, attr.titles?.en_jp, attr.canonicalTitle]
        .filter(Boolean)
        .map((t: string) => slugifyTitle(t));
      const overlaps = matchedTitles.some((ms) => ms === targetSlug || ms.includes(targetSlug) || targetSlug.includes(ms));

      if (overlaps) {
        kitsuUrl = `https://kitsu.io/anime/${attr.slug || match.id}`;
        if (attr.coverImage?.original || attr.coverImage?.large) {
          const largeDims = attr.coverImage?.meta?.dimensions?.large;
          kitsuCoverImage = {
            url: attr.coverImage.original || attr.coverImage.large,
            width: largeDims?.width || undefined,
            height: largeDims?.height || undefined,
          };
        }
        if (attr.posterImage?.original || attr.posterImage?.large) {
          const largeDims = attr.posterImage?.meta?.dimensions?.large;
          kitsuPosterImage = {
            url: attr.posterImage.original || attr.posterImage.large,
            width: largeDims?.width || undefined,
            height: largeDims?.height || undefined,
          };
        }

        // Honest multi-source disagreement checks
        if (attr.averageRating && anime.rating) {
          const kitsuScore10 = Number((parseFloat(attr.averageRating) / 10).toFixed(1));
          if (Math.abs(kitsuScore10 - anime.rating) >= 0.4) {
            discrepancies.push(
              `Rating variance across sources: AniList reports ${anime.rating}/10 while Kitsu reports ${kitsuScore10}/10 (different user voting bases).`
            );
          }
        }
        const aniEps = parseInt(String(anime.episodes || '').replace(/\D/g, ''), 10);
        if (attr.episodeCount && aniEps > 0 && attr.episodeCount !== aniEps) {
          discrepancies.push(
            `Episode count note: AniList lists ${aniEps} episodes while Kitsu lists ${attr.episodeCount} episodes (often due to specials or split cours).`
          );
        }
        if (attr.startDate && anime.year) {
          const kitsuYear = parseInt(String(attr.startDate).slice(0, 4), 10);
          if (kitsuYear > 1960 && kitsuYear !== anime.year) {
            discrepancies.push(
              `Premiere year variance: AniList lists ${anime.year} while Kitsu lists ${kitsuYear} (season vs initial broadcast date).`
            );
          }
        }
      }
    }
  }

  const out = {
    historicalSummary,
    wikipediaUrl,
    kitsuUrl,
    kitsuCoverImage,
    kitsuPosterImage,
    sourceDiscrepancies: discrepancies,
  };
  multiSourceCache.set(key, { data: out, expiresAt: Date.now() + MEDIA_TTL_MS });
  return out;
}
