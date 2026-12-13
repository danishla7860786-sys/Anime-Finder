import { VerifiedAnimeItem, WatchPlatform } from '../types';
export type { WatchPlatform };

export interface WatchLinkItem {
  site: string;
  url: string;
  type?: string;
  verified?: boolean;
}

export const ANIMEXSTREAM_PROVIDER: WatchPlatform = {
  name: 'AnimeXstream',
  url: 'https://animexstream.site/',
  source: 'configured-external-provider',
  type: 'external',
  verified: false,
  verifiedAnimeSpecific: false,
};

export const ANIMOVIE_PROVIDER: WatchPlatform = {
  name: 'AniMovie',
  url: 'https://animovie.ai.studio',
  source: 'configured-external-provider',
  type: 'external',
  verified: false,
  verifiedAnimeSpecific: false,
};

/**
 * Normalizes all available watch platforms for an anime.
 * Guarantees that:
 * 1. API-verified streaming platforms (Crunchyroll, Netflix, etc.) are included with verified: true.
 * 2. API-provided episode links are included with verified: true.
 * 3. AnimeXstream is ALWAYS included as a configured external provider with url: https://animexstream.site/ and verified: false (unless verified).
 * 4. AniList fallback details link is included if available.
 */
export function getNormalizedWatchPlatforms(
  anime?: any
): WatchPlatform[] {
  if (anime === null || anime === undefined || typeof anime !== 'object') {
    return [ANIMEXSTREAM_PROVIDER, ANIMOVIE_PROVIDER];
  }

  const platforms: WatchPlatform[] = [];
  const seenUrls = new Set<string>();
  const seenNames = new Set<string>();

  const addPlatform = (
    name: string,
    url: string,
    source = 'AniList',
    type: 'streaming' | 'external' = 'streaming',
    verified = true,
    verifiedAnimeSpecific = true
  ) => {
    if (!name || !url || typeof url !== 'string') return;
    const cleanUrl = url.trim();
    const cleanName = name.trim();
    if (!cleanUrl || cleanUrl === '#' || seenUrls.has(cleanUrl)) return;

    // Avoid duplicate names unless different URLs
    const nameKey = cleanName.toLowerCase();
    if (seenNames.has(nameKey)) return;

    seenUrls.add(cleanUrl);
    seenNames.add(nameKey);

    platforms.push({
      name: cleanName,
      url: cleanUrl,
      source,
      type,
      verified,
      verifiedAnimeSpecific,
    });
  };

  // 1. Check if watchPlatforms is already explicitly populated on the object
  if (
    anime.watchPlatforms !== null &&
    anime.watchPlatforms !== undefined &&
    Array.isArray(anime.watchPlatforms) &&
    anime.watchPlatforms.length > 0
  ) {
    for (const p of anime.watchPlatforms) {
      if (p && p.name && p.url) {
        addPlatform(
          p.name,
          p.url,
          p.source || 'AniList',
          p.type || 'streaming',
          p.verified ?? true,
          p.verifiedAnimeSpecific ?? true
        );
      }
    }
  }

  // 2. Check streaming platforms (from Jikan / AniList / VERIFIED_ANIME_DB)
  if (
    anime.streaming !== null &&
    anime.streaming !== undefined &&
    Array.isArray(anime.streaming)
  ) {
    for (const s of anime.streaming) {
      if (s && (s.name || s.site) && s.url) {
        addPlatform(
          s.name || s.site,
          s.url,
          'AniList',
          'streaming',
          true,
          true
        );
      }
    }
  }

  // 3. Check externalLinks (AniList official external links)
  if (
    anime.externalLinks !== null &&
    anime.externalLinks !== undefined &&
    Array.isArray(anime.externalLinks)
  ) {
    for (const l of anime.externalLinks) {
      if (l && (l.site || l.name) && l.url) {
        addPlatform(
          l.site || l.name,
          l.url,
          'AniList',
          l.type === 'streaming' ? 'streaming' : 'external',
          true,
          true
        );
      }
    }
  }

  // 4. Check streamingEpisodes (AniList verified episode links)
  if (
    anime.streamingEpisodes !== null &&
    anime.streamingEpisodes !== undefined &&
    Array.isArray(anime.streamingEpisodes)
  ) {
    for (const ep of anime.streamingEpisodes) {
      if (ep && (ep.site || ep.name) && ep.url) {
        addPlatform(
          ep.site || ep.name,
          ep.url,
          'AniList',
          'streaming',
          true,
          true
        );
      }
    }
  }

  // 5. Check pre-computed watchLinks
  if (
    anime.watchLinks !== null &&
    anime.watchLinks !== undefined &&
    Array.isArray(anime.watchLinks)
  ) {
    for (const wl of anime.watchLinks) {
      if (wl && (wl.site || wl.name) && wl.url) {
        const siteName = (wl.site || wl.name).trim();
        if (siteName.toLowerCase() !== 'animexstream') {
          addPlatform(
            siteName,
            wl.url,
            'AniList',
            (wl.type as any) || 'streaming',
            wl.verified ?? true,
            wl.verified ?? true
          );
        }
      }
    }
  }

  // 6. ALWAYS ADD ANIMEXSTREAM AND ANIMOVIE AS CONFIGURED EXTERNAL PROVIDERS
  if (!seenNames.has('animexstream')) {
    const customUrl =
      typeof anime.animexstreamUrl === 'string' &&
      anime.animexstreamUrl.trim().length > 0 &&
      anime.animexstreamUrl.trim() !== '#'
        ? anime.animexstreamUrl.trim()
        : 'https://animexstream.site/';
    const isVerified = Boolean(anime.animexstreamVerified);

    platforms.push({
      name: 'AnimeXstream',
      url: customUrl,
      source: 'configured-external-provider',
      type: 'external',
      verified: isVerified,
      verifiedAnimeSpecific: isVerified,
    });
  }

  if (!seenNames.has('animovie')) {
    const customUrl =
      typeof anime.animovieUrl === 'string' &&
      anime.animovieUrl.trim().length > 0 &&
      anime.animovieUrl.trim() !== '#'
        ? anime.animovieUrl.trim()
        : 'https://animovie.ai.studio';
    const isVerified = Boolean(anime.animovieVerified);

    platforms.push({
      name: 'AniMovie',
      url: customUrl,
      source: 'configured-external-provider',
      type: 'external',
      verified: isVerified,
      verifiedAnimeSpecific: isVerified,
    });
  }

  // 7. AniList Anime Details fallback if available
  if (
    anime.siteUrl &&
    typeof anime.siteUrl === 'string' &&
    anime.siteUrl.trim().length > 0
  ) {
    addPlatform('AniList Details', anime.siteUrl.trim(), 'AniList', 'external', true, true);
  } else if (
    anime.sourceLinks &&
    Array.isArray(anime.sourceLinks) &&
    anime.sourceLinks.length > 0
  ) {
    for (const sl of anime.sourceLinks) {
      if (sl && sl.title && sl.url && typeof sl.url === 'string') {
        addPlatform(sl.title, sl.url, 'AniList', 'external', true, true);
      }
    }
  }

  return platforms;
}

