import fs from 'fs';
import path from 'path';
import type { AnimeMediaImage, AnimeWallpaperItem, VerifiedAnimeItem } from '../../types';
import {
  fetchMultiSourceAnimeComparison,
  isJikanUnavailable,
  markJikanUnavailable,
  slugifyTitle,
} from './animeKnowledgeEngine';

export interface VerifiedGalleryResult {
  slug: string;
  imagesGallery: AnimeMediaImage[];
  wallpapers: AnimeWallpaperItem[];
  brokenRemovedCount: number;
  lastCheckedAt: string;
}

const GALLERY_CACHE_DIR = path.join(process.cwd(), '.cache', 'galleries');
const GALLERY_TTL_MS = 1000 * 60 * 60 * 6; // 6 hours

const memoryGalleryCache = new Map<string, { data: VerifiedGalleryResult; expiresAt: number }>();

function ensureCacheDir() {
  try {
    if (!fs.existsSync(GALLERY_CACHE_DIR)) {
      fs.mkdirSync(GALLERY_CACHE_DIR, { recursive: true });
    }
  } catch {
    // Ignore read-only filesystem
  }
}

export function isSafeExternalHttpsUrl(rawUrl?: string | null): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
      host.endsWith('.internal') ||
      host.endsWith('.local')
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function normalizeMediaUrl(url: string): string {
  try {
    const u = new URL(url.trim());
    return `${u.origin}${u.pathname}`.toLowerCase();
  } catch {
    return url.trim().toLowerCase();
  }
}

function makeResolutionLabel(w?: number, h?: number): string {
  if (!w || !h) return 'Verified Web Image';
  if (w >= 3840 || h >= 2160) return `4K UHD (${w}x${h})`;
  if (w >= 2560 || h >= 1440) return `2K QHD (${w}x${h})`;
  if (w >= 1280 || h >= 720) return `HD (${w}x${h})`;
  return `${w}x${h}`;
}

function classifyOrientation(w?: number, h?: number, fallback: 'portrait' | 'landscape' | 'square' = 'landscape'): 'portrait' | 'landscape' | 'square' {
  if (!w || !h) return fallback;
  if (Math.abs(w - h) < 80) return 'square';
  return h > w ? 'portrait' : 'landscape';
}

const GALLERY_EMPTY_WP_TTL_MS = 1000 * 60 * 5; // 5 minutes for transient external empty results

const TRUSTED_OFFICIAL_MEDIA_HOSTS = new Set([
  's4.anilist.co',
  'media.anilist.co',
  'media.kitsu.app',
  'cdn.myanimelist.net',
  'img.youtube.com',
  'i.ytimg.com',
]);

function isTrustedOfficialHost(rawUrl: string): boolean {
  try {
    const host = new URL(rawUrl).hostname.toLowerCase();
    return TRUSTED_OFFICIAL_MEDIA_HOSTS.has(host);
  } catch {
    return false;
  }
}

async function verifyImageUrlAlive(url: string): Promise<boolean> {
  if (!isSafeExternalHttpsUrl(url)) return false;
  try {
    const headRes = await fetch(url, {
      method: 'HEAD',
      headers: { 'User-Agent': 'AnimeFinderBot/1.0' },
      signal: AbortSignal.timeout(4500),
    });
    if (headRes.ok) {
      const ct = (headRes.headers.get('content-type') || '').toLowerCase();
      return !ct || ct.startsWith('image/');
    }
    if (headRes.status === 404 || headRes.status === 410) {
      return false;
    }
    // Many CDNs reject HEAD (400/403/405/429/501) while serving GET cleanly
    const getRes = await fetch(url, {
      method: 'GET',
      headers: { 'User-Agent': 'AnimeFinderBot/1.0', Range: 'bytes=0-128' },
      signal: AbortSignal.timeout(4500),
    });
    if (getRes.status === 404 || getRes.status === 410) return false;
    const ct = (getRes.headers.get('content-type') || '').toLowerCase();
    return (getRes.ok || getRes.status === 206) && (!ct || ct.startsWith('image/'));
  } catch {
    // Fallback GET probe if HEAD aborted on slow handshake
    try {
      const retryGet = await fetch(url, {
        method: 'GET',
        headers: { 'User-Agent': 'AnimeFinderBot/1.0', Range: 'bytes=0-64' },
        signal: AbortSignal.timeout(4500),
      });
      if (retryGet.status === 404 || retryGet.status === 410) return false;
      const ct = (retryGet.headers.get('content-type') || '').toLowerCase();
      return (retryGet.ok || retryGet.status === 206) && (!ct || ct.startsWith('image/'));
    } catch {
      // Official AniList/Kitsu URLs returned in live API JSON remain usable in browser if CDN blocks server probes
      return isTrustedOfficialHost(url);
    }
  }
}

