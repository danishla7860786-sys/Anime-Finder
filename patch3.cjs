const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf-8');

// Replace fetchAnimeDataWithFallback to collect logs
const oldFunc = /async function fetchAnimeDataWithFallback\(title: string\): Promise<VerifiedAnimeItem \| null> \{[\s\S]*?return null;\n\}/;

const newFunc = `async function fetchAnimeDataWithFallback(title: string, logs: string[]): Promise<VerifiedAnimeItem | null> {
  let connectionFailed = false;

  const log = (msg: string) => {
    console.log(msg);
    logs.push(msg);
  };

  // 1. Try Jikan API (with 1 retry)
  for (let i = 0; i < 2; i++) {
    try {
      log(\`[Anime Finder] Search started for: \${title}\`);
      log(\`[Anime Finder] Anime API request (Jikan, attempt \${i+1})\`);
      const jikanRes = await fetch(\`https://api.jikan.moe/v4/anime?q=\${encodeURIComponent(title)}&limit=1\`);
      log(\`[Anime Finder] API response: \${jikanRes.status}\`);
      if (jikanRes.ok) {
        const jdata = await jikanRes.json();
        if (jdata.data && jdata.data.length > 0) {
          const item = jdata.data[0];
          const malTitle = item.title_english || item.title;
          return {
            id: \`jikan-\${item.mal_id}\`,
            mal_id: item.mal_id,
            title: malTitle,
            englishTitle: item.title_english || malTitle,
            japaneseTitle: item.title_japanese,
            poster: item.images?.jpg?.large_image_url || item.images?.jpg?.image_url || null,
            verificationStatus: 'SUCCESS',
            status: item.status?.includes('Currently') ? 'Airing' : item.status?.includes('Finished') ? 'Finished' : 'Upcoming',
            rating: item.score || 0,
            year: item.year || (item.aired?.from ? new Date(item.aired.from).getFullYear() : undefined),
            seasons: '1 TV Series',
            episodes: item.episodes ? \`\${item.episodes} Episodes\` : 'Ongoing',
            episodeBreakdown: {
              tvEpisodes: item.episodes ? \`\${item.episodes} TV Episodes\` : 'Ongoing',
              tvSeasons: '1 Season',
            },
            genres: Array.isArray(item.genres) ? item.genres.map((g: any) => g.name) : ['Anime'],
            hindiDub: 'Unknown',
            englishDub: 'Unknown',
            streaming: [],
            synopsis: item.synopsis || '',
            reason: \`Verified official entry from database (Score: \${item.score || 'N/A'}/10).\`,
            sourceLinks: [{ title: 'MyAnimeList Official Page', url: item.url || \`https://myanimelist.net/anime/\${item.mal_id}\` }]
          };
        } else {
          return null; // Successfully searched but not found
        }
      } else if (jikanRes.status === 429) {
        connectionFailed = true;
        await new Promise(resolve => setTimeout(resolve, 1000));
      } else {
        connectionFailed = true;
      }
    } catch (e) {
      connectionFailed = true;
      log(\`[Anime Finder] Jikan error for \${title}: \${e instanceof Error ? e.message : String(e)}\`);
    }
  }

  // 2. Try Anilist API (Fallback)
  try {
    log(\`[Anime Finder] Web verification started (Anilist fallback)\`);
    const query = \`
      query ($search: String) {
        Media (search: $search, type: ANIME) {
          id
          title { romaji english native }
          episodes
          status
          description
          coverImage { large }
          genres
          averageScore
          startDate { year }
        }
      }
    \`;
    const aniRes = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ query, variables: { search: title } })
    });
    log(\`[Anime Finder] API response: \${aniRes.status}\`);
    if (aniRes.ok) {
      const data = await aniRes.json();
      if (data.data && data.data.Media) {
        const item = data.data.Media;
        const mainTitle = item.title.english || item.title.romaji;
        log(\`[Anime Finder] Verification completed (Anilist)\`);
        return {
          id: \`anilist-\${item.id}\`,
          title: mainTitle,
          englishTitle: item.title.english,
          japaneseTitle: item.title.native,
          poster: item.coverImage?.large || null,
          verificationStatus: 'SUCCESS',
          status: item.status === 'RELEASING' ? 'Airing' : item.status === 'FINISHED' ? 'Finished' : 'Upcoming',
          rating: item.averageScore ? item.averageScore / 10 : 0,
          year: item.startDate?.year,
          seasons: '1 TV Series',
          episodes: item.episodes ? \`\${item.episodes} Episodes\` : 'Ongoing',
          episodeBreakdown: { tvEpisodes: item.episodes ? \`\${item.episodes} TV Episodes\` : 'Ongoing', tvSeasons: '1 Season' },
          genres: item.genres || [],
          hindiDub: 'Unknown',
          englishDub: 'Unknown',
          streaming: [],
          synopsis: item.description?.replace(/<[^>]*>?/gm, '') || '',
          reason: \`Verified official entry from AniList database.\`,
          sourceLinks: [{ title: 'AniList Official Page', url: \`https://anilist.co/anime/\${item.id}\` }]
        };
      } else {
        return null;
      }
    } else {
      connectionFailed = true;
    }
  } catch (e) {
    connectionFailed = true;
    log(\`[Anime Finder] Anilist error for \${title}: \${e instanceof Error ? e.message : String(e)}\`);
  }

  // 3. Try Kitsu API (Final fallback)
  try {
    log(\`[Anime Finder] Web verification started (Kitsu fallback)\`);
    const kitsuRes = await fetch(\`https://kitsu.io/api/edge/anime?filter[text]=\${encodeURIComponent(title)}&page[limit]=1\`);
    log(\`[Anime Finder] API response: \${kitsuRes.status}\`);
    if (kitsuRes.ok) {
      const kdata = await kitsuRes.json();
      if (kdata.data && kdata.data.length > 0) {
        const item = kdata.data[0].attributes;
        const mainTitle = item.canonicalTitle || item.titles.en || item.titles.en_jp;
        log(\`[Anime Finder] Verification completed (Kitsu)\`);
        return {
          id: \`kitsu-\${kdata.data[0].id}\`,
          title: mainTitle,
          englishTitle: item.titles.en,
          japaneseTitle: item.titles.ja_jp,
          poster: item.posterImage?.large || item.posterImage?.original || null,
          verificationStatus: 'SUCCESS',
          status: item.status === 'current' ? 'Airing' : item.status === 'finished' ? 'Finished' : 'Upcoming',
          rating: item.averageRating ? parseFloat(item.averageRating) / 10 : 0,
          year: item.startDate ? new Date(item.startDate).getFullYear() : undefined,
          seasons: '1 TV Series',
          episodes: item.episodeCount ? \`\${item.episodeCount} Episodes\` : 'Ongoing',
          episodeBreakdown: { tvEpisodes: item.episodeCount ? \`\${item.episodeCount} TV Episodes\` : 'Ongoing', tvSeasons: '1 Season' },
          genres: ['Anime'],
          hindiDub: 'Unknown',
          englishDub: 'Unknown',
          streaming: [],
          synopsis: item.synopsis || '',
          reason: \`Verified official entry from Kitsu database.\`,
          sourceLinks: [{ title: 'Kitsu Official Page', url: \`https://kitsu.io/anime/\${kdata.data[0].id}\` }]
        };
      } else {
        return null;
      }
    } else {
      connectionFailed = true;
    }
  } catch (e) {
    connectionFailed = true;
    log(\`[Anime Finder] Kitsu error for \${title}: \${e instanceof Error ? e.message : String(e)}\`);
  }

  if (connectionFailed) {
    throw new Error('VERIFICATION_ERROR');
  }

  return null;
}`;