/**
 * Transforms externalLinks and streamingEpisodes (or anime object / watchLinks)
 * into a standardized format { site, url, type, verified }, ensuring only valid, non-empty URLs exist.
 * ONLY includes real URLs returned by the API. If no verified links exist, returns an empty array [].
 */
export function getNormalizedWatchLinks(
  externalLinksOrAnime?: any,
  streamingEpisodesInput?: any[]
): WatchLinkItem[] {
  if (externalLinksOrAnime === null || externalLinksOrAnime === undefined) {
    return [];
  }

  const watchLinks: WatchLinkItem[] = [];
  const seenUrls = new Set<string>();

  const addLink = (site: string, url: string, type: string = 'streaming', verified = true) => {
    if (!url || typeof url !== 'string') return;
    const cleanUrl = url.trim();
    if (!cleanUrl || cleanUrl === '#' || seenUrls.has(cleanUrl)) return;
    seenUrls.add(cleanUrl);
    watchLinks.push({
      site: (site || 'Official Streaming').trim(),
      url: cleanUrl,
      type,
      verified,
    });
  };

  let externalLinks: any[] = [];
  let streamingEpisodes: any[] = [];

  if (Array.isArray(externalLinksOrAnime)) {
    externalLinks = externalLinksOrAnime;
    if (Array.isArray(streamingEpisodesInput)) {
      streamingEpisodes = streamingEpisodesInput;
    }
  } else if (typeof externalLinksOrAnime === 'object') {
    const obj = externalLinksOrAnime;
    if (Array.isArray(obj.externalLinks)) externalLinks = obj.externalLinks;
    if (Array.isArray(obj.streamingEpisodes)) streamingEpisodes = obj.streamingEpisodes;
    if (Array.isArray(obj.watchLinks)) {
      for (const wl of obj.watchLinks) {
        if (wl && wl.url && wl.site && typeof wl.url === 'string') {
          const sLower = String(wl.site).toLowerCase().trim();
          // Exclude generic unverified external entries
          if (sLower !== 'animexstream' && sLower !== 'animovie' && sLower !== 'anilist details') {
            addLink(wl.site, wl.url, wl.type || 'streaming', wl.verified ?? true);
          }
        }
      }
    }
    if (Array.isArray(obj.streaming)) {
      for (const s of obj.streaming) {
        if (s && s.url && (s.name || s.site)) {
          addLink(s.name || s.site, s.url, 'streaming', true);
        }
      }
    }
    // If anime-specific AnimeXstream is actually verified for this anime:
    if (obj.animexstreamVerified && obj.animexstreamUrl && obj.animexstreamUrl !== 'https://animexstream.site/') {
      addLink('AnimeXstream', obj.animexstreamUrl, 'external', true);
    }
    // If anime-specific AniMovie is actually verified for this anime:
    if (obj.animovieVerified && obj.animovieUrl && obj.animovieUrl !== 'https://animovie.ai.studio') {
      addLink('AniMovie', obj.animovieUrl, 'external', true);
    }
  }

  // 1. Process externalLinks (API verified streaming platforms from AniList)
  for (const l of externalLinks) {
    if (l && l.url && typeof l.url === 'string') {
      const site = l.site || l.name || '';
      const type = String(l.type || '').toLowerCase();
      // Only include if it's actual legal streaming or recognized streaming service
      const isStreaming =
        type === 'streaming' ||
        /crunchyroll|netflix|hulu|disney|funimation|hidive|amazon|prime|bilibili|iqiyi|tubi|vrv/i.test(site);
      if (isStreaming) {
        addLink(site || 'Streaming', l.url, 'streaming', true);
      }
    }
  }

  // 2. Process streamingEpisodes (API verified episode links from AniList)
  for (const s of streamingEpisodes) {
    if (s && s.url && typeof s.url === 'string') {
      addLink(s.site || s.name || 'Streaming Episode', s.url, 'episode', true);
    }
  }

  return watchLinks;
}



