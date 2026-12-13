import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import type {
  AnimeEncyclopediaData,
  SourceLink,
  VerifiedAnimeItem,
} from '../../types';
import {
  fetchMultiSourceAnimeComparison,
  slugifyTitle,
} from './animeKnowledgeEngine';

const ENCYCLOPEDIA_CACHE_DIR = path.join(process.cwd(), '.cache', 'encyclopedia');
const ENCYCLOPEDIA_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours

const memoryEncyclopediaCache = new Map<string, { data: AnimeEncyclopediaData; expiresAt: number }>();

function ensureDir() {
  try {
    if (!fs.existsSync(ENCYCLOPEDIA_CACHE_DIR)) {
      fs.mkdirSync(ENCYCLOPEDIA_CACHE_DIR, { recursive: true });
    }
  } catch {
    // Ignore read-only environments
  }
}

function getCachedEncyclopedia(slug: string): AnimeEncyclopediaData | null {
  const mem = memoryEncyclopediaCache.get(slug);
  if (mem && mem.expiresAt > Date.now()) return mem.data;
  try {
    const file = path.join(ENCYCLOPEDIA_CACHE_DIR, `${slug}.json`);
    if (fs.existsSync(file)) {
      const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (parsed?.data && parsed.expiresAt > Date.now()) {
        memoryEncyclopediaCache.set(slug, parsed);
        return parsed.data as AnimeEncyclopediaData;
      }
    }
  } catch {
    // Ignore corrupt cache
  }
  return null;
}

function persistEncyclopedia(slug: string, data: AnimeEncyclopediaData) {
  const payload = { data, expiresAt: Date.now() + ENCYCLOPEDIA_TTL_MS };
  memoryEncyclopediaCache.set(slug, payload);
  try {
    ensureDir();
    fs.writeFileSync(path.join(ENCYCLOPEDIA_CACHE_DIR, `${slug}.json`), JSON.stringify(payload), 'utf8');
  } catch {
    // Ignore disk write issues
  }
}

