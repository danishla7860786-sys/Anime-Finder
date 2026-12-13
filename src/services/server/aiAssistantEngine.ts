import { GoogleGenAI } from '@google/genai';
import type { AnimeWallpaperItem, SourceLink, VerifiedAnimeItem } from '../../types';
import {
  type CharacterLookupResult,
  fetchAniListRichMediaByTitle,
  fetchJikanSeasonalAnime,
  fetchVerifiedLiveAnime,
  searchAniListCharacter,
  searchAniListCriteria,
} from './animeKnowledgeEngine';
import {
  findSeoAnimeByQueryOrSlug,
  registerOrUpdateSeoAnime,
  searchSeoRegistryByCriteria,
} from './seoRegistry';
import { getVerifiedAnimeGallery } from './imageGalleryService';

export interface AssistantRequestInput {
  prompt: string;
  conversationContext?: Array<{
    role: 'user' | 'assistant';
    content: string;
    animeTitles?: string[];
  }>;
  selectedLanguage?: string;
}

export interface AssistantResponsePayload {
  answer: string;
  animeResults: VerifiedAnimeItem[];
  wallpaperResults?: AnimeWallpaperItem[];
  isComparison: boolean;
  comparisonAnime?: VerifiedAnimeItem[];
  parsedCriteria: Record<string, any>;
  isAlternativeMatch: boolean;
  verificationStatus: 'SUCCESS' | 'PARTIAL_RESULT' | 'NOT_FOUND' | 'ERROR';
  sourceLinks: SourceLink[];
  followUpSuggestions: string[];
  lastUpdated: string;
  modelUsed: string;
  error?: string;
  logs: string[];
}

export function detectLanguagePreference(prompt: string, selectedLanguage = 'auto'): string {
  if (selectedLanguage && selectedLanguage !== 'auto') return selectedLanguage;
  const clean = prompt.trim();
  if (/[\u0600-\u06FF]/.test(clean)) return 'ur';
  if (/[\u0900-\u097F]/.test(clean)) return 'hi';
  if (/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/.test(clean)) return 'ja';
  if (/[\u0980-\u09FF]/.test(clean)) return 'bn';
  if (/\b(batao|bataiye|chahiye|jaisi|jesi|konsa|kaun|kahan|kaha|kis|iska|iski|iske|karein|dekhna|dekho|mujhe|aur|zyada|kam|accha|achha|hai|hain|hoon|hun|kitne|kaunsa|kyun|kya|wala|wali|karo|samjhao)\b/i.test(clean)) {
    return 'roman_urdu';
  }
  if (/\b(donde|puedo|mejores|animes|como)\b/i.test(clean)) return 'es';
  if (/\b(ou|regarder|meilleurs|anime)\b/i.test(clean)) return 'fr';
  return 'en';
}

export function isPureWatchLocationIntent(prompt: string): boolean {
  const lower = prompt.toLowerCase();
  // Do NOT hijack recommendation, watch order, plot, comparison, seasonal, or upcoming questions
  if (
    /\b(recommend|suggest|similar|like\b|jaisi|jesi|order|timeline|chronological|after\b|before\b|ending|story|plot|explain|vs\b|versus|compare|strongest|power|abilities|ability|character|upcoming|releasing|this month|2025|2026|underrated|overpowered|op mc|revenge|school life|magic|between|movies?|ova|onas?|who is|what happens|forgot)\b/i.test(
      lower
    )
  ) {
    return false;
  }

  const explicitWatchPhrase =
    /\b(where (?:can i|to|is) watch|which platform|available on|par hai|pe hai|kahan dekh|kaha dekh|kahan milega|kaha milega|dekh sakta|dekhun|dekhu)\b/i.test(
      lower
    ) ||
    (/(netflix|crunchyroll|hulu|disney|prime video|amazon prime|animexstream|animovie)/i.test(lower) &&
      /\b(available|hai|on|par|pe)\b/i.test(lower));

  return explicitWatchPhrase;
}

const KNOWN_ANIME_PHRASES = [
  'solo leveling',
  'attack on titan',
  'shingeki no kyojin',
  'demon slayer',
  'kimetsu no yaiba',
  'jujutsu kaisen',
  'one piece',
  'naruto shippuden',
  'naruto',
  'bleach',
  'death note',
  'chainsaw man',
  'frieren',
  'spy x family',
  'fullmetal alchemist',
  'hunter x hunter',
  'steins gate',
  'code geass',
  'dragon ball z',
  'dragon ball super',
  'dragon ball',
  'one punch man',
  'my hero academia',
  'tokyo ghoul',
  'vinland saga',
  'mob psycho 100',
  'blue lock',
  'dandadan',
  'kaiju no 8',
  'cowboy bebop',
  'neon genesis evangelion',
  'yu yu hakusho',
  'inuyasha',
  'rurouni kenshin',
  'trigun',
  'ghost in the shell',
  'samurai champloo',
  'gurren lagann',
  'berserk',
  'monster',
  'fate',
  're zero',
  'sword art online',
  'black clover',
  'fairy tail',
  'gintama',
  'haikyu',
  'kaguya sama',
  'horimiya',
  'your name',
  'spirited away',
  'akira',
  'eminence in shadow',
  'mushoku tensei',
  'overlord',
  'that time i got reincarnated as a slime',
  'classroom of the elite',
  'sakamoto days',
  'gachiakuta',
];