async function batchVerifyUrls<T extends { url: string }>(
  items: T[],
  maxConcurrency = 4,
  urlCheckCache?: Map<string, Promise<boolean>>
): Promise<{ alive: T[]; brokenCount: number }> {
  const alive: T[] = [];
  let brokenCount = 0;

  const checkUrl = (url: string): Promise<boolean> => {
    const key = normalizeMediaUrl(url);
    if (urlCheckCache) {
      const existing = urlCheckCache.get(key);
      if (existing) return existing;
      const pending = verifyImageUrlAlive(url);
      urlCheckCache.set(key, pending);
      return pending;
    }
    return verifyImageUrlAlive(url);
  };

  for (let i = 0; i < items.length; i += maxConcurrency) {
    const chunk = items.slice(i, i + maxConcurrency);
    const results = await Promise.all(
      chunk.map(async (item) => ({
        item,
        ok: await checkUrl(item.url),
      }))
    );
    for (const r of results) {
      if (r.ok) alive.push(r.item);
      else brokenCount++;
    }
  }
  return { alive, brokenCount };
}

function buildIdentityTokens(anime: VerifiedAnimeItem): string[] {
  const raw = [
    anime.title,
    anime.englishTitle,
    anime.japaneseTitle,
    ...(anime.synonyms || []),
    ...(anime.characters?.slice(0, 6).map((c) => c.name) || []),
  ].filter((v): v is string => typeof v === 'string' && v.trim().length >= 3);

  const tokens = new Set<string>();
  for (const phrase of raw) {
    const clean = phrase.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').trim();
    if (clean.length >= 4) tokens.add(clean);
    for (const word of clean.split(/\s+/)) {
      if (
        word.length >= 4 &&
        !['anime', 'season', 'movie', 'part', 'the', 'and', 'with', 'from', 'story', 'shippuden', 'brotherhood'].includes(word)
      ) {
        tokens.add(word);
      }
    }
  }
  return Array.from(tokens);
}

function doesMetadataMatchAnime(textOrTags: string[], anime: VerifiedAnimeItem): boolean {
  const joined = textOrTags.join(' ').toLowerCase();
  const fullTitles = [anime.title, anime.englishTitle, ...(anime.synonyms || [])]
    .filter((v): v is string => typeof v === 'string' && v.trim().length >= 3)
    .map((t) => t.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').trim());

  // 1. Exact full title or strong multi-word title phrase match
  for (const ft of fullTitles) {
    if (ft.length >= 4 && joined.includes(ft)) return true;
    const words = ft.split(/\s+/).filter((w) => w.length >= 3);
    if (words.length >= 2 && words.every((w) => joined.includes(w))) return true;
  }

  // 2. Character + primary title word co-occurrence
  const mainTitleWords = (fullTitles[0] || '').split(/\s+/).filter((w) => w.length >= 4);
  const charTokens = (anime.characters || [])
    .slice(0, 5)
    .map((c) => c.name.toLowerCase().split(/\s+/)[0])
    .filter((n) => n.length >= 4);

  if (mainTitleWords.some((w) => joined.includes(w)) && charTokens.some((c) => joined.includes(c))) {
    return true;
  }

  // Fallback for single-word titles like "Bleach", "Naruto", "Akira", "Monster", "Trigun"
  if (mainTitleWords.length === 1 && mainTitleWords[0].length >= 5) {
    const single = mainTitleWords[0];
    if (joined.includes(single) && (joined.includes('anime') || charTokens.some((c) => joined.includes(c)))) {
      return true;
    }
  }

  return false;
}

const delayMs = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchJsonWith429Retry(url: string, timeoutMs: number): Promise<any | null> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'AnimeFinder/1.0', Accept: 'application/json' },
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (res.status === 429 && attempt === 0) {
        await delayMs(1200);
        continue;
      }
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }
  return null;
}

