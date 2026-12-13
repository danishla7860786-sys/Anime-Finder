export type VerificationStatus = 'SUCCESS' | 'PARTIAL_RESULT' | 'NOT_FOUND' | 'VERIFICATION_ERROR' | 'ERROR';

export type AvailabilityStatus = 'AVAILABLE' | 'NOT_FOUND' | 'COULD_NOT_VERIFY';

export interface PlatformWatchStatus {
  platform: 'MovieBox' | 'AnimeXStream' | 'Netflix' | 'Crunchyroll' | 'Prime Video' | 'Disney+ / Hotstar' | 'Muse Asia' | 'JioCinema' | string;
  status: AvailabilityStatus;
  language?: string;
  details?: string;
  url?: string;
  verified: boolean;
  checkedAt?: string;
}

export interface StreamingPlatform {
  name: string;
  region?: string;
  audio?: string[];
  url?: string;
  verified?: boolean;
}

export interface SourceLink {
  title: string;
  url: string;
}

export interface SeasonDetail {
  mal_id?: number;
  seasonNumber: number;
  title: string;
  releaseYear?: number | string;
  episodes: number | string;
  episodeRange?: string;
  status: 'Finished' | 'Airing' | 'Upcoming';
  languages?: string[];
  poster?: string | null;
  streaming?: StreamingPlatform[];
  watchUrl?: string;
  synopsis?: string;
}

export interface SpecialItem {
  mal_id?: number;
  type: 'Movie' | 'OVA' | 'ONA' | 'Special';
  title: string;
  releaseYear?: number | string;
  runtime?: string;
  episodes?: number | string;
  poster?: string | null;
  streaming?: string;
  watchUrl?: string;
  note?: string;
}

export interface EpisodeBreakdown {
  tvEpisodes: string | number;
  tvSeasons?: string | number;
  specials?: string | number;
  movies?: string | number;
  note?: string;
}

export interface WatchPlatform {
  name: string;
  url: string;
  source?: string;
  type?: 'streaming' | 'external';
  verified: boolean;
  verifiedAnimeSpecific?: boolean;
}

export interface AnimeVoiceActor {
  name: string;
  language: string;
  image?: string;
  url?: string;
}

export interface AnimeCharacterDetail {
  name: string;
  nativeName?: string;
  role: string;
  image?: string;
  url?: string;
  description?: string;
  voiceActors?: AnimeVoiceActor[];
  abilitiesSummary?: string;
}

export interface AnimeStaffMember {
  name: string;
  role: string;
  category?: 'Director' | 'Writer' | 'Original Creator' | 'Music' | 'Producer' | 'Studio Staff';
}

export interface AnimeRankingBadge {
  rank: number;
  type: string;
  allTime?: boolean;
  year?: number | null;
  season?: string | null;
  context: string;
}

export interface AnimeMediaImage {
  id: string;
  url: string;
  previewUrl: string;
  sourceUrl: string;
  sourceName: string;
  attribution: string;
  category: 'poster' | 'key-visual' | 'promotional' | 'screenshot' | 'character' | 'season-poster' | 'movie-poster';
  width?: number;
  height?: number;
  resolutionLabel: string;
  aspectOrientation: 'portrait' | 'landscape' | 'square';
  title: string;
  altText: string;
  verifiedIdentity: boolean;
  verifiedAlive: boolean;
  downloadPermitted: boolean;
  license?: string;
  lastCheckedAt: string;
}

export interface AnimeWallpaperItem extends AnimeMediaImage {
  wallpaperCategory: 'desktop' | 'mobile' | 'character' | 'scene' | 'key-visual';
  is4K: boolean;
  isHD: boolean;
  tags?: string[];
}

export interface AnimeEncyclopediaWatchStep {
  step: number;
  title: string;
  type: string;
  releaseYear?: number | string;
  episodes?: string;
  note: string;
  slug?: string;
}

export interface AnimeEncyclopediaSeasonArc {
  title: string;
  seasonOrArc: string;
  releaseYear?: number | string;
  episodes?: string;
  summary: string;
  keyEvents?: string[];
}

export interface AnimeEncyclopediaCharacterGuide {
  name: string;
  role: string;
  abilitiesAndPowers: string;
  backstorySummary: string;
  voiceActors?: string;
  officialFactsVsTheories?: string;
}

export interface AnimeEncyclopediaData {
  slug: string;
  title: string;
  shortSummary: string;
  backgroundInfo: string;
  historicalContext: string;
  spoilerFreeOverview: string;
  detailedPlot: string;
  endingExplanation: string;
  chronologicalTimeline: string;
  watchOrderSteps: AnimeEncyclopediaWatchStep[];
  seasonsAndArcs: AnimeEncyclopediaSeasonArc[];
  characterGuides: AnimeEncyclopediaCharacterGuide[];
  soundtracksAndThemes: {
    openings: string[];
    endings: string[];
    composerNote: string;
  };
  awardsAndAchievements: string[];
  interestingFacts: string[];
  faqs: { q: string; a: string }[];
  sourceDiscrepancies: string[];
  officialVsAiNote: string;
  sourceLinks: SourceLink[];
  generatedAt: string;
  aiSynthesized: boolean;
}