const JAPANESE_TITLE_MAP: Record<string, string> = {
  '呪術廻戦': 'jujutsu kaisen',
  '進撃の巨人': 'attack on titan',
  '鬼滅の刃': 'demon slayer',
  '葬送のフリーレン': 'frieren',
  '俺だけレベルアップな件': 'solo leveling',
  'ワンピース': 'one piece',
  'ナルト': 'naruto',
  'デスノート': 'death note',
  'チェンソーマン': 'chainsaw man',
};

const KNOWN_CHARACTER_NAMES = [
  'gojo',
  'satoru gojo',
  'sukuna',
  'ryomen sukuna',
  'goku',
  'saitama',
  'luffy',
  'monkey d luffy',
  'zoro',
  'naruto uzumaki',
  'sasuke',
  'itachi',
  'madara',
  'ichigo',
  'aizen',
  'eren',
  'levi',
  'sung jinwoo',
  'jinwoo',
  'tanjiro',
  'light yagami',
  'lelouch',
  'killua',
  'guts',
  'frieren',
  'denji',
  'makima',
  'rimuru',
  'anos voldigoad',
  'cid kagenou',
  'vegeta',
  'yuji itadori',
  'megumi',
];

function extractCandidateEntities(
  prompt: string,
  conversationContext?: AssistantRequestInput['conversationContext']
): {
  animeEntities: string[];
  characterEntities: string[];
  genres: string[];
  startYear?: number;
  endYear?: number;
  maxEpisodes?: number;
  minEpisodes?: number;
  statusFilter?: 'RELEASING' | 'NOT_YET_RELEASED' | 'FINISHED';
  formatFilter?: 'TV' | 'MOVIE' | 'OVA' | 'ONA';
  wantsUpcoming: boolean;
  wantsAiring: boolean;
  wantsUnderrated: boolean;
  wantsWallpapers: boolean;
  isComparison: boolean;
  isFollowUpMoreLikeThis: boolean;
  previouslyMentionedTitles: string[];
} {
  const lower = prompt.toLowerCase();
  const animeSet = new Set<string>();
  const charSet = new Set<string>();

  for (const [jp, en] of Object.entries(JAPANESE_TITLE_MAP)) {
    if (prompt.includes(jp)) animeSet.add(en);
  }
  for (const title of KNOWN_ANIME_PHRASES) {
    if (lower.includes(title)) animeSet.add(title);
  }
  if (lower.includes('fate')) animeSet.add('Fate/stay night: Unlimited Blade Works');
  for (const ch of KNOWN_CHARACTER_NAMES) {
    if (new RegExp(`\\b${ch.replace(/\s+/g, '\\s+')}\\b`, 'i').test(lower)) {
      charSet.add(ch);
    }
  }

  const PRONOUN_STOPWORDS = new Set(['this', 'that', 'it', 'these', 'those', 'them', 'me', 'one', 'anime']);

  // Extract explicit "X vs Y" targets
  const vsMatch = prompt.match(/([a-z0-9\s:'-]+?)\s+(?:vs\.?|versus|aur|and)\s+([a-z0-9\s:'-]+)/i);
  if (vsMatch) {
    const left = vsMatch[1].replace(/^(?:compare|who wins|who is stronger|which is better)\s+/i, '').trim();
    const right = vsMatch[2].replace(/\?.*$/, '').trim();
    if (left.length >= 2 && left.length <= 50 && !PRONOUN_STOPWORDS.has(left.toLowerCase())) {
      if (KNOWN_CHARACTER_NAMES.some((c) => left.toLowerCase().includes(c))) charSet.add(left);
      else animeSet.add(left);
    }
    if (right.length >= 2 && right.length <= 50 && !PRONOUN_STOPWORDS.has(right.toLowerCase())) {
      if (KNOWN_CHARACTER_NAMES.some((c) => right.toLowerCase().includes(c))) charSet.add(right);
      else animeSet.add(right);
    }
  }

  // Extract "Anime like X" or "similar to X"
  const simMatch = prompt.match(/(?:like|similar to|jaisi|jesi|after)\s+([A-Za-z0-9\s:'-]+?)(?:[?.!,]|$|\bwhich\b|\bwith\b|\bunder\b)/i);
  if (simMatch && simMatch[1]) {
    const candidate = simMatch[1].trim();
    if (candidate.length >= 3 && candidate.length <= 50 && !PRONOUN_STOPWORDS.has(candidate.toLowerCase())) {
      animeSet.add(candidate);
    }
  }

  // Extract explicit subject queries like "history of X", "about X", "watch order for X", "wallpapers of X"
  if (animeSet.size === 0) {
    const subjectMatch = prompt.match(
      /(?:about|story of|plot of|ending of|history of|watch order (?:for|of)|seasons of|wallpapers? (?:of|for)|images? (?:of|for)|who created|details (?:of|for|about))\s+([A-Za-z0-9\s:'-]{3,50}?)(?:[?.!,]|$|\banime\b|\bwallpapers?\b|\bseasons?\b)/i
    );
    if (subjectMatch && subjectMatch[1]) {
      const candidate = subjectMatch[1].replace(/^(?:the|an?)\s+/i, '').trim();
      if (candidate.length >= 3 && !PRONOUN_STOPWORDS.has(candidate.toLowerCase())) {
        animeSet.add(candidate);
      }
    }
  }

  // Fallback for "Show me real <Title> wallpapers" or "<Title> 4k wallpapers"
  if (animeSet.size === 0) {
    const wpSubjectMatch = prompt.match(
      /(?:show me\s+)?(?:real\s+|verified\s+|official\s+)?([A-Za-z0-9\s:'-]{3,45}?)\s+(?:4k\s+|hd\s+)?(?:wallpapers?|images|posters?)\b/i
    );
    if (wpSubjectMatch && wpSubjectMatch[1]) {
      const candidate = wpSubjectMatch[1]
        .replace(/^(?:give me|find|get|show me|some|best|real|verified|official|anime|the|an?)\s+/gi, '')
        .trim();
      if (candidate.length >= 3 && !PRONOUN_STOPWORDS.has(candidate.toLowerCase())) {
        animeSet.add(candidate);
      }
    }
  }

  const genres: string[] = [];
  const genreKeywords: Record<string, string> = {
    action: 'Action',
    adventure: 'Adventure',
    comedy: 'Comedy',
    funny: 'Comedy',
    drama: 'Drama',
    fantasy: 'Fantasy',
    horror: 'Horror',
    mystery: 'Mystery',
    psychological: 'Psychological',
    romance: 'Romance',
    'sci-fi': 'Sci-Fi',
    scifi: 'Sci-Fi',
    'slice of life': 'Slice of Life',
    sports: 'Sports',
    supernatural: 'Supernatural',
    thriller: 'Thriller',
    mecha: 'Mecha',
    isekai: 'Fantasy',
    magic: 'Fantasy',
  };
  for (const [kw, gName] of Object.entries(genreKeywords)) {
    if (lower.includes(kw) && !genres.includes(gName)) genres.push(gName);
  }
  if (genres.length === 0 && /\b(overpowered|op mc|strongest main character|strongest mc)\b/i.test(lower)) {
    genres.push('Action', 'Fantasy');
  }

  // Year range extraction e.g. "between 2000 and 2010" or "2026"
  let startYear: number | undefined;
  let endYear: number | undefined;
  const rangeMatch = lower.match(/between\s+(19\d\d|20\d\d)\s+(?:and|to|-)\s+(19\d\d|20\d\d)/);
  if (rangeMatch) {
    startYear = parseInt(rangeMatch[1], 10);
    endYear = parseInt(rangeMatch[2], 10);
  } else {
    const singleYear = lower.match(/\b(19[89]\d|20[0-2]\d)\b/);
    if (singleYear && !lower.includes('season')) {
      startYear = parseInt(singleYear[1], 10);
      endYear = startYear;
    }
  }

  let maxEpisodes: number | undefined;
  const underEpMatch = lower.match(/(?:under|less than|below|kam)\s+(\d+)\s*(?:ep|episode)/);
  if (underEpMatch) maxEpisodes = parseInt(underEpMatch[1], 10);
  else if (/\bshort\b/i.test(lower)) maxEpisodes = 26;

  let minEpisodes: number | undefined;
  const overEpMatch = lower.match(/(?:over|more than|above|at least)\s+(\d+)\s*(?:ep|episode)/);
  if (overEpMatch) minEpisodes = parseInt(overEpMatch[1], 10);

  // Decade parsing e.g. "1980s", "1990s", "2000s"
  if (!startYear && !endYear) {
    const decadeMatch = lower.match(/\b(19[789]0|20[012]0)s\b/);
    if (decadeMatch) {
      startYear = parseInt(decadeMatch[1], 10);
      endYear = startYear + 9;
    }
  }

  const wantsUpcoming = /\b(upcoming|this month|next month|coming soon|announced|2026|2027|releasing soon|future)\b/i.test(lower);
  const wantsAiring = /\b(currently airing|airing now|this season|ongoing right now|new anime|latest episodes?)\b/i.test(lower);
  const wantsUnderrated = /\b(underrated|hidden gem|overlooked|lesser known)\b/i.test(lower);
  const wantsWallpapers = /\b(wallpaper|wallpapers|4k background|key visual|promotional image|gallery|posters? of)\b/i.test(lower);
  const isComparison = /\b(vs\.?|versus|compare|stronger|comparison)\b/i.test(lower);

  let formatFilter: 'TV' | 'MOVIE' | 'OVA' | 'ONA' | undefined;
  if (/\bmovies?\b/i.test(lower) && !/\btv\b/i.test(lower)) formatFilter = 'MOVIE';
  else if (/\bovas?\b/i.test(lower)) formatFilter = 'OVA';
  else if (/\bonas?\b/i.test(lower)) formatFilter = 'ONA';

  let statusFilter: 'RELEASING' | 'NOT_YET_RELEASED' | 'FINISHED' | undefined;
  if (wantsUpcoming && !wantsAiring) statusFilter = 'NOT_YET_RELEASED';
  else if (wantsAiring) statusFilter = 'RELEASING';
  else if (/\b(completed|finished)\b/i.test(lower)) statusFilter = 'FINISHED';

  const previouslyMentionedTitles: string[] = [];
  if (Array.isArray(conversationContext)) {
    for (const msg of conversationContext) {
      if (Array.isArray(msg.animeTitles)) {
        for (const t of msg.animeTitles) {
          if (t && !previouslyMentionedTitles.includes(t)) previouslyMentionedTitles.push(t);
        }
      }
    }
  }

  const isFollowUpMoreLikeThis =
    /\b(more like this|more of these|aur batao|next|another one|anything else|more recommendations|different ones|similar to that|only short)\b/i.test(
      lower
    ) && animeSet.size === 0;

  // Inherit anime entity from last conversation turn if user asks follow-up like "What about its seasons?" or "More like this"
  if (
    animeSet.size === 0 &&
    charSet.size === 0 &&
    Array.isArray(conversationContext) &&
    conversationContext.length > 0 &&
    (isFollowUpMoreLikeThis || /\b(its|it|that anime|that show|uske|uska|iski|their|more)\b/i.test(lower))
  ) {
    for (let i = conversationContext.length - 1; i >= 0; i--) {
      const msg = conversationContext[i];
      if (Array.isArray(msg.animeTitles) && msg.animeTitles.length > 0) {
        animeSet.add(msg.animeTitles[0]);
        break;
      }
    }
  }

  return {
    animeEntities: Array.from(animeSet).slice(0, 3),
    characterEntities: Array.from(charSet).slice(0, 3),
    genres,
    startYear,
    endYear,
    maxEpisodes,
    minEpisodes,
    statusFilter,
    formatFilter,
    wantsUpcoming,
    wantsAiring,
    wantsUnderrated,
    wantsWallpapers,
    isComparison,
    isFollowUpMoreLikeThis,
    previouslyMentionedTitles,
  };
}

function parseMetaBlock(rawText: string): {
  cleanMarkdown: string;
  recommendedTitles: string[];
  followUpSuggestions: string[];
  isComparison: boolean;
} {
  const metaRegex = /<meta_json>([\s\S]*?)<\/meta_json>/i;
  const match = rawText.match(metaRegex);
  let cleanMarkdown = rawText.replace(metaRegex, '').trim();
  // Also strip accidental trailing ```json blocks if model used fenced JSON instead of <meta_json>
  let recommendedTitles: string[] = [];
  let followUpSuggestions: string[] = [];
  let isComparison = false;

  if (match && match[1]) {
    try {
      const cleanedJson = match[1].replace(/```json|```/gi, '').trim();
      const parsed = JSON.parse(cleanedJson);
      if (Array.isArray(parsed.recommendedTitles)) {
        recommendedTitles = parsed.recommendedTitles
          .map((t: any) => (typeof t === 'string' ? t : t?.title))
          .filter((t: any) => typeof t === 'string' && t.trim().length > 0);
      }
      if (Array.isArray(parsed.followUpSuggestions)) {
        followUpSuggestions = parsed.followUpSuggestions
          .filter((s: any) => typeof s === 'string' && s.trim().length > 0)
          .slice(0, 4);
      }
      isComparison = Boolean(parsed.isComparison);
    } catch {
      // Ignore malformed trailing meta JSON safely
    }
  }

  // Fallback strip if unclosed <meta_json> appeared
  cleanMarkdown = cleanMarkdown.replace(/<\/?meta_json>/gi, '').trim();

  return { cleanMarkdown, recommendedTitles, followUpSuggestions, isComparison };
}

function buildFollowUpDefaults(lang: string, entities: ReturnType<typeof extractCandidateEntities>): string[] {
  if (lang === 'roman_urdu') {
    return [
      'Isi tarah ke aur hidden gem anime batao',
      'Inmein se sabse pehle kaunsa dekhna chahiye?',
      'Koi short 12-episode wala option suggest karo',
    ];
  }
  if (lang === 'ur') {
    return [
      'اسی طرح کے مزید اینیمی تجویز کریں',
      'ان میں سے سب سے پہلے کون سا دیکھنا بہتر ہے؟',
      'کوئی مختصر 12 اقساط والا اینیمی بتائیں',
    ];
  }
  if (lang === 'hi') {
    return [
      'इसी तरह के और एनीमे बताएं',
      'इनमें से सबसे पहले कौन सा देखना चाहिए?',
      'कोई 12-एपिसोड वाला छोटा एनीमे सुझाएं',
    ];
  }
  if (entities.isComparison) {
    return [
      'Break down their canon feats vs fan scaling',
      'Recommend anime with similar high-stakes battles',
    ];
  }
  return [
    'More like this without repeating previous titles',
    'Which of these has the highest fan rating?',
    'Only short series under 24 episodes',
  ];
}

export async function runLiveAnimeIntelligence(input: AssistantRequestInput): Promise<AssistantResponsePayload> {
  const cleanPrompt = input.prompt.trim();
  const targetLang = detectLanguagePreference(cleanPrompt, input.selectedLanguage || 'auto');
  const nowIso = new Date().toISOString();
  const todayReadable = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const logs: string[] = [];

  const entities = extractCandidateEntities(cleanPrompt, input.conversationContext);
  logs.push(`[Intelligence] Lang=${targetLang}, anime=${entities.animeEntities.join(',')}, chars=${entities.characterEntities.join(',')}`);

  // 1. Gather real live DB context concurrently (AniList + Jikan)
  const dbAnimeResults: VerifiedAnimeItem[] = [];
  const dbChars: CharacterLookupResult[] = [];
  const collectedSources: SourceLink[] = [];
  const seenAnimeTitles = new Set<string>();
  const seenSourceUrls = new Set<string>();

  const addAnime = (item: VerifiedAnimeItem | null) => {
    if (!item || !item.title) return;
    const key = item.title.toLowerCase();
    if (seenAnimeTitles.has(key)) return;
    seenAnimeTitles.add(key);
    dbAnimeResults.push(item);
    registerOrUpdateSeoAnime(item, 'ai-live-retrieval');
    if (Array.isArray(item.sourceLinks)) {
      for (const s of item.sourceLinks) {
        if (s?.url && !seenSourceUrls.has(s.url)) {
          seenSourceUrls.add(s.url);
          collectedSources.push(s);
        }
      }
    }
  };

  const retrievalPromises: Promise<void>[] = [];

  for (const animeName of entities.animeEntities) {
    const localHit = findSeoAnimeByQueryOrSlug(animeName);
    if (localHit && !entities.isFollowUpMoreLikeThis) {
      addAnime(localHit);
    }
    if (!localHit || !localHit.characters?.length || !localHit.relations?.length) {
      retrievalPromises.push(
        fetchVerifiedLiveAnime(animeName).then((item) => {
          if (item) addAnime(item);
        })
      );
    }
  }

  for (const charName of entities.characterEntities) {
    retrievalPromises.push(
      searchAniListCharacter(charName).then(async (ch) => {
        if (ch) {
          dbChars.push(ch);
          if (ch.siteUrl && !seenSourceUrls.has(ch.siteUrl)) {
            seenSourceUrls.add(ch.siteUrl);
            collectedSources.push({ title: `AniList Character: ${ch.name}`, url: ch.siteUrl });
          }
          if (ch.mediaTitles[0]?.title) {
            const localSeries = findSeoAnimeByQueryOrSlug(ch.mediaTitles[0].title);
            if (localSeries) addAnime(localSeries);
            else {
              const media = await fetchAniListRichMediaByTitle(ch.mediaTitles[0].title);
              if (media) addAnime(media);
            }
          }
        }
      })
    );
  }

  // If follow-up asks "More like this", resolve genres of previous turn anime and fetch fresh non-repeating candidates
  if (entities.isFollowUpMoreLikeThis && entities.previouslyMentionedTitles.length > 0) {
    const seedTitle = entities.previouslyMentionedTitles[0];
    const seedItem = findSeoAnimeByQueryOrSlug(seedTitle);
    const seedGenres = seedItem?.genres?.slice(0, 2) || ['Action', 'Fantasy'];
    searchSeoRegistryByCriteria({
      genres: seedGenres,
      excludeTitles: entities.previouslyMentionedTitles,
      limit: 6,
    }).forEach(addAnime);

    retrievalPromises.push(
      searchAniListCriteria({
        genres: seedGenres,
        sort: 'SCORE_DESC',
        perPage: 10,
      }).then((list) => {
        list
          .filter((a) => !entities.previouslyMentionedTitles.some((p) => p.toLowerCase() === a.title.toLowerCase()))
          .forEach(addAnime);
      })
    );
  }

  if (entities.wantsUpcoming) {
    retrievalPromises.push(
      searchAniListCriteria({
        status: 'NOT_YET_RELEASED',
        sort: 'POPULARITY_DESC',
        genres: entities.genres,
        perPage: 8,
      }).then((list) => list.forEach(addAnime))
    );
    retrievalPromises.push(fetchJikanSeasonalAnime('upcoming', 6).then((list) => list.forEach(addAnime)));
  } else if (entities.wantsAiring) {
    retrievalPromises.push(
      searchAniListCriteria({
        status: 'RELEASING',
        sort: 'TRENDING_DESC',
        genres: entities.genres,
        perPage: 8,
      }).then((list) => list.forEach(addAnime))
    );
    retrievalPromises.push(fetchJikanSeasonalAnime('now', 6).then((list) => list.forEach(addAnime)));
  } else if (
    entities.genres.length > 0 ||
    entities.startYear ||
    entities.maxEpisodes ||
    entities.minEpisodes ||
    entities.formatFilter ||
    entities.wantsUnderrated
  ) {
    searchSeoRegistryByCriteria({
      genres: entities.genres,
      startYear: entities.startYear,
      endYear: entities.endYear,
      maxEpisodes: entities.maxEpisodes,
      limit: 6,
    }).forEach(addAnime);

    retrievalPromises.push(
      searchAniListCriteria({
        genres: entities.genres.length > 0 ? entities.genres : undefined,
        startYear: entities.startYear,
        endYear: entities.endYear,
        maxEpisodes: entities.maxEpisodes,
        minEpisodes: entities.minEpisodes,
        status: entities.statusFilter,
        format: entities.formatFilter,
        sort: entities.wantsUnderrated ? 'SCORE_DESC' : 'POPULARITY_DESC',
        perPage: 10,
      }).then((list) => {
        const filtered = entities.wantsUnderrated
          ? list.filter((a) => (a.popularity || 0) < 250000)
          : list;
        (filtered.length > 0 ? filtered : list).forEach(addAnime);
      })
    );
  }

  await Promise.allSettled(retrievalPromises);

  // Filter out previously recommended titles when user asks for "More like this"
  const prevLower = new Set(entities.previouslyMentionedTitles.map((t) => t.toLowerCase()));
  const freshAfterFilter = entities.isFollowUpMoreLikeThis
    ? dbAnimeResults.filter((a) => !prevLower.has(a.title.toLowerCase()))
    : dbAnimeResults;
  const filteredPreFetched = freshAfterFilter.length > 0 ? freshAfterFilter : dbAnimeResults;

  // Build grounded live context string for Gemini
  const liveAnimeSummary = filteredPreFetched
    .slice(0, 8)
    .map((a, idx) => {
      const charsStr = a.characters?.slice(0, 5).map((c) => `${c.name} (${c.role})`).join(', ') || 'N/A';
      const relStr = a.relations?.slice(0, 4).map((r) => `${r.relationType}: ${r.title} (${r.format || 'ANIME'})`).join(' | ') || 'N/A';
      return `[Verified Record ${idx + 1}]
Title: ${a.title} (${a.englishTitle || a.title} / ${a.japaneseTitle || ''})
Format: ${a.format || 'TV'} | Status: ${a.status} | Year: ${a.year || 'TBA'} | Season: ${a.season || 'N/A'}
Episodes: ${a.episodes || 'TBA'} | Score: ${a.rating ? `${a.rating}/10` : 'Unrated'}
Genres: ${a.genres?.join(', ') || 'N/A'} | Studios: ${a.studios?.join(', ') || 'N/A'}
Main Characters: ${charsStr}
Related Entries / Sequels / Manga: ${relStr}
Official Links: ${a.sourceLinks?.map((l) => l.url).join(', ') || a.siteUrl || 'N/A'}
Synopsis: ${(a.synopsis || '').slice(0, 420)}`;
    })
    .join('\n\n');

  const liveCharSummary = dbChars
    .map(
      (c) => `[Verified Character Record]
Name: ${c.name} (${c.nativeName || ''}) | Aliases: ${c.alternativeNames?.join(', ') || 'None'}
Series: ${c.mediaTitles.map((m) => `${m.title} (${m.format || ''} ${m.startYear || ''})`).join(', ')}
Profile: ${c.description.slice(0, 550)}
Source URL: ${c.siteUrl}`
    )
    .join('\n\n');

  const langDirective =
    targetLang === 'ur'
      ? 'Respond fluently in natural Urdu script (اردو).'
      : targetLang === 'roman_urdu'
      ? 'Respond naturally in conversational Roman Urdu / Hinglish matching the user style.'
      : targetLang === 'hi'
      ? 'Respond naturally in fluent Hindi (हिन्दी).'
      : targetLang === 'ja'
      ? 'Respond naturally in Japanese (日本語) with clear anime terminology.'
      : 'Respond in clear, engaging English (or match the exact language of the user prompt).';

  const systemInstruction = `You are the Anime Finder Intelligence Assistant powered by live AniList/Jikan metadata AND live Google Search grounding.
Today's date is ${todayReadable}.

CRITICAL ACCURACY & GROUNDING RULES:
1. NEVER invent anime titles, release dates, episode counts, ratings, airing statuses, soundtracks, or unverified 2026+ premiere dates.
2. When live verified database records are provided below, treat their episode counts, statuses, studios, staff, original creators, and release/end dates as authoritative ground truth.
3. For old classic anime (1970s–2000s like Dragon Ball, Cowboy Bebop, Yu Yu Hakusho, Inuyasha, Fullmetal Alchemist, Evangelion), prioritize historical broadcast context, original creator, studio, voice actors, seasons, and movies—not only modern remakes/spin-offs.
4. For current news, 2026+ releases, newly announced seasons, watch orders, plot/ending explanations, soundtracks, or obscure "forgot the anime name from its story" queries, actively use Google Search grounding to verify real facts.
5. Clearly warn before revealing plot/ending spoilers. Distinguish **Official Canon Facts** vs **AI Summaries** vs **Fan Theories & Subjective Scaling**.
6. If the user asks for wallpapers or real images, note honestly that only verified artwork/wallpapers attached below are sourced from official/tagged archives, and never claim low-res images are 4K.
7. AVOID REPEATING previously recommended titles when the user asks follow-ups like "More like this". Previously discussed/recommended titles: ${entities.previouslyMentionedTitles.length > 0 ? entities.previouslyMentionedTitles.join(', ') : 'None'}.
8. ${langDirective}

OUTPUT STRUCTURE:
- Write a helpful, well-formatted Markdown answer (clear headings/bullets when comparing or listing recommendations, concise direct answers for quick questions, natural conversational tone).
- Mention source/freshness naturally when answering time-sensitive questions (e.g. currently airing / 2026 releases).
- At the VERY END of your response, append a machine-readable metadata tag exactly like this (never omit this tag):
<meta_json>{"recommendedTitles":["Exact Official Title 1","Exact Official Title 2"],"isComparison":false,"followUpSuggestions":["Relevant follow-up question 1","Relevant follow-up question 2"]}</meta_json>
Only include real anime titles you specifically recommended, compared, identified, or answered about inside "recommendedTitles" (up to 6 titles, empty array [] for greetings or pure questions without specific titles).`;

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    logs.push('[Gemini] GEMINI_API_KEY not configured on server.');
    if (filteredPreFetched.length > 0 || dbChars.length > 0) {
      return await buildHonestDatabaseFallback(
        cleanPrompt,
        targetLang,
        filteredPreFetched,
        dbChars,
        collectedSources,
        entities,
        nowIso,
        logs,
        'Gemini API key is not configured in Settings > Secrets. Showing live verified AniList/Jikan database results.'
      );
    }
    return {
      answer: 'Gemini API key is not configured. Please add your `GEMINI_API_KEY` in **Settings > Secrets** to enable live AI anime intelligence.',
      animeResults: [],
      isComparison: entities.isComparison,
      parsedCriteria: {},
      isAlternativeMatch: false,
      verificationStatus: 'ERROR',
      sourceLinks: collectedSources,
      followUpSuggestions: [],
      lastUpdated: nowIso,
      modelUsed: 'none',
      error: 'GEMINI_API_KEY missing in Settings > Secrets',
      logs,
    };
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const groundingContextMessage = [
    liveAnimeSummary ? `=== LIVE ANILIST / JIKAN ANIME DATA ===\n${liveAnimeSummary}` : '',
    liveCharSummary ? `=== LIVE ANILIST CHARACTER DATA ===\n${liveCharSummary}` : '',
    `=== USER QUESTION ===\n${cleanPrompt}`,
  ]
    .filter(Boolean)
    .join('\n\n');

  const geminiContents = [
    ...(input.conversationContext || []).slice(-8).map((msg) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [
        {
          text:
            msg.content +
            (msg.animeTitles?.length ? `\n[Referenced anime: ${msg.animeTitles.join(', ')}]` : ''),
        },
      ],
    })),
    {
      role: 'user',
      parts: [{ text: groundingContextMessage }],
    },
  ];

  // Primary: gemini-4-hydrogen, Fallback: gemini-3.1-flash-lite (per gemini_api/SKILL.md)
  const candidateModels = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
  let rawGeminiText = '';
  let usedModel = '';
  let lastGeminiErr: any = null;

  for (const model of candidateModels) {
    try {
      logs.push(`[Gemini] Calling model=${model} with googleSearch grounding`);
      const response = await ai.models.generateContent({
        model,
        contents: geminiContents,
        config: {
          systemInstruction,
          tools: [{ googleSearch: {} }],
        },
      });

      if (response.text && response.text.trim()) {
        rawGeminiText = response.text.trim();
        usedModel = model;

        const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
        if (Array.isArray(groundingChunks)) {
          for (const chunk of groundingChunks) {
            const uri = chunk?.web?.uri;
            const title = chunk?.web?.title;
            if (uri && !seenSourceUrls.has(uri)) {
              seenSourceUrls.add(uri);
              collectedSources.push({ title: title || uri, url: uri });
            }
          }
        }
        break;
      }
    } catch (err: any) {
      lastGeminiErr = err;
      const status = err?.status || err?.code;
      logs.push(`[Gemini] Model ${model} error (${status || 'unknown'}): ${err?.message || String(err)}`);
      if (status === 403 || status === 400) {
        // Permission denied or invalid key won't succeed on secondary model with same key
        break;
      }
    }
  }

  // Honest error handling if Gemini call failed
  if (!rawGeminiText) {
    const errMessage = lastGeminiErr?.message || 'AI model unavailable';
    const isAuthOrBillingErr =
      lastGeminiErr?.status === 403 ||
      lastGeminiErr?.status === 400 ||
      /403|permission|billing|api_key|quota|429/i.test(errMessage);
    const actionableAdvice = isAuthOrBillingErr
      ? 'Please check or update your Gemini API key / billing status in the **Settings > Secrets** panel.'
      : `Upstream Gemini error: ${errMessage}`;

    if (filteredPreFetched.length > 0 || dbChars.length > 0) {
      return await buildHonestDatabaseFallback(
        cleanPrompt,
        targetLang,
        filteredPreFetched,
        dbChars,
        collectedSources,
        entities,
        nowIso,
        logs,
        actionableAdvice
      );
    }

    return {
      answer: `Unable to reach the Gemini AI service right now. ${actionableAdvice}`,
      animeResults: [],
      isComparison: entities.isComparison,
      parsedCriteria: {},
      isAlternativeMatch: false,
      verificationStatus: 'ERROR',
      sourceLinks: collectedSources,
      followUpSuggestions: [],
      lastUpdated: nowIso,
      modelUsed: 'error',
      error: actionableAdvice,
      logs,
    };
  }

  const parsedMeta = parseMetaBlock(rawGeminiText);
  const finalAnimeResults: VerifiedAnimeItem[] = [...filteredPreFetched];
  const resolvedTitlesSet = new Set(finalAnimeResults.map((a) => a.title.toLowerCase()));

  // Resolve any additional titles recommended by Gemini via live AniList / Jikan so poster cards & links are 100% real
  const extraTitles = parsedMeta.recommendedTitles.filter((t) => {
    const lower = t.toLowerCase();
    return !resolvedTitlesSet.has(lower) && !(entities.isFollowUpMoreLikeThis && prevLower.has(lower));
  });

  if (extraTitles.length > 0) {
    const settled = await Promise.allSettled(
      extraTitles.slice(0, 8).map((title) => fetchVerifiedLiveAnime(title))
    );
    for (const result of settled) {
      if (result.status === 'fulfilled' && result.value) {
        const item = result.value;
        const lower = item.title.toLowerCase();
        if (!resolvedTitlesSet.has(lower)) {
          resolvedTitlesSet.add(lower);
          finalAnimeResults.push(item);
          registerOrUpdateSeoAnime(item, 'ai-recommendation');
          if (Array.isArray(item.sourceLinks)) {
            for (const s of item.sourceLinks) {
              if (s?.url && !seenSourceUrls.has(s.url)) {
                seenSourceUrls.add(s.url);
                collectedSources.push(s);
              }
            }
          }
        }
      }
    }
  }

  // Ensure previously seen titles aren't pushed to the front on "More like this"
  let orderedResults = finalAnimeResults;
  if (entities.isFollowUpMoreLikeThis && parsedMeta.recommendedTitles.length > 0) {
    const recOrder = parsedMeta.recommendedTitles.map((t) => t.toLowerCase());
    const freshOnes = finalAnimeResults.filter((a) => !prevLower.has(a.title.toLowerCase()));
    if (freshOnes.length > 0) orderedResults = freshOnes;
    orderedResults.sort((a, b) => {
      const ia = recOrder.indexOf(a.title.toLowerCase());
      const ib = recOrder.indexOf(b.title.toLowerCase());
      return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
    });
  }

  const isComparison = entities.isComparison || parsedMeta.isComparison;
  const followUpSuggestions =
    parsedMeta.followUpSuggestions.length > 0
      ? parsedMeta.followUpSuggestions
      : buildFollowUpDefaults(targetLang, entities);

  const wallpaperResults = await fetchAttachedWallpapers(entities.wantsWallpapers, orderedResults);

  return {
    answer: parsedMeta.cleanMarkdown,
    animeResults: orderedResults.slice(0, 10),
    wallpaperResults,
    isComparison,
    comparisonAnime: isComparison && orderedResults.length >= 2 ? orderedResults.slice(0, 3) : undefined,
    parsedCriteria: {
      genres: entities.genres.length > 0 ? entities.genres : undefined,
      startYear: entities.startYear,
      endYear: entities.endYear,
      maxEpisodes: entities.maxEpisodes,
      minEpisodes: entities.minEpisodes,
    },
    isAlternativeMatch: false,
    verificationStatus: 'SUCCESS',
    sourceLinks: collectedSources.slice(0, 8),
    followUpSuggestions,
    lastUpdated: nowIso,
    modelUsed: usedModel,
    logs,
  };
}

async function fetchAttachedWallpapers(
  wantsWallpapers: boolean,
  results: VerifiedAnimeItem[]
): Promise<AnimeWallpaperItem[] | undefined> {
  if (!wantsWallpapers || results.length === 0) return undefined;
  try {
    const gallery = await getVerifiedAnimeGallery(results[0]);
    if (gallery.wallpapers.length > 0) {
      return gallery.wallpapers.slice(0, 6);
    }
  } catch {
    // Non-fatal wallpaper lookup
  }
  return undefined;
}

async function buildHonestDatabaseFallback(
  prompt: string,
  lang: string,
  animeResults: VerifiedAnimeItem[],
  charResults: CharacterLookupResult[],
  sourceLinks: SourceLink[],
  entities: ReturnType<typeof extractCandidateEntities>,
  nowIso: string,
  logs: string[],
  geminiNotice: string
): Promise<AssistantResponsePayload> {
  const sections: string[] = [];

  sections.push(
    `> **Live Database Mode:** ${geminiNotice} Showing verified facts retrieved directly from AniList & MyAnimeList:`
  );

  if (charResults.length > 0) {
    for (const c of charResults) {
      sections.push(
        `### ${c.name}${c.nativeName ? ` (${c.nativeName})` : ''}\n${c.description.slice(0, 400)}...\n- **Appearances:** ${c.mediaTitles
          .map((m) => `${m.title}${m.startYear ? ` (${m.startYear})` : ''}`)
          .join(', ')}\n- **Source:** [AniList Profile](${c.siteUrl})`
      );
    }
  }

  if (animeResults.length > 0) {
    sections.push(
      `### Verified Anime Matches for "${prompt}"\n` +
        animeResults
          .slice(0, 6)
          .map(
            (a) =>
              `- **${a.title}** (${a.year || 'TBA'} • ${a.status} • ${a.episodes || 'TBA'}${a.rating ? ` • ★ ${a.rating}/10` : ''}) — ${a.genres?.join(', ') || 'Anime'}`
          )
          .join('\n')
    );
  }

  const wallpaperResults = await fetchAttachedWallpapers(entities.wantsWallpapers, animeResults);
  if (wallpaperResults && wallpaperResults.length > 0) {
    sections.push(
      `### Verified Artwork & Wallpapers (${wallpaperResults.length})\nAttached ${wallpaperResults.length} identity-verified visuals below with official source attribution.`
    );
  }

  return {
    answer: sections.join('\n\n'),
    animeResults: animeResults.slice(0, 10),
    wallpaperResults,
    isComparison: entities.isComparison,
    comparisonAnime: entities.isComparison && animeResults.length >= 2 ? animeResults.slice(0, 3) : undefined,
    parsedCriteria: {
      genres: entities.genres.length > 0 ? entities.genres : undefined,
      startYear: entities.startYear,
      endYear: entities.endYear,
      maxEpisodes: entities.maxEpisodes,
    },
    isAlternativeMatch: false,
    verificationStatus: 'PARTIAL_RESULT',
    sourceLinks: sourceLinks.slice(0, 8),
    followUpSuggestions: buildFollowUpDefaults(lang, entities),
    lastUpdated: nowIso,
    modelUsed: 'live-database-only',
    error: geminiNotice,
    logs,
  };
}
