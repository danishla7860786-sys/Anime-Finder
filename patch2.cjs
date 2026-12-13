const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf-8');

const regex = /const finalResults: VerifiedAnimeItem\[\] = \[\];[\s\S]*?(?=const verificationStatus:)/;

const newLoop = `const finalResults: VerifiedAnimeItem[] = [];
    let hadVerificationError = false;
    for (const title of titlesToFetch) {
      try {
        const tvItem = await fetchAnimeDataWithFallback(title);
        if (tvItem) {
          tvItem.platformAvailability = await verifyAllPlatforms(tvItem);
          finalResults.push(tvItem);
        }
      } catch (e: any) {
        if (e.message === 'VERIFICATION_ERROR') {
          hadVerificationError = true;
          console.error(\`[Anime Finder] Verification failed for \${title} after all fallbacks.\`);
        }
      }
    }

    if (hadVerificationError && finalResults.length === 0) {
      return res.status(503).json({ error: "Our verification service encountered a temporary connection issue." });
    }
    
    `;

content = content.replace(regex, newLoop);
fs.writeFileSync('server.ts', content);
