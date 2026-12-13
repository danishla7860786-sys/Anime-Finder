import fs from 'fs';
import path from 'path';
import type { VerifiedAnimeItem } from '../../types';
import {
  fetchAniListRichMediaByTitle,
  fetchJikanSeasonalAnime,
  searchAniListCriteria,
  slugifyTitle,
} from './animeKnowledgeEngine';
import { getCachedAnimeGallery, getVerifiedAnimeGallery } from './imageGalleryService';

export interface SeoRegistryRecord {
  slug: string;
  anime: VerifiedAnimeItem;
  lastUpdated: string;
  source: string;
}

export interface SeoSchedulerStatus {
  lastAttemptedUpdate: string | null;
  lastSuccessfulUpdate: string | null;
  lastRunError: string | null;
  totalIndexedPages: number;
  totalVerifiedImages: number;
  totalVerifiedWallpapers: number;
  brokenImagesRemoved: number;
  lastImageRefreshAt: string | null;
  lastRunDiscoveredCount: number;
  lastRunUpdatedCount: number;
  indexNowConfigured: boolean;
  lastIndexNowSubmission: { timestamp: string; submittedCount: number; status: number | string } | null;
}

const DOMAIN = 'https://remix-anime-finder-8939.ai.studio';
const CACHE_DIR = path.join(process.cwd(), '.cache');
const CACHE_FILE = path.join(CACHE_DIR, 'seo-anime-registry.json');

const seoStore = new Map<string, SeoRegistryRecord>();
const stableIdToSlug = new Map<string, string>();
let aliasMap: Record<string, string> = {};
let firestoreRef: any = null;
let schedulerTimer: NodeJS.Timeout | null = null;
let warmupTimer: NodeJS.Timeout | null = null;

const schedulerStatus: SeoSchedulerStatus = {
  lastAttemptedUpdate: null,
  lastSuccessfulUpdate: null,
  lastRunError: null,
  totalIndexedPages: 0,
  totalVerifiedImages: 0,
  totalVerifiedWallpapers: 0,
  brokenImagesRemoved: 0,
  lastImageRefreshAt: null,
  lastRunDiscoveredCount: 0,
  lastRunUpdatedCount: 0,
  indexNowConfigured: Boolean(process.env.INDEXNOW_KEY && process.env.INDEXNOW_KEY.trim().length > 0),
  lastIndexNowSubmission: null,
};

const CLASSIC_ERA_SEED_TITLES = [
  'Dragon Ball',
  'Dragon Ball Z',
  'Cowboy Bebop',
  'Yu Yu Hakusho',
  'Inuyasha',
  'Fullmetal Alchemist',
  'Neon Genesis Evangelion',
  'Akira',
  'Ghost in the Shell',
  'Rurouni Kenshin',
  'Trigun',
  'Samurai Champloo',
];

export function setSeoFirestore(dbInstance: any) {
  firestoreRef = dbInstance;
}

export function setSlugAliases(aliases: Record<string, string>) {
  aliasMap = { ...aliases };
}