function buildBaselineEncyclopedia(
  anime: VerifiedAnimeItem,
  slug: string,
  multiSource: Awaited<ReturnType<typeof fetchMultiSourceAnimeComparison>>
): AnimeEncyclopediaData {
  const nowIso = new Date().toISOString();
  const sources: SourceLink[] = [...(anime.sourceLinks || [])];
  if (multiSource.wikipediaUrl && !sources.some((s) => s.url === multiSource.wikipediaUrl)) {
    sources.push({ title: 'Wikipedia Historical Article', url: multiSource.wikipediaUrl });
  }
  if (multiSource.kitsuUrl && !sources.some((s) => s.url === multiSource.kitsuUrl)) {
    sources.push({ title: 'Kitsu Anime Database', url: multiSource.kitsuUrl });
  }

  const creator = anime.staff?.find((s) => s.category === 'Original Creator')?.name;
  const director = anime.staff?.find((s) => s.category === 'Director')?.name;
  const music = anime.staff?.find((s) => s.category === 'Music')?.name;

  const watchSteps = [
    {
      step: 1,
      title: anime.title,
      type: anime.format || 'TV',
      releaseYear: anime.year,
      episodes: String(anime.episodes || 'Main Series'),
      note: 'Start with the core original broadcast series.',
      slug,
    },
    ...(anime.relations || [])
      .filter((r) => r.format !== 'MANGA' && r.format !== 'NOVEL')
      .slice(0, 8)
      .map((r, idx) => ({
        step: idx + 2,
        title: r.title,
        type: `${r.relationType} (${r.format || 'ANIME'})`,
        releaseYear: r.year,
        note: `Official ${r.relationType.toLowerCase()} connected to ${anime.title}.`,
        slug: r.slug,
      })),
  ];

  const seasonsAndArcs =
    anime.seasonsList && anime.seasonsList.length > 0
      ? anime.seasonsList.map((s) => ({
          title: s.title,
          seasonOrArc: `Entry ${s.seasonNumber}`,
          releaseYear: s.releaseYear,
          episodes: String(s.episodes || 'See entry'),
          summary: s.synopsis || `Official franchise entry related to ${anime.title}.`,
        }))
      : [
          {
            title: anime.title,
            seasonOrArc: 'Main Broadcast',
            releaseYear: anime.year,
            episodes: String(anime.episodes || 'TBA'),
            summary: anime.synopsis || `Broadcast run for ${anime.title}.`,
          },
        ];

  const characterGuides = (anime.characters || []).slice(0, 10).map((c) => ({
    name: c.name,
    role: c.role,
    abilitiesAndPowers: c.description
      ? c.description.slice(0, 260)
      : `Listed as a ${c.role} character in official AniList credits.`,
    backstorySummary: c.description || 'Official character dossier verified via AniList.',
    voiceActors: c.voiceActors?.map((va) => `${va.name} (${va.language})`).join(', ') || undefined,
    officialFactsVsTheories: 'Verified character role and voice credits from AniList.',
  }));

  const isClassic = typeof anime.year === 'number' && anime.year < 2010;
  const historicalContext =
    multiSource.historicalSummary ||
    `${anime.title} premiered in ${anime.releaseDate || anime.year || 'its broadcast era'}${
      anime.studios?.length ? ` produced by ${anime.studios.join(', ')}` : ''
    }${creator ? ` based on the work by ${creator}` : ''}${
      director ? ` and directed by ${director}` : ''
    }. ${isClassic ? 'Recognized as an influential title of its broadcast generation.' : ''}`;

  return {
    slug,
    title: anime.title,
    shortSummary:
      (anime.synopsis || '').split(/(?<=[.!?])\s+/).slice(0, 2).join(' ') ||
      `${anime.title} (${anime.year || 'TBA'}) is a ${anime.genres?.slice(0, 3).join(', ') || 'notable'} anime series.`,
    backgroundInfo: `${anime.title} (${anime.japaneseTitle || anime.englishTitle || anime.title})${
      anime.sourceMaterial ? ` is adapted from ${anime.sourceMaterial}.` : '.'
    } ${anime.producers?.length ? `Production committee / companies include ${anime.producers.join(', ')}.` : ''}`,
    historicalContext,
    spoilerFreeOverview:
      anime.synopsis || 'Official synopsis is sourced from verified anime registries without revealing major plot twists.',
    detailedPlot:
      anime.synopsis ||
      'Full episode-by-episode plot synthesis requires live AI encyclopedia generation. Verified synopsis is displayed above.',
    endingExplanation:
      anime.status === 'Finished'
        ? `Check official finale episodes${anime.endDate ? ` (concluded ${anime.endDate})` : ''} and canon manga continuation where applicable.`
        : `${anime.title} is currently ${anime.status}; no final ending exists yet.`,
    chronologicalTimeline: `${anime.releaseDate || anime.year || 'Original premiere'} -> ${
      anime.endDate || (anime.status === 'Finished' ? 'Completed run' : 'Ongoing')
    }`,
    watchOrderSteps: watchSteps,
    seasonsAndArcs,
    characterGuides,
    soundtracksAndThemes: {
      openings: [],
      endings: [],
      composerNote: music ? `Music composed by ${music} (verified staff credit).` : 'Check official OST credits.',
    },
    awardsAndAchievements: (anime.rankings || []).map(
      (r) => `#${r.rank} ${r.context}${r.allTime ? ' (All-Time)' : r.year ? ` (${r.year})` : ''}`
    ),
    interestingFacts: [
      ...(anime.sourceMaterial ? [`Source material: ${anime.sourceMaterial}`] : []),
      ...(anime.synonyms?.length ? [`Also known as: ${anime.synonyms.slice(0, 3).join(', ')}`] : []),
      ...(creator ? [`Original creator: ${creator}`] : []),
    ],
    faqs: [
      {
        q: `When did ${anime.title} originally release?`,
        a: `${anime.title} began broadcasting on ${anime.releaseDate || anime.year || 'its official premiere date'}${
          anime.endDate ? ` and concluded on ${anime.endDate}` : ''
        }.`,
      },
      {
        q: `Who animated and created ${anime.title}?`,
        a: `Animated by ${anime.studios?.join(', ') || 'its production studio'}${
          creator ? `, based on the original work by ${creator}` : ''
        }.`,
      },
    ],
    sourceDiscrepancies: multiSource.sourceDiscrepancies,
    officialVsAiNote:
      'Release dates, episodes, studios, staff, and rankings come directly from verified AniList/Kitsu/Wikipedia records.',
    sourceLinks: sources,
    generatedAt: nowIso,
    aiSynthesized: false,
  };
}