content = content.replace(oldFunc, newFunc);

// Also pass logs array to the function
const loopRegex = /const finalResults: VerifiedAnimeItem\[\] = \[\];\s+let hadVerificationError = false;\s+for \(const title of titlesToFetch\) \{/;
const newLoop = `const finalResults: VerifiedAnimeItem[] = [];
    let hadVerificationError = false;
    const processLogs: string[] = [];
    for (const title of titlesToFetch) {`;

content = content.replace(loopRegex, newLoop);

const callRegex = /const tvItem = await fetchAnimeDataWithFallback\(title\);/;
const newCall = `const tvItem = await fetchAnimeDataWithFallback(title, processLogs);`;
content = content.replace(callRegex, newCall);

// Include logs in res.json
const jsonRegex = /verificationStatus,\s+\}\);/;
const newJson = `verificationStatus,\n      logs: processLogs,\n    });`;
content = content.replace(jsonRegex, newJson);

// Include logs in 503 response
const errRegex = /return res.status\(503\).json\(\{ error: "Our verification service encountered a temporary connection issue." \}\);/;
const newErr = `return res.status(503).json({ error: "Our verification service encountered a temporary connection issue.", logs: processLogs });`;
content = content.replace(errRegex, newErr);

fs.writeFileSync('server.ts', content);