async function fetchWallhavenVerifiedWallpapers(anime: VerifiedAnimeItem): Promise<AnimeWallpaperItem[]> {
  const searchName = (anime.englishTitle || anime.title)
    .replace(/:\s*Season\s*\d+/i, '')
    .replace(/\(\d{4}\)/g, '')
    .trim();
  if (!searchName || searchName.length < 2) return [];

  const nowIso = new Date().toISOString();
  const out: AnimeWallpaperItem[] = [];

  try {
    // categories=010 (Anime only), purity=100 (SFW only)
    const searchUrl = `https://wallhaven.cc/api/v1/search?q=${encodeURIComponent(searchName)}&categories=010&purity=100&sorting=relevance&order=desc&page=1`;
    const json = await fetchJsonWith429Retry(searchUrl, 4000);
    const candidates: any[] = Array.isArray(json?.data) ? json.data.slice(0, 5) : [];
    if (candidates.length === 0) return [];

    // Verify top candidates at concurrency=2 with light spacing to prevent Wallhaven 429 bursts
    for (let i = 0; i < candidates.length; i += 2) {
      const batch = candidates.slice(i, i + 2);
      const detailChecks = await Promise.allSettled(
        batch.map(async (item) => {
          if (!item?.id || !isSafeExternalHttpsUrl(item.path)) return null;
          if (item.category !== 'anime' || item.purity !== 'sfw') return null;

          const detailJson = await fetchJsonWith429Retry(
            `https://wallhaven.cc/api/v1/w/${encodeURIComponent(item.id)}`,
            3200
          );
          if (!detailJson) return null;

          const tags: string[] = Array.isArray(detailJson?.data?.tags)
            ? detailJson.data.tags.map((t: any) => String(t?.name || '')).filter(Boolean)
            : [];

          if (!doesMetadataMatchAnime(tags, anime)) {
            return null;
          }

          const width = Number(item.dimension_x) || 0;
          const height = Number(item.dimension_y) || 0;
          const is4K = width >= 3840 || height >= 2160;
          const isHD = width >= 1280 || height >= 720;
          const tagLower = tags.join(' ').toLowerCase();
          const charNames = buildIdentityTokens(anime);

          let wallpaperCategory: AnimeWallpaperItem['wallpaperCategory'] = 'desktop';
          if (height > width) wallpaperCategory = 'mobile';
          else if (/screenshot|scenery|scene|landscape/i.test(tagLower)) wallpaperCategory = 'scene';
          else if (charNames.some((c) => anime.characters?.some((ch) => ch.name.toLowerCase().includes(c)) && tagLower.includes(c))) {
            wallpaperCategory = 'character';
          }

          const wp: AnimeWallpaperItem = {
            id: `wallhaven-${item.id}`,
            url: item.path,
            previewUrl: item.thumbs?.large || item.thumbs?.original || item.path,
            sourceUrl: item.url || `https://wallhaven.cc/w/${item.id}`,
            sourceName: 'Wallhaven (SFW Anime)',
            attribution: `Verified anime community upload on Wallhaven (#${item.id})`,
            category: 'promotional',
            wallpaperCategory,
            width: width || undefined,
            height: height || undefined,
            resolutionLabel: makeResolutionLabel(width, height),
            aspectOrientation: classifyOrientation(width, height),
            is4K,
            isHD,
            title: `${anime.title} — ${wallpaperCategory === 'mobile' ? 'Mobile' : is4K ? '4K Desktop' : 'HD'} Wallpaper`,
            altText: `${anime.title} verified ${width}x${height} ${wallpaperCategory} wallpaper`,
            verifiedIdentity: true,
            verifiedAlive: true,
            // Third-party Wallhaven user uploads carry varied copyrights — link to source instead of unauthorized direct download
            downloadPermitted: false,
            tags: tags.slice(0, 6),
            lastCheckedAt: nowIso,
          };
          return wp;
        })
      );

      for (const r of detailChecks) {
        if (r.status === 'fulfilled' && r.value) {
          out.push(r.value);
        }
      }
      if (i + 2 < candidates.length) {
        await delayMs(180);
      }
    }
  } catch {
    // Non-fatal external lookup
  }
  return out;
}