export function resolveCanonicalSlug(rawSlugOrTitle: string): string {
  const cleaned = rawSlugOrTitle
    .toLowerCase()
    .trim()
    .replace(/^\/anime\//, '')
    .replace(/\/$/, '');
  if (!cleaned) return '';
  const direct = aliasMap[cleaned] || cleaned;
  return slugifyTitle(direct) || direct;
}

export function isSubstantialAnimeForSeo(anime: VerifiedAnimeItem | null | undefined): boolean {
  if (!anime || !anime.title) return false;
  const slug = slugifyTitle(anime.title);
  if (!slug || slug.length < 2) return false;
  // Require real visual or descriptive value to avoid thin/placeholder pages
  const hasPoster = Boolean(anime.poster && /^https?:\/\//i.test(anime.poster));
  const hasSynopsis = Boolean(anime.synopsis && anime.synopsis.trim().length >= 30);
  const hasGenres = Array.isArray(anime.genres) && anime.genres.length > 0;
  const hasMetadata = Boolean(anime.year || anime.episodes || anime.rating);
  return (hasPoster && (hasSynopsis || hasGenres)) || (hasSynopsis && hasMetadata);
}

function getStableIds(anime: VerifiedAnimeItem): string[] {
  const ids: string[] = [];
  if (anime.mal_id) ids.push(`mal-${anime.mal_id}`);
  if (anime.idMal) ids.push(`mal-${anime.idMal}`);
  if (anime.id && typeof anime.id === 'string' && anime.id.startsWith('anilist-')) {
    ids.push(anime.id);
  }
  const tSlug = slugifyTitle(anime.title);
  if (tSlug) ids.push(`title-${tSlug}`);
  return ids;
}

function mergeAnimeRecords(existing: VerifiedAnimeItem | undefined, incoming: VerifiedAnimeItem, canonicalSlug: string): VerifiedAnimeItem {
  if (!existing) {
    return {
      ...incoming,
      canonicalSlug,
      lastUpdated: incoming.lastUpdated || new Date().toISOString(),
    };
  }

  const pickBetterStr = (a?: string | null, b?: string | null): any => {
    if (b && b.trim().length > (a?.trim().length || 0)) return b;
    return a || b;
  };

  const pickBetterArr = <T>(a?: T[], b?: T[]): T[] | undefined => {
    if (Array.isArray(b) && b.length >= (a?.length || 0)) return b;
    return a || b;
  };

  return {
    ...existing,
    ...incoming,
    id: existing.id || incoming.id,
    mal_id: incoming.mal_id || existing.mal_id,
    idMal: incoming.idMal || existing.idMal,
    canonicalSlug,
    poster: incoming.poster || existing.poster,
    bannerImage: incoming.bannerImage || existing.bannerImage,
    synopsis: pickBetterStr(existing.synopsis, incoming.synopsis),
    genres: pickBetterArr(existing.genres, incoming.genres) || [],
    studios: pickBetterArr(existing.studios, incoming.studios),
    staff: pickBetterArr(existing.staff, incoming.staff),
    characters: pickBetterArr(existing.characters, incoming.characters),
    relations: pickBetterArr(existing.relations, incoming.relations),
    seasonsList: pickBetterArr(existing.seasonsList, incoming.seasonsList),
    moviesList: pickBetterArr(existing.moviesList, incoming.moviesList),
    specialsList: pickBetterArr(existing.specialsList, incoming.specialsList),
    watchLinks: pickBetterArr(existing.watchLinks, incoming.watchLinks),
    watchPlatforms: pickBetterArr(existing.watchPlatforms, incoming.watchPlatforms),
    externalLinks: pickBetterArr(existing.externalLinks, incoming.externalLinks),
    streamingEpisodes: pickBetterArr(existing.streamingEpisodes, incoming.streamingEpisodes),
    sourceLinks: pickBetterArr(existing.sourceLinks, incoming.sourceLinks),
    trailer: incoming.trailer || existing.trailer,
    trailerYoutubeId: incoming.trailerYoutubeId || existing.trailerYoutubeId,
    trailerEmbedUrl: incoming.trailerEmbedUrl || existing.trailerEmbedUrl,
    trailerUrl: incoming.trailerUrl || existing.trailerUrl,
    imagesGallery: pickBetterArr(existing.imagesGallery, incoming.imagesGallery),
    wallpapers: pickBetterArr(existing.wallpapers, incoming.wallpapers),
    sourceDiscrepancies: pickBetterArr(existing.sourceDiscrepancies, incoming.sourceDiscrepancies),
    historicalSummary: pickBetterStr(existing.historicalSummary, incoming.historicalSummary),
    lastUpdated: new Date().toISOString(),
  };
}

let persistTimer: NodeJS.Timeout | null = null;
function scheduleDiskPersist() {
  if (persistTimer) return;
  persistTimer = setTimeout(() => {
    persistTimer = null;
    try {
      if (!fs.existsSync(CACHE_DIR)) {
        fs.mkdirSync(CACHE_DIR, { recursive: true });
      }
      const payload = Array.from(seoStore.values()).slice(0, 2000);
      fs.writeFileSync(CACHE_FILE, JSON.stringify(payload), 'utf8');
    } catch {
      // Ignore read-only filesystem environments cleanly
    }
  }, 1500);
}

export function loadPersistedSeoRegistry() {
  try {
    if (fs.existsSync(CACHE_FILE)) {
      const raw = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
      if (Array.isArray(raw)) {
        for (const rec of raw) {
          if (rec?.slug && rec?.anime && isSubstantialAnimeForSeo(rec.anime)) {
            seoStore.set(rec.slug, rec);
            for (const sid of getStableIds(rec.anime)) {
              stableIdToSlug.set(sid, rec.slug);
            }
          }
        }
        schedulerStatus.totalIndexedPages = seoStore.size;
      }
    }
  } catch {
    // Ignore corrupt cache file
  }
}

export function registerOrUpdateSeoAnime(
  anime: VerifiedAnimeItem,
  source = 'live-discovery'
): { slug: string; isNew: boolean } | null {
  if (!isSubstantialAnimeForSeo(anime)) return null;

  const stableIds = getStableIds(anime);
  let targetSlug = '';
  for (const sid of stableIds) {
    const mapped = stableIdToSlug.get(sid);
    if (mapped) {
      targetSlug = mapped;
      break;
    }
  }

  if (!targetSlug) {
    targetSlug = resolveCanonicalSlug(anime.canonicalSlug || anime.title);
  }
  if (!targetSlug) return null;

  const existingRecord = seoStore.get(targetSlug);
  const isNew = !existingRecord;
  const merged = mergeAnimeRecords(existingRecord?.anime, anime, targetSlug);
  const nowIso = new Date().toISOString();

  seoStore.set(targetSlug, {
    slug: targetSlug,
    anime: merged,
    lastUpdated: nowIso,
    source: existingRecord ? `${existingRecord.source} -> ${source}` : source,
  });

  for (const sid of getStableIds(merged)) {
    stableIdToSlug.set(sid, targetSlug);
  }

  schedulerStatus.totalIndexedPages = seoStore.size;
  scheduleDiskPersist();

  // Persist optionally to Firestore in background
  if (firestoreRef && isNew) {
    firestoreRef
      .collection('seo_anime_pages')
      .doc(targetSlug)
      .set(
        {
          slug: targetSlug,
          title: merged.title,
          mal_id: merged.mal_id || null,
          year: merged.year || null,
          genres: merged.genres || [],
          lastUpdated: nowIso,
        },
        { merge: true }
      )
      .catch(() => {});
  }

  return { slug: targetSlug, isNew };
}

export function seedSeoRegistry(items: VerifiedAnimeItem[], source = 'verified-seed') {
  for (const item of items) {
    registerOrUpdateSeoAnime(item, source);
  }
}

export function getRegisteredSeoRecord(rawSlug: string): SeoRegistryRecord | null {
  const canonical = resolveCanonicalSlug(rawSlug);
  if (!canonical) return null;
  const direct = seoStore.get(canonical);
  if (direct) return direct;

  // Fallback check if title normalization matches
  for (const rec of seoStore.values()) {
    if (
      slugifyTitle(rec.anime.title) === canonical ||
      (rec.anime.englishTitle && slugifyTitle(rec.anime.englishTitle) === canonical)
    ) {
      return rec;
    }
  }
  return null;
}

export function getRelatedAnimeForEntry(
  anime: VerifiedAnimeItem,
  currentSlug: string,
  limit = 8
): { title: string; slug: string; poster?: string | null; year?: number; rating?: number; genres?: string[] }[] {
  const results: { title: string; slug: string; poster?: string | null; year?: number; rating?: number; genres?: string[] }[] = [];
  const seenSlugs = new Set<string>([currentSlug, slugifyTitle(anime.title)]);

  // 1. Direct official franchise relations (Prequels, Sequels, Spin-offs)
  if (Array.isArray(anime.relations)) {
    for (const rel of anime.relations) {
      if (!rel.slug || seenSlugs.has(rel.slug)) continue;
      if (rel.format === 'MANGA' || rel.format === 'NOVEL' || rel.format === 'ONE_SHOT') continue;
      const registered = seoStore.get(rel.slug);
      seenSlugs.add(rel.slug);
      results.push({
        title: rel.title,
        slug: registered ? registered.slug : rel.slug,
        poster: rel.poster || registered?.anime.poster || null,
        year: rel.year || registered?.anime.year,
        rating: registered?.anime.rating,
        genres: registered?.anime.genres,
      });
      if (results.length >= limit) return results;
    }
  }

  // 2. Genre-similarity matches from live SEO registry
  const targetGenres = new Set((anime.genres || []).map((g) => g.toLowerCase()));
  const scored: { score: number; rec: SeoRegistryRecord }[] = [];
  for (const rec of seoStore.values()) {
    if (seenSlugs.has(rec.slug)) continue;
    const gList = rec.anime.genres || [];
    const overlap = gList.filter((g) => targetGenres.has(g.toLowerCase())).length;
    if (overlap > 0 || scored.length < limit * 2) {
      scored.push({
        score: overlap * 10 + (rec.anime.rating || 7) + ((rec.anime.popularity || 0) > 100000 ? 2 : 0),
        rec,
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  for (const { rec } of scored) {
    if (results.length >= limit) break;
    seenSlugs.add(rec.slug);
    results.push({
      title: rec.anime.title,
      slug: rec.slug,
      poster: rec.anime.poster,
      year: rec.anime.year,
      rating: rec.anime.rating,
      genres: rec.anime.genres,
    });
  }

  return results;
}

export function findSeoAnimeByQueryOrSlug(queryOrSlug: string): VerifiedAnimeItem | null {
  const cleanSlug = resolveCanonicalSlug(queryOrSlug);
  if (!cleanSlug) return null;
  const direct = seoStore.get(cleanSlug);
  if (direct) return direct.anime;
  const needle = cleanSlug.replace(/-/g, ' ');
  for (const rec of seoStore.values()) {
    const titleSlug = slugifyTitle(rec.anime.title);
    const engSlug = rec.anime.englishTitle ? slugifyTitle(rec.anime.englishTitle) : '';
    if (
      titleSlug === cleanSlug ||
      engSlug === cleanSlug ||
      titleSlug.startsWith(cleanSlug) ||
      rec.anime.title.toLowerCase().includes(needle)
    ) {
      return rec.anime;
    }
  }
  return null;
}

export function searchSeoRegistryByCriteria(params: {
  genres?: string[];
  startYear?: number;
  endYear?: number;
  maxEpisodes?: number;
  status?: VerifiedAnimeItem['status'];
  excludeTitles?: string[];
  limit?: number;
}): VerifiedAnimeItem[] {
  const excludeSet = new Set((params.excludeTitles || []).map((t) => t.toLowerCase()));
  const wantGenres = (params.genres || []).map((g) => g.toLowerCase());
  const matches: { score: number; item: VerifiedAnimeItem }[] = [];

  for (const rec of seoStore.values()) {
    const item = rec.anime;
    if (excludeSet.has(item.title.toLowerCase())) continue;
    if (params.status && item.status !== params.status) continue;
    if (params.startYear && (!item.year || item.year < params.startYear)) continue;
    if (params.endYear && (!item.year || item.year > params.endYear)) continue;
    if (params.maxEpisodes) {
      const epNum = parseInt(String(item.episodes || '').replace(/\D/g, ''), 10);
      if (epNum > 0 && epNum > params.maxEpisodes) continue;
    }

    const itemGenres = (item.genres || []).map((g) => g.toLowerCase());
    const genreOverlap = wantGenres.filter((g) => itemGenres.includes(g)).length;
    if (wantGenres.length > 0 && genreOverlap === 0) continue;

    matches.push({
      score: genreOverlap * 10 + (item.rating || 7.5),
      item,
    });
  }

  matches.sort((a, b) => b.score - a.score);
  return matches.slice(0, params.limit || 8).map((m) => m.item);
}

export function getAllRegisteredSlugsWithMeta(): { slug: string; title: string; lastmod: string }[] {
  return Array.from(seoStore.values())
    .map((rec) => ({
      slug: rec.slug,
      title: rec.anime.title,
      lastmod: (rec.lastUpdated || new Date().toISOString()).split('T')[0],
    }))
    .sort((a, b) => a.slug.localeCompare(b.slug));
}

export function getWallpaperIndexableSlugs(): { slug: string; title: string; lastmod: string; wallpaperCount: number }[] {
  const out: { slug: string; title: string; lastmod: string; wallpaperCount: number }[] = [];
  for (const rec of seoStore.values()) {
    const cachedGallery = getCachedAnimeGallery(rec.slug);
    const wpList = cachedGallery?.wallpapers || rec.anime.wallpapers || [];
    if (wpList.length >= 2) {
      out.push({
        slug: rec.slug,
        title: rec.anime.title,
        lastmod: (rec.lastUpdated || new Date().toISOString()).split('T')[0],
        wallpaperCount: wpList.length,
      });
    }
  }
  return out.sort((a, b) => a.slug.localeCompare(b.slug));
}

export async function submitUrlsToIndexNow(urls: string[]): Promise<{
  submitted: boolean;
  reason?: string;
  statusCode?: number;
  count: number;
}> {
  const key = process.env.INDEXNOW_KEY?.trim();
  schedulerStatus.indexNowConfigured = Boolean(key);
  if (!key) {
    return {
      submitted: false,
      reason: 'INDEXNOW_KEY is not configured in server secrets.',
      count: 0,
    };
  }
  const cleanUrls = urls.filter((u) => u.startsWith('https://')).slice(0, 100);
  if (cleanUrls.length === 0) {
    return { submitted: false, reason: 'No valid URLs provided.', count: 0 };
  }

  try {
    const resp = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: new URL(DOMAIN).hostname,
        key,
        keyLocation: `${DOMAIN}/${key}.txt`,
        urlList: cleanUrls,
      }),
      signal: AbortSignal.timeout(5000),
    });
    schedulerStatus.lastIndexNowSubmission = {
      timestamp: new Date().toISOString(),
      submittedCount: cleanUrls.length,
      status: resp.status,
    };
    return {
      submitted: resp.ok,
      statusCode: resp.status,
      count: cleanUrls.length,
      reason: resp.ok ? undefined : `IndexNow returned HTTP ${resp.status}`,
    };
  } catch (err: any) {
    const msg = err?.message || 'IndexNow request failed';
    schedulerStatus.lastIndexNowSubmission = {
      timestamp: new Date().toISOString(),
      submittedCount: 0,
      status: msg,
    };
    return { submitted: false, reason: msg, count: 0 };
  }
}

export async function runScheduledSeoRefresh(): Promise<SeoSchedulerStatus> {
  const nowIso = new Date().toISOString();
  schedulerStatus.lastAttemptedUpdate = nowIso;
  schedulerStatus.lastRunError = null;
  let newCount = 0;
  let updatedCount = 0;
  const newlyDiscoveredUrls: string[] = [];

  try {
    const [airingAniList, upcomingAniList, popularAniList] = await Promise.all([
      searchAniListCriteria({ status: 'RELEASING', sort: 'TRENDING_DESC', perPage: 15 }),
      searchAniListCriteria({ status: 'NOT_YET_RELEASED', sort: 'POPULARITY_DESC', perPage: 12 }),
      searchAniListCriteria({ sort: 'POPULARITY_DESC', perPage: 15 }),
    ]);

    const jikanNow = await fetchJikanSeasonalAnime('now', 12);
    const jikanUpcoming = await fetchJikanSeasonalAnime('upcoming', 10);

    const combined = [...airingAniList, ...upcomingAniList, ...popularAniList, ...jikanNow, ...jikanUpcoming];
    for (const item of combined) {
      const outcome = registerOrUpdateSeoAnime(item, 'scheduled-feed');
      if (outcome) {
        if (outcome.isNew) {
          newCount++;
          newlyDiscoveredUrls.push(`${DOMAIN}/anime/${outcome.slug}`);
        } else {
          updatedCount++;
        }
      }
    }

    // Seed any missing classic anime titles from 1980s-2000s (bounded per run)
    let classicsFetched = 0;
    for (const classicTitle of CLASSIC_ERA_SEED_TITLES) {
      if (classicsFetched >= 4) break;
      const expectedSlug = slugifyTitle(classicTitle);
      if (!seoStore.has(expectedSlug)) {
        const fetched = await fetchAniListRichMediaByTitle(classicTitle);
        if (fetched) {
          const outcome = registerOrUpdateSeoAnime(fetched, 'classic-era-seed');
          if (outcome?.isNew) {
            newCount++;
            newlyDiscoveredUrls.push(`${DOMAIN}/anime/${outcome.slug}`);
          }
          classicsFetched++;
        }
      }
    }

    // Refresh any stale core entries lacking rich characters/studios (limited per cycle for rate limits)
    let enrichedThisRun = 0;
    for (const rec of seoStore.values()) {
      if (enrichedThisRun >= 5) break;
      if (!rec.anime.characters || rec.anime.characters.length === 0 || !rec.anime.studios || rec.anime.studios.length === 0) {
        const rich = await fetchAniListRichMediaByTitle(rec.anime.title);
        if (rich) {
          registerOrUpdateSeoAnime(rich, 'scheduled-enrichment');
          updatedCount++;
          enrichedThisRun++;
        }
      }
    }

    // Automatically discover, verify & refresh real images + wallpapers on stale galleries (up to 4 per cycle)
    let galleryChecked = 0;
    let totalBroken = 0;
    for (const rec of seoStore.values()) {
      if (galleryChecked >= 4) break;
      const existingGallery = getCachedAnimeGallery(rec.slug);
      if (!existingGallery || (!rec.anime.wallpapers && !rec.anime.imagesGallery)) {
        const gallery = await getVerifiedAnimeGallery(rec.anime, !existingGallery);
        totalBroken += gallery.brokenRemovedCount;
        registerOrUpdateSeoAnime(
          {
            ...rec.anime,
            imagesGallery: gallery.imagesGallery,
            wallpapers: gallery.wallpapers,
          },
          'scheduled-gallery-sync'
        );
        if (gallery.wallpapers.length >= 2) {
          newlyDiscoveredUrls.push(`${DOMAIN}/anime/${rec.slug}/wallpapers`);
        }
        galleryChecked++;
      }
    }

    // Recompute aggregate verified image & wallpaper stats
    let totalImgCount = 0;
    let totalWpCount = 0;
    for (const rec of seoStore.values()) {
      const g = getCachedAnimeGallery(rec.slug);
      totalImgCount += g?.imagesGallery.length || rec.anime.imagesGallery?.length || 0;
      totalWpCount += g?.wallpapers.length || rec.anime.wallpapers?.length || 0;
    }

    schedulerStatus.lastSuccessfulUpdate = new Date().toISOString();
    schedulerStatus.lastImageRefreshAt = schedulerStatus.lastSuccessfulUpdate;
    schedulerStatus.lastRunDiscoveredCount = newCount;
    schedulerStatus.lastRunUpdatedCount = updatedCount;
    schedulerStatus.totalIndexedPages = seoStore.size;
    schedulerStatus.totalVerifiedImages = totalImgCount;
    schedulerStatus.totalVerifiedWallpapers = totalWpCount;
    schedulerStatus.brokenImagesRemoved = totalBroken;

    if (newlyDiscoveredUrls.length > 0 && process.env.INDEXNOW_KEY?.trim()) {
      await submitUrlsToIndexNow(newlyDiscoveredUrls);
    }
  } catch (err: any) {
    schedulerStatus.lastRunError = err?.message || 'Scheduled SEO refresh encountered an error';
    console.warn('[SEO Scheduler] Refresh error:', schedulerStatus.lastRunError);
  }

  return getSeoSchedulerStatus();
}

export function getSeoSchedulerStatus(): SeoSchedulerStatus {
  let totalImgCount = 0;
  let totalWpCount = 0;
  for (const rec of seoStore.values()) {
    const g = getCachedAnimeGallery(rec.slug);
    totalImgCount += g?.imagesGallery.length || rec.anime.imagesGallery?.length || 0;
    totalWpCount += g?.wallpapers.length || rec.anime.wallpapers?.length || 0;
  }
  return {
    ...schedulerStatus,
    indexNowConfigured: Boolean(process.env.INDEXNOW_KEY && process.env.INDEXNOW_KEY.trim().length > 0),
    totalIndexedPages: seoStore.size,
    totalVerifiedImages: totalImgCount,
    totalVerifiedWallpapers: totalWpCount,
  };
}

export function startSeoBackgroundScheduler() {
  if (schedulerTimer) return;
  // Non-blocking warm-up after 8s so server boot stays fast
  warmupTimer = setTimeout(() => {
    runScheduledSeoRefresh().catch(() => {});
  }, 8000);
  if (warmupTimer.unref) warmupTimer.unref();

  // Scheduled refresh every 6 hours
  schedulerTimer = setInterval(() => {
    runScheduledSeoRefresh().catch(() => {});
  }, 1000 * 60 * 60 * 6);
  if (schedulerTimer.unref) schedulerTimer.unref();
}