export async function getAnimeEncyclopedia(
  anime: VerifiedAnimeItem,
  forceRefresh = false
): Promise<AnimeEncyclopediaData> {
  const slug = slugifyTitle(anime.canonicalSlug || anime.title);
  if (!forceRefresh && slug) {
    const cached = getCachedEncyclopedia(slug);
    if (cached) return cached;
  }

  const multiSource = await fetchMultiSourceAnimeComparison(anime);
  const baseline = buildBaselineEncyclopedia(anime, slug, multiSource);

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    if (slug) persistEncyclopedia(slug, baseline);
    return baseline;
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const verifiedFactsBlock = [
      `Title: ${anime.title} | English: ${anime.englishTitle || ''} | Japanese: ${anime.japaneseTitle || ''}`,
      `Year: ${anime.year || 'Unknown'} | Release: ${anime.releaseDate || 'Unknown'} | End: ${anime.endDate || 'Ongoing/Unknown'}`,
      `Status: ${anime.status} | Format: ${anime.format || 'TV'} | Episodes: ${anime.episodes || 'Unknown'}`,
      `Studios: ${anime.studios?.join(', ') || 'Unknown'} | Producers: ${anime.producers?.join(', ') || 'Unknown'}`,
      `Staff: ${anime.staff?.map((s) => `${s.name} (${s.role})`).join('; ') || 'Unknown'}`,
      `Characters: ${anime.characters?.slice(0, 8).map((c) => `${c.name} [${c.role}]`).join('; ') || 'Unknown'}`,
      `Relations: ${anime.relations?.slice(0, 8).map((r) => `${r.relationType}: ${r.title} (${r.year || ''})`).join('; ') || 'None'}`,
      multiSource.historicalSummary ? `Wikipedia Extract: ${multiSource.historicalSummary}` : '',
      `Official Synopsis: ${(anime.synopsis || '').slice(0, 700)}`,
    ]
      .filter(Boolean)
      .join('\n');

    const prompt = `Build a comprehensive, historically accurate anime encyclopedia JSON record for "${anime.title}".
Use the verified database facts below PLUS Google Search grounding to verify historical broadcast trivia, story arcs, watch order, opening/ending theme songs (real artists & titles only!), awards, and ending details.
NEVER contradict the verified database dates/episode counts below, and NEVER invent unconfirmed theme songs or awards. If the anime is still airing or upcoming, state honestly in endingExplanation that the series has not concluded yet. Separate confirmed canon facts from any fan interpretations.

VERIFIED DATABASE FACTS:
${verifiedFactsBlock}

Return ONLY valid JSON matching this exact structure (no markdown fences):
{
  "shortSummary": "2-3 crisp sentences",
  "backgroundInfo": "Production origin, studio & manga/novel background",
  "historicalContext": "Era context, original broadcast impact, why it mattered in its decade",
  "spoilerFreeOverview": "Compelling spoiler-free plot premise",
  "detailedPlot": "Multi-paragraph detailed story progression covering major arcs (clearly marked as containing spoilers)",
  "endingExplanation": "Explanation of the anime ending and manga continuation status (with clear spoiler warning, or honest note if ongoing)",
  "chronologicalTimeline": "Chronological timeline summary from prequel/origin to finale/sequels",
  "watchOrderSteps": [{"step": 1, "title": "Exact Title", "type": "TV / Movie / OVA", "releaseYear": "YYYY", "episodes": "count", "note": "why watch here"}],
  "seasonsAndArcs": [{"title": "Arc or Season Name", "seasonOrArc": "Season 1 / Arc", "releaseYear": "YYYY", "episodes": "range", "summary": "concise summary"}],
  "characterGuides": [{"name": "Character Name", "role": "MAIN/SUPPORTING", "abilitiesAndPowers": "Official abilities summary", "backstorySummary": "Brief background", "officialFactsVsTheories": "Distinguish canon vs fan debates if applicable"}],
  "soundtracksAndThemes": {"openings": ["OP title - Artist"], "endings": ["ED title - Artist"], "composerNote": "Composer & musical style"},
  "awardsAndAchievements": ["Verified award or milestone"],
  "interestingFacts": ["Verified production or behind-the-scenes trivia"],
  "faqs": [{"q": "Specific question about this anime", "a": "Fact-checked answer"}]
}`;

    const candidateModels = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
    let parsedJson: any = null;
    const groundedSources: SourceLink[] = [...baseline.sourceLinks];

    for (const model of candidateModels) {
      try {
        const resp = await ai.models.generateContent({
          model,
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          config: {
            tools: [{ googleSearch: {} }],
          },
        });
        const raw = (resp.text || '').trim();
        const jsonMatch = raw.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          parsedJson = JSON.parse(jsonMatch[0]);
          const chunks = resp.candidates?.[0]?.groundingMetadata?.groundingChunks;
          if (Array.isArray(chunks)) {
            for (const ch of chunks) {
              const uri = ch?.web?.uri;
              const title = ch?.web?.title;
              if (uri && !groundedSources.some((s) => s.url === uri)) {
                groundedSources.push({ title: title || uri, url: uri });
              }
            }
          }
          break;
        }
      } catch (err: any) {
        const status = err?.status || err?.code;
        if (status === 403 || status === 400) break;
      }
    }

    if (parsedJson && typeof parsedJson === 'object') {
      const enriched: AnimeEncyclopediaData = {
        ...baseline,
        shortSummary: typeof parsedJson.shortSummary === 'string' && parsedJson.shortSummary ? parsedJson.shortSummary : baseline.shortSummary,
        backgroundInfo: typeof parsedJson.backgroundInfo === 'string' && parsedJson.backgroundInfo ? parsedJson.backgroundInfo : baseline.backgroundInfo,
        historicalContext: typeof parsedJson.historicalContext === 'string' && parsedJson.historicalContext ? parsedJson.historicalContext : baseline.historicalContext,
        spoilerFreeOverview: typeof parsedJson.spoilerFreeOverview === 'string' && parsedJson.spoilerFreeOverview ? parsedJson.spoilerFreeOverview : baseline.spoilerFreeOverview,
        detailedPlot: typeof parsedJson.detailedPlot === 'string' && parsedJson.detailedPlot ? parsedJson.detailedPlot : baseline.detailedPlot,
        endingExplanation: typeof parsedJson.endingExplanation === 'string' && parsedJson.endingExplanation ? parsedJson.endingExplanation : baseline.endingExplanation,
        chronologicalTimeline: typeof parsedJson.chronologicalTimeline === 'string' && parsedJson.chronologicalTimeline ? parsedJson.chronologicalTimeline : baseline.chronologicalTimeline,
        watchOrderSteps: Array.isArray(parsedJson.watchOrderSteps) && parsedJson.watchOrderSteps.length > 0 ? parsedJson.watchOrderSteps : baseline.watchOrderSteps,
        seasonsAndArcs: Array.isArray(parsedJson.seasonsAndArcs) && parsedJson.seasonsAndArcs.length > 0 ? parsedJson.seasonsAndArcs : baseline.seasonsAndArcs,
        characterGuides: Array.isArray(parsedJson.characterGuides) && parsedJson.characterGuides.length > 0 ? parsedJson.characterGuides : baseline.characterGuides,
        soundtracksAndThemes:
          parsedJson.soundtracksAndThemes && typeof parsedJson.soundtracksAndThemes === 'object'
            ? {
                openings: Array.isArray(parsedJson.soundtracksAndThemes.openings) ? parsedJson.soundtracksAndThemes.openings : [],
                endings: Array.isArray(parsedJson.soundtracksAndThemes.endings) ? parsedJson.soundtracksAndThemes.endings : [],
                composerNote: parsedJson.soundtracksAndThemes.composerNote || baseline.soundtracksAndThemes.composerNote,
              }
            : baseline.soundtracksAndThemes,
        awardsAndAchievements:
          Array.isArray(parsedJson.awardsAndAchievements) && parsedJson.awardsAndAchievements.length > 0
            ? parsedJson.awardsAndAchievements
            : baseline.awardsAndAchievements,
        interestingFacts:
          Array.isArray(parsedJson.interestingFacts) && parsedJson.interestingFacts.length > 0
            ? parsedJson.interestingFacts
            : baseline.interestingFacts,
        faqs: Array.isArray(parsedJson.faqs) && parsedJson.faqs.length > 0 ? parsedJson.faqs : baseline.faqs,
        officialVsAiNote:
          'Core credits, release dates, and scores are verified directly from AniList/Kitsu/Wikipedia. Narrative arc summaries and theme song trivia are synthesized via grounded search.',
        sourceLinks: groundedSources.slice(0, 10),
        aiSynthesized: true,
        generatedAt: new Date().toISOString(),
      };
      if (slug) persistEncyclopedia(slug, enriched);
      return enriched;
    }
  } catch (err) {
    console.warn(`[EncyclopediaService] Fallback to structured DB data for "${anime.title}":`, err instanceof Error ? err.message : err);
  }

  if (slug) persistEncyclopedia(slug, baseline);
  return baseline;
}