async function fetchWikimediaCommonsPermittedMedia(anime: VerifiedAnimeItem): Promise<AnimeMediaImage[]> {
  const cleanTitle = (anime.englishTitle || anime.title).trim();
  if (!cleanTitle || cleanTitle.length < 3) return [];
  const nowIso = new Date().toISOString();
  const out: AnimeMediaImage[] = [];

  try {
    const q = `"${cleanTitle}" anime`;
    const apiUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      q
    )}&gsrnamespace=6&gsrlimit=4&prop=imageinfo&iiprop=url|size|mime|extmetadata&format=json`;
    const res = await fetch(apiUrl, {
      headers: { 'User-Agent': 'AnimeFinder/1.0', Accept: 'application/json' },
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return [];
    const json = await res.json();
    const pages = json?.query?.pages ? Object.values(json.query.pages) : [];

    for (const p of pages as any[]) {
      const info = p?.imageinfo?.[0];
      if (!info?.url || !isSafeExternalHttpsUrl(info.url)) continue;
      if (!/^image\/(jpeg|png|webp)$/i.test(info.mime || '')) continue;
      const metaTitle = `${p.title || ''} ${info.extmetadata?.ImageDescription?.value || ''}`;
      if (!doesMetadataMatchAnime([metaTitle], anime)) continue;

      const licenseName = String(info.extmetadata?.LicenseShortName?.value || '');
      const isFreeLicense = /^(cc0|public domain|cc[- ]by)/i.test(licenseName);
      out.push({
        id: `commons-${p.pageid}`,
        url: info.url,
        previewUrl: info.url,
        sourceUrl: info.descriptionurl || 'https://commons.wikimedia.org',
        sourceName: 'Wikimedia Commons',
        attribution: `Wikimedia Commons (${licenseName || 'Licensed media'})`,
        category: 'promotional',
        width: info.width || undefined,
        height: info.height || undefined,
        resolutionLabel: makeResolutionLabel(info.width, info.height),
        aspectOrientation: classifyOrientation(info.width, info.height),
        title: `${anime.title} Licensed Media`,
        altText: `${anime.title} verified media (${licenseName || 'Commons'})`,
        verifiedIdentity: true,
        verifiedAlive: true,
        downloadPermitted: isFreeLicense,
        license: licenseName || undefined,
        lastCheckedAt: nowIso,
      });
    }
  } catch {
    // Non-fatal
  }
  return out;
}

async function fetchJikanOfficialPictures(malId?: number, animeTitle = ''): Promise<AnimeMediaImage[]> {
  if (!malId || isJikanUnavailable()) return [];
  const nowIso = new Date().toISOString();
  try {
    const res = await fetch(`https://api.jikan.moe/v4/anime/${malId}/pictures`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(2400),
    });
    if (!res.ok) {
      if (res.status >= 500) markJikanUnavailable();
      return [];
    }
    const json = await res.json();
    const pics: any[] = Array.isArray(json?.data) ? json.data : [];
    return pics
      .map((p, idx): AnimeMediaImage | null => {
        const url = p?.jpg?.large_image_url || p?.jpg?.image_url || p?.webp?.large_image_url;
        if (!isSafeExternalHttpsUrl(url)) return null;
        return {
          id: `mal-pic-${malId}-${idx}`,
          url,
          previewUrl: url,
          sourceUrl: `https://myanimelist.net/anime/${malId}/pics`,
          sourceName: 'MyAnimeList / Jikan Official',
          attribution: 'Official MyAnimeList Promotional Picture Archive',
          category: 'promotional',
          resolutionLabel: 'Official Promotional Visual',
          aspectOrientation: 'portrait',
          title: `${animeTitle} Promotional Visual ${idx + 1}`,
          altText: `${animeTitle} official MyAnimeList key visual #${idx + 1}`,
          verifiedIdentity: true,
          verifiedAlive: true,
          downloadPermitted: false,
          lastCheckedAt: nowIso,
        };
      })
      .filter((x): x is AnimeMediaImage => x !== null)
      .slice(0, 8);
  } catch {
    markJikanUnavailable();
    return [];
  }
}