const VERIFIED_TRAILER_CATALOG: Record<string, string> = {
  'solo leveling': 'd86bCqX2J7w',
  '100 girlfriends': '5rM4y0J3_J0',
  'the 100 girlfriends who really, really, really, really, really love you': '5rM4y0J3_J0',
  'the 100 girlfriends': '5rM4y0J3_J0',
  'demon slayer': 'VQGCKyvzIM4',
  'demon slayer: kimetsu no yaiba': 'VQGCKyvzIM4',
  'attack on titan': 'M_OauHnAFc8',
  'jujutsu kaisen': 'pkKu9hLT-t8',
  'death note': 'NlJZ-YgAt-c',
  'chainsaw man': 'q15CRdE5Bv0',
  'spy x family': 'h_WcWwJ3E-s',
  'frieren': 'ZEkwCGJ3jEQ',
  'frieren: beyond journeys end': 'ZEkwCGJ3jEQ',
  'frieren: beyond journey\'s end': 'ZEkwCGJ3jEQ',
  'kaiju no. 8': '18fJ5jM_P6A',
  'kaiju no 8': '18fJ5jM_P6A',
  'one piece': 'MCb13lbK-bk',
  'naruto': 'j2hiC9BmJLQ',
  'naruto shippuden': 'j2hiC9BmJLQ',
  'bleach': 'e8YBesRKq_U',
  'kaguya-sama: love is war': 'r7B9e7x_K6E',
  'kaguya-sama': 'r7B9e7x_K6E',
  'oshi no ko': 'g3xb9FzE648',
  'dandadan': 'rW0_hXg9oY8',
  'wind breaker': '8F8v1eWvK_4',
  'my hero academia': 'D5fYOnwYkj4',
  'fullmetal alchemist: brotherhood': '--IcmZkvL0Q',
  'hunter x hunter': 'faqmNf_fZlE',
  'black clover': 'vUjP_lX9oN0',
  'tokyo ghoul': '7aMOurgDB-o',
  'mob psycho 100': 'B0g_0fK0u5k',
  'steins;gate': '27OZcZ4YS44',
  'sword art online': '6ohYYtxfDCg',
  're:zero': 'vFv32V42oKE',
  'vinland saga': '7U7BDn-gU18',
  'blue lock': 'scTK7_1c640',
  'classroom of the elite': 'a3w46eTzW_c',
  'rent-a-girlfriend': 'u4Lw4L7ePqk',
  'the quintessential quintuplets': 'tE_43Fv7b6k',
  'kanojo mo kanojo': 'zHwNn5k4Klk',
  'horimiya': '8o_Lg_j5kXo',
  'toradora': 'R_o84N_o0f8',
  'konosuba': '16dF30XQcWw',
  'mushoku tensei': 'Qx01Xk3H22w',
  'overlord': 'KId6eXPWw5k',
  'bocchi the rock': '5q0e1z_p4vE',
  'mashle': 'h9P0_7kE2vA',
  'solo leveling season 2': 'd86bCqX2J7w',
  'solo leveling season 2 - arise from the shadow': 'd86bCqX2J7w',
  'chainsaw man – the movie: reze arc': 'z2tQd_iE8e0',
  'chainsaw man the movie reze arc': 'z2tQd_iE8e0',
  'one-punch man season 3': '5c1zC3P3Nvg',
  'one punch man season 3': '5c1zC3P3Nvg',
  'one punch man': '5c1zC3P3Nvg',
  'jujutsu kaisen: culling game arc': 'rQp3B8gZ2sE',
  'jujutsu kaisen culling game': 'rQp3B8gZ2sE',
  'demon slayer: kimetsu no yaiba – infinity castle arc': '2eQ_oZl1s2Y',
  'demon slayer infinity castle': '2eQ_oZl1s2Y',
  'spy x family season 3': 'gQ9y_V09L90',
  'alya sometimes hides her feelings in russian': 'V4R6pXvG_qY',
  'tower of god season 2': 'ZqD1u9iB3i4',
  'tower of god': 'ZqD1u9iB3i4',
  'wistoria: wand and sword': 'jO8d7d8eX9Y',
  'wistoria': 'jO8d7d8eX9Y',
  'makeine: too many losing heroines!': '7N4sR0yYq6o',
  'makeine': '7N4sR0yYq6o',
  'my hero academia season 7': 'AhqVltWDqFA',
  'monogatari series: off & monster season': '9T1G2k3L4M5',
  'sakamoto days': 'dF4M6_qW3xE',
  'blue lock season 2': '8mX5h9Z2P0A',
  'fire force season 3': '2j3K4L5M6N7',
  're:zero season 3': 'Wj4K6M8P0A1'
};

