import { AnimeWallpaperItem, VerifiedAnimeItem } from '../types';
import { toAnimeSlug } from './slug';

const DOMAIN = 'https://remix-anime-finder-8939.ai.studio';

export const generateAnimeMeta = (anime: VerifiedAnimeItem) => {
  const slug = anime.canonicalSlug || toAnimeSlug(anime.title) || 'anime';
  const title = `${anime.title}${anime.year ? ` (${anime.year})` : ''} – Episodes, Cast, History & Where to Watch | Anime Finder`;
  const cleanSynopsis = anime.synopsis ? anime.synopsis.replace(/\s+/g, ' ').trim() : '';
  const description = cleanSynopsis
    ? cleanSynopsis.substring(0, 155) + (cleanSynopsis.length > 155 ? '...' : '')
    : `Complete encyclopedia, cast, voice actors, watch order, official artwork, and where to stream ${anime.title} legally on Anime Finder.`;

  const directors = (anime.staff || []).filter((s) => s.category === 'Director').map((s) => ({ '@type': 'Person', name: s.name }));
  const creators = (anime.staff || []).filter((s) => s.category === 'Original Creator').map((s) => ({ '@type': 'Person', name: s.name }));

  return {
    title,
    description,
    canonicalUrl: `/anime/${slug}`,
    structuredData: {
      '@context': 'https://schema.org',
      '@type': anime.format === 'MOVIE' ? 'Movie' : 'TVSeries',
      name: anime.title,
      alternateName: [anime.japaneseTitle, anime.englishTitle, ...(anime.synonyms || [])].filter(Boolean),
      description,
      image: anime.poster || undefined,
      genre: anime.genres || [],
      numberOfEpisodes: anime.episodes,
      startDate: anime.releaseDate || (anime.year ? String(anime.year) : undefined),
      endDate: anime.endDate || undefined,
      productionCompany: anime.studios?.map((s) => ({ '@type': 'Organization', name: s })),
      director: directors.length > 0 ? directors : undefined,
      creator: creators.length > 0 ? creators : undefined,
      character: anime.characters?.slice(0, 6).map((c) => ({ '@type': 'Person', name: c.name })),
      aggregateRating: anime.rating
        ? {
            '@type': 'AggregateRating',
            ratingValue: anime.rating,
            bestRating: '10',
            worstRating: '1',
          }
        : undefined,
    },
  };
};

export const generateAnimeWallpapersMeta = (anime: VerifiedAnimeItem, wallpapers: AnimeWallpaperItem[]) => {
  const slug = anime.canonicalSlug || toAnimeSlug(anime.title) || 'anime';
  const has4K = wallpapers.some((w) => w.is4K);
  const title = `${anime.title} Wallpapers${has4K ? ' (HD & 4K)' : ' (HD Gallery)'} – Verified Desktop & Mobile Art | Anime Finder`;
  const description = `Explore ${wallpapers.length} verified ${anime.title} desktop, mobile, character, and key visual wallpapers with source attribution and exact verified resolutions.`;

  return {
    title,
    description,
    canonicalUrl: `/anime/${slug}/wallpapers`,
    indexable: wallpapers.length >= 2,
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'ImageGallery',
      name: `${anime.title} Verified Wallpaper Gallery`,
      description,
      url: `${DOMAIN}/anime/${slug}/wallpapers`,
      associatedMedia: wallpapers.slice(0, 12).map((w) => ({
        '@type': 'ImageObject',
        contentUrl: w.url,
        thumbnailUrl: w.previewUrl || w.url,
        name: w.title,
        caption: w.attribution,
        width: w.width || undefined,
        height: w.height || undefined,
      })),
    },
  };
};

export const generateDefaultMeta = () => {
  return {
    title: 'Anime Finder | Search, Encyclopedia, Wallpapers & Where to Watch',
    description:
      'Discover anime from every era, explore full character & historical encyclopedias, verified real artwork galleries, and legal streaming platforms.',
    canonicalUrl: '/',
  };
};