export function getCachedAnimeGallery(slug: string): VerifiedGalleryResult | null {
  const cleanSlug = slugifyTitle(slug);
  if (!cleanSlug) return null;

  const mem = memoryGalleryCache.get(cleanSlug);
  if (mem && mem.expiresAt > Date.now()) {
    return mem.data;
  }

  try {
    const filePath = path.join(GALLERY_CACHE_DIR, `${cleanSlug}.json`);
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      if (parsed?.data && parsed.expiresAt > Date.now()) {
        memoryGalleryCache.set(cleanSlug, parsed);
        return parsed.data as VerifiedGalleryResult;
      }
    }
  } catch {
    // Ignore corrupt cache
  }
  return null;
}

function persistGalleryToDisk(slug: string, data: VerifiedGalleryResult) {
  const ttl = data.wallpapers.length > 0 ? GALLERY_TTL_MS : GALLERY_EMPTY_WP_TTL_MS;
  const payload = { data, expiresAt: Date.now() + ttl };
  memoryGalleryCache.set(slug, payload);
  try {
    ensureCacheDir();
    fs.writeFileSync(path.join(GALLERY_CACHE_DIR, `${slug}.json`), JSON.stringify(payload), 'utf8');
  } catch {
    // Ignore disk errors
  }
}

export async function getVerifiedAnimeGallery(
  anime: VerifiedAnimeItem,
  forceRefresh = false
): Promise<VerifiedGalleryResult> {
  const slug = slugifyTitle(anime.canonicalSlug || anime.title);
  if (!forceRefresh && slug) {
    const cached = getCachedAnimeGallery(slug);
    if (cached) return cached;
  }

  const nowIso = new Date().toISOString();
  const seenUrls = new Set<string>();
  const rawImages: AnimeMediaImage[] = [];
  const rawWallpapers: AnimeWallpaperItem[] = [];

  const pushUniqueImage = (img: AnimeMediaImage | null) => {
    if (!img || !isSafeExternalHttpsUrl(img.url)) return;
    const norm = normalizeMediaUrl(img.url);
    if (seenUrls.has(norm)) return;
    seenUrls.add(norm);
    rawImages.push(img);
  };

  // 1. Official AniList Cover Poster & Key Visual Banner
  if (anime.poster && isSafeExternalHttpsUrl(anime.poster)) {
    pushUniqueImage({
      id: `anilist-poster-${slug}`,
      url: anime.poster,
      previewUrl: anime.poster,
      sourceUrl: anime.siteUrl || 'https://anilist.co',
      sourceName: 'AniList Official Cover',
      attribution: `Official key visual poster via ${anime.siteUrl || 'AniList'}`,
      category: 'poster',
      resolutionLabel: 'Official Key Visual',
      aspectOrientation: 'portrait',
      title: `${anime.title} Official Key Visual Poster`,
      altText: `${anime.title} official anime cover poster`,
      verifiedIdentity: true,
      verifiedAlive: true,
      downloadPermitted: false,
      lastCheckedAt: nowIso,
    });
  }

  if (anime.bannerImage && isSafeExternalHttpsUrl(anime.bannerImage)) {
    pushUniqueImage({
      id: `anilist-banner-${slug}`,
      url: anime.bannerImage,
      previewUrl: anime.bannerImage,
      sourceUrl: anime.siteUrl || 'https://anilist.co',
      sourceName: 'AniList Official Banner',
      attribution: `Official promotional banner via ${anime.siteUrl || 'AniList'}`,
      category: 'key-visual',
      resolutionLabel: 'Official Wide Key Visual',
      aspectOrientation: 'landscape',
      title: `${anime.title} Promotional Key Visual`,
      altText: `${anime.title} official widescreen promotional key visual`,
      verifiedIdentity: true,
      verifiedAlive: true,
      downloadPermitted: false,
      lastCheckedAt: nowIso,
    });

    // Also include verified wide key-visual in wallpaper showcase (clearly non-4K unless dimensions confirm)
    rawWallpapers.push({
      id: `wp-keyvisual-${slug}`,
      url: anime.bannerImage,
      previewUrl: anime.bannerImage,
      sourceUrl: anime.siteUrl || 'https://anilist.co',
      sourceName: 'AniList Official Artwork',
      attribution: `Official Series Key Visual via ${anime.siteUrl || 'AniList'}`,
      category: 'key-visual',
      wallpaperCategory: 'key-visual',
      resolutionLabel: 'Official Key Visual',
      aspectOrientation: 'landscape',
      is4K: false,
      isHD: true,
      title: `${anime.title} — Official Key Visual Banner`,
      altText: `${anime.title} official promotional key visual wallpaper`,
      verifiedIdentity: true,
      verifiedAlive: true,
      downloadPermitted: false,
      lastCheckedAt: nowIso,
    });
  }

  // 2. Licensed Streaming Episode Screenshots from AniList
  if (Array.isArray(anime.streamingEpisodes)) {
    anime.streamingEpisodes.slice(0, 8).forEach((ep, idx) => {
      if (ep?.thumbnail && isSafeExternalHttpsUrl(ep.thumbnail)) {
        pushUniqueImage({
          id: `ep-shot-${slug}-${idx}`,
          url: ep.thumbnail,
          previewUrl: ep.thumbnail,
          sourceUrl: ep.url || anime.siteUrl || 'https://anilist.co',
          sourceName: ep.site || 'Official Broadcaster Still',
          attribution: `Licensed episode still via ${ep.site || 'Official Stream'}`,
          category: 'screenshot',
          resolutionLabel: 'Episode Still',
          aspectOrientation: 'landscape',
          title: ep.title || `${anime.title} Episode Screenshot ${idx + 1}`,
          altText: `${anime.title} scene screenshot: ${ep.title || `Episode ${idx + 1}`}`,
          verifiedIdentity: true,
          verifiedAlive: true,
          downloadPermitted: false,
          lastCheckedAt: nowIso,
        });

        if (idx < 3) {
          rawWallpapers.push({
            id: `wp-ep-shot-${slug}-${idx}`,
            url: ep.thumbnail,
            previewUrl: ep.thumbnail,
            sourceUrl: ep.url || anime.siteUrl || 'https://anilist.co',
            sourceName: ep.site || 'Official Broadcaster Still',
            attribution: `Licensed Scene Still via ${ep.site || 'Official Stream'}`,
            category: 'screenshot',
            wallpaperCategory: 'scene',
            resolutionLabel: 'Official Scene Still',
            aspectOrientation: 'landscape',
            is4K: false,
            isHD: false,
            title: `${anime.title} — ${ep.title || `Scene Still ${idx + 1}`}`,
            altText: `${anime.title} verified official anime scene visual`,
            verifiedIdentity: true,
            verifiedAlive: true,
            downloadPermitted: false,
            lastCheckedAt: nowIso,
          });
        }
      }
    });
  }

  // 3. Official Season & Movie Posters from Franchise Relations
  if (Array.isArray(anime.relations)) {
    anime.relations.slice(0, 10).forEach((rel, idx) => {
      if (rel?.poster && isSafeExternalHttpsUrl(rel.poster)) {
        const isMovie = rel.format === 'MOVIE';
        pushUniqueImage({
          id: `rel-poster-${slug}-${idx}`,
          url: rel.poster,
          previewUrl: rel.poster,
          sourceUrl: rel.url || anime.siteUrl || 'https://anilist.co',
          sourceName: 'AniList Franchise Entry',
          attribution: `${rel.relationType}: ${rel.title}`,
          category: isMovie ? 'movie-poster' : 'season-poster',
          resolutionLabel: isMovie ? 'Movie Poster' : 'Season Poster',
          aspectOrientation: 'portrait',
          title: `${rel.title} (${rel.format || 'Anime'})`,
          altText: `${rel.title} official ${isMovie ? 'movie' : 'season'} poster`,
          verifiedIdentity: true,
          verifiedAlive: true,
          downloadPermitted: false,
          lastCheckedAt: nowIso,
        });
      }
    });
  }

  // 4. Official Character Portraits
  if (Array.isArray(anime.characters)) {
    anime.characters.slice(0, 8).forEach((ch, idx) => {
      if (ch?.image && isSafeExternalHttpsUrl(ch.image)) {
        pushUniqueImage({
          id: `char-portrait-${slug}-${idx}`,
          url: ch.image,
          previewUrl: ch.image,
          sourceUrl: ch.url || anime.siteUrl || 'https://anilist.co',
          sourceName: 'AniList Character Archive',
          attribution: `Character Visual: ${ch.name} (${ch.role})`,
          category: 'character',
          resolutionLabel: 'Character Portrait',
          aspectOrientation: 'portrait',
          title: `${ch.name} (${ch.role})`,
          altText: `${ch.name} official character portrait from ${anime.title}`,
          verifiedIdentity: true,
          verifiedAlive: true,
          downloadPermitted: false,
          lastCheckedAt: nowIso,
        });
      }
    });
  }

  // 5. YouTube Trailer High-Res Keyframe Still (when trailer id exists)
  if (anime.trailerYoutubeId) {
    const ytThumb = `https://img.youtube.com/vi/${anime.trailerYoutubeId}/hqdefault.jpg`;
    pushUniqueImage({
      id: `yt-trailer-${slug}`,
      url: ytThumb,
      previewUrl: ytThumb,
      sourceUrl: anime.trailerUrl || `https://www.youtube.com/watch?v=${anime.trailerYoutubeId}`,
      sourceName: 'Official Trailer Preview',
      attribution: `Official Trailer Visual via YouTube (${anime.trailerYoutubeId})`,
      category: 'promotional',
      resolutionLabel: 'Trailer Keyframe',
      aspectOrientation: 'landscape',
      title: `${anime.title} Official Trailer Still`,
      altText: `${anime.title} official promotional trailer still`,
      verifiedIdentity: true,
      verifiedAlive: true,
      downloadPermitted: false,
      lastCheckedAt: nowIso,
    });
  }

  // 6. Parallel external discovery: Kitsu artwork, Jikan pictures (if available), Wallhaven SFW verified wallpapers, Wikimedia Commons
  const [multiSource, jikanPics, wallhavenItems, commonsItems] = await Promise.all([
    fetchMultiSourceAnimeComparison(anime),
    fetchJikanOfficialPictures(anime.mal_id, anime.title),
    fetchWallhavenVerifiedWallpapers(anime),
    fetchWikimediaCommonsPermittedMedia(anime),
  ]);

  if (multiSource.kitsuCoverImage?.url) {
    const kw = multiSource.kitsuCoverImage.width;
    const kh = multiSource.kitsuCoverImage.height;
    pushUniqueImage({
      id: `kitsu-cover-${slug}`,
      url: multiSource.kitsuCoverImage.url,
      previewUrl: multiSource.kitsuCoverImage.url,
      sourceUrl: multiSource.kitsuUrl || 'https://kitsu.io',
      sourceName: 'Kitsu Promotional Cover',
      attribution: `Promotional cover via ${multiSource.kitsuUrl || 'Kitsu'}`,
      category: 'promotional',
      width: kw,
      height: kh,
      resolutionLabel: makeResolutionLabel(kw, kh),
      aspectOrientation: classifyOrientation(kw, kh, 'landscape'),
      title: `${anime.title} Kitsu Promotional Cover`,
      altText: `${anime.title} verified promotional banner artwork`,
      verifiedIdentity: true,
      verifiedAlive: true,
      downloadPermitted: false,
      lastCheckedAt: nowIso,
    });

    rawWallpapers.push({
      id: `wp-kitsu-cover-${slug}`,
      url: multiSource.kitsuCoverImage.url,
      previewUrl: multiSource.kitsuCoverImage.url,
      sourceUrl: multiSource.kitsuUrl || 'https://kitsu.io',
      sourceName: 'Kitsu Cover Art',
      attribution: `Official Cover Banner via ${multiSource.kitsuUrl || 'Kitsu'}`,
      category: 'promotional',
      wallpaperCategory: 'desktop',
      width: kw,
      height: kh,
      resolutionLabel: makeResolutionLabel(kw, kh),
      aspectOrientation: classifyOrientation(kw, kh, 'landscape'),
      is4K: Boolean((kw && kw >= 3840) || (kh && kh >= 2160)),
      isHD: Boolean((kw && kw >= 1280) || (kh && kh >= 720) || !kw),
      title: `${anime.title} — Promotional Wide Wallpaper`,
      altText: `${anime.title} promotional wide wallpaper banner`,
      verifiedIdentity: true,
      verifiedAlive: true,
      downloadPermitted: false,
      lastCheckedAt: nowIso,
    });
  }

  for (const jp of jikanPics) pushUniqueImage(jp);
  for (const ci of commonsItems) {
    pushUniqueImage(ci);
    if (ci.downloadPermitted && (ci.width || 0) >= 800) {
      rawWallpapers.push({
        ...ci,
        id: `wp-${ci.id}`,
        wallpaperCategory: classifyOrientation(ci.width, ci.height) === 'portrait' ? 'mobile' : 'desktop',
        is4K: Boolean((ci.width && ci.width >= 3840) || (ci.height && ci.height >= 2160)),
        isHD: Boolean((ci.width && ci.width >= 1280) || (ci.height && ci.height >= 720)),
      });
    }
  }

  // Deduplicate wallpapers separately by normalized URL
  const wpSeen = new Set<string>();
  const dedupedWallpapers: AnimeWallpaperItem[] = [];
  for (const wp of [...wallhavenItems, ...rawWallpapers]) {
    if (!isSafeExternalHttpsUrl(wp.url)) continue;
    const norm = normalizeMediaUrl(wp.url);
    if (wpSeen.has(norm)) continue;
    wpSeen.add(norm);
    dedupedWallpapers.push(wp);
  }

  // 7. Run sequential/deduped broken-image checks on collected gallery & wallpaper candidates
  const urlCheckCache = new Map<string, Promise<boolean>>();
  const { alive: verifiedImages, brokenCount: imgBroken } = await batchVerifyUrls(
    rawImages.slice(0, 24),
    4,
    urlCheckCache
  );
  const { alive: verifiedWallpapers, brokenCount: wpBroken } = await batchVerifyUrls(
    dedupedWallpapers.slice(0, 14),
    4,
    urlCheckCache
  );

  const result: VerifiedGalleryResult = {
    slug,
    imagesGallery: verifiedImages,
    wallpapers: verifiedWallpapers,
    brokenRemovedCount: imgBroken + wpBroken,
    lastCheckedAt: nowIso,
  };

  if (slug) {
    persistGalleryToDisk(slug, result);
  }
  return result;
}