export interface VerifiedAnimeItem {
  id?: string | number;
  mal_id?: number;
  idMal?: number;
  title: string;
  englishTitle?: string;
  japaneseTitle?: string;
  synonyms?: string[];
  poster: string | null;
  verificationStatus?: VerificationStatus;
  status: 'Airing' | 'Finished' | 'Upcoming' | 'Unknown';
  rating?: number;
  ratingSource?: string;
  year?: number;
  season?: string;
  seasonYear?: number | string;
  seasons?: string | number;
  episodes?: string | number;
  episodeBreakdown?: EpisodeBreakdown;
  genres?: string[];
  hindiDub?: 'Verified' | 'Not Available' | 'Unknown';
  englishDub?: 'Verified' | 'Not Available' | 'Unknown';
  streaming?: StreamingPlatform[];
  watchLinks?: { site: string; url: string; type?: string }[];
  watchPlatforms?: WatchPlatform[];
  externalLinks?: { site?: string; url?: string; type?: string }[];
  streamingEpisodes?: { title?: string; site?: string; url?: string; thumbnail?: string }[];
  releaseDate?: string;
  endDate?: string;
  sourceMaterial?: string;
  animexstreamUrl?: string;
  animexstreamVerified?: boolean;
  animovieUrl?: string;
  animovieVerified?: boolean;
  siteUrl?: string;
  platformAvailability?: PlatformWatchStatus[];
  seasonsList?: SeasonDetail[];
  moviesList?: SpecialItem[];
  specialsList?: SpecialItem[];
  synopsis?: string;
  historicalSummary?: string;
  reason?: string;
  matchScore?: number;
  whyYouWillLikeIt?: string;
  bannerImage?: string;
  popularity?: number;
  trailer?: { id?: string | null; site?: string | null; thumbnail?: string | null } | null;
  trailerUrl?: string;
  trailerEmbedUrl?: string;
  trailerYoutubeId?: string;
  characters?: AnimeCharacterDetail[];
  studios?: string[];
  producers?: string[];
  staff?: AnimeStaffMember[];
  rankings?: AnimeRankingBadge[];
  relations?: { relationType: string; title: string; format?: string; slug?: string; year?: number; url?: string; poster?: string | null }[];
  relatedSlugs?: { title: string; slug: string; poster?: string | null; year?: number; rating?: number; genres?: string[] }[];
  similarRecommendations?: { title: string; slug: string; poster?: string | null; year?: number; rating?: number; format?: string }[];
  imagesGallery?: AnimeMediaImage[];
  wallpapers?: AnimeWallpaperItem[];
  sourceDiscrepancies?: string[];
  format?: string;
  duration?: number;
  nextAiringEpisode?: { episode: number; airingAt: number; timeUntilAiring: number } | null;
  lastUpdated?: string;
  canonicalSlug?: string;
  sourceAttribution?: string;
  tags?: string[];
  sourceLinks?: SourceLink[];
  mangaSource?: {
    isMangaBased?: boolean;
    sourceType?: string;
    mangaTitle?: string;
    chapters?: number | string;
    volumes?: number | string;
    author?: string;
    status?: string;
    url?: string;
  };
}

export interface ParsedSearchCriteria {
  genres?: string[];
  minEpisodes?: number;
  maxEpisodes?: number;
  minSeasons?: number;
  maxSeasons?: number;
  startYear?: number;
  endYear?: number;
  status?: 'Finished' | 'Airing' | 'Upcoming';
  hindiDubOnly?: boolean;
  englishDubOnly?: boolean;
  minRating?: number;
  similarTo?: string;
}

export interface SearchTurn {
  id: string;
  query: string;
  mode: 'search' | 'ask';
  timestamp: string;
  answer: string;
  animeResults: VerifiedAnimeItem[];
  wallpaperResults?: AnimeWallpaperItem[];
  isComparison?: boolean;
  comparisonAnime?: VerifiedAnimeItem[];
  parsedCriteria?: ParsedSearchCriteria;
  verificationStatus?: VerificationStatus | 'ERROR';
  isAlternativeMatch?: boolean;
  loading?: boolean;
  loadingStep?: string;
  error?: string | null;
  sourceLinks?: SourceLink[];
  followUpSuggestions?: string[];
  lastUpdated?: string;
  modelUsed?: string;
}

export interface ChatMessageContext {
  role: 'user' | 'assistant';
  content: string;
  animeTitles?: string[];
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  token?: string;
  createdAt: string;
  favorites: string[]; // anime IDs or titles
  savedQuestionsCount: number;
  isVerified?: boolean;
  profilePicture?: string | null;
}

export interface NewAnimeItem {
  id: string;
  mal_id: number;
  title: string;
  englishTitle: string;
  japaneseTitle: string;
  poster: string | null;
  releaseDate: string; // YYYY-MM-DD
  formattedReleaseDate: string;
  year: number;
  status: string; // Airing, Finished
  isAiring: boolean;
  genres: string[];
  episodes: number;
  currentEpisodes: number;
  latestEpisode: number;
  lastUpdated: string;
  seasons: string;
  allSeasons: string[];
  languages: string[];
  rating: number;
  synopsis: string;
  streamingAvailability: { platform: string; url: string }[];
  verifiedLinks: { title: string; url: string }[];
  trailer?: { id?: string | null; site?: string | null; thumbnail?: string | null } | null;
  trailerUrl?: string;
  trailerEmbedUrl?: string;
  trailerYoutubeId?: string;
}

export interface AdImpression {
  userId: string;
  zoneId: string;
  timestamp: string;
}