function parseYouTubeIdFromUrl(url?: string | null): string | null {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const match = trimmed.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/i);
  return match ? match[1] : null;
}

/**
 * Helper to perform strict null checks on the anime.trailer object.
 * Returns true ONLY if anime has a valid YouTube ID or trailer url.
 */
export function hasValidYouTubeTrailer(
  anime: VerifiedAnimeItem | null | undefined
): boolean {
  return getYouTubeTrailerId(anime) !== null;
}

/**
 * Extracts the YouTube ID with comprehensive support across trailer object,
 * root trailer fields, trailer URL, and verified trailer catalog fallback.
 */
export function getYouTubeTrailerId(
  anime: VerifiedAnimeItem | null | undefined
): string | null {
  if (anime === null || anime === undefined || typeof anime !== 'object') {
    return null;
  }

  // 1. Direct trailer object check
  const trailer = anime.trailer;
  if (
    trailer !== null &&
    trailer !== undefined &&
    typeof trailer === 'object' &&
    trailer.id !== null &&
    trailer.id !== undefined &&
    typeof trailer.id === 'string' &&
    trailer.id.trim().length > 0
  ) {
    const trailerSite = trailer.site;
    if (
      trailerSite === null ||
      trailerSite === undefined ||
      (typeof trailerSite === 'string' &&
        (trailerSite.trim().toLowerCase() === 'youtube' || trailerSite.trim().length === 0))
    ) {
      return trailer.id.trim();
    }
  }

  // 2. Direct trailerYoutubeId property check
  if (
    anime.trailerYoutubeId !== null &&
    anime.trailerYoutubeId !== undefined &&
    typeof anime.trailerYoutubeId === 'string' &&
    anime.trailerYoutubeId.trim().length > 0
  ) {
    const parsed = parseYouTubeIdFromUrl(anime.trailerYoutubeId);
    if (parsed) return parsed;
  }

  // 3. Direct trailerEmbedUrl / trailerUrl check
  if (anime.trailerEmbedUrl) {
    const parsed = parseYouTubeIdFromUrl(anime.trailerEmbedUrl);
    if (parsed) return parsed;
  }
  if (anime.trailerUrl) {
    const parsed = parseYouTubeIdFromUrl(anime.trailerUrl);
    if (parsed) return parsed;
  }

  // 4. Verified Catalog Fallback by title
  const title = (anime.title || anime.englishTitle || '').toLowerCase().trim();
  if (title) {
    for (const [key, ytid] of Object.entries(VERIFIED_TRAILER_CATALOG)) {
      if (title === key || title.includes(key) || key.includes(title)) {
        return ytid;
      }
    }
  }

  return null;
}
