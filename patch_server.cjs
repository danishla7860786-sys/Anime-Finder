const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf-8');

// 1. Pass the conversation context
const generateContentMatch = /contents: cleanPrompt,\n\s+config: \{/;

const generateContentReplace = `contents: [
            ...(conversationContext || []).map((msg: any) => ({
              role: msg.role === 'assistant' ? 'model' : 'user',
              parts: [{ text: msg.content + (msg.animeTitles?.length ? '\\nPrevious anime context: ' + msg.animeTitles.join(', ') : '') }]
            })),
            { role: 'user', parts: [{ text: cleanPrompt }] }
          ],
          config: {`;

content = content.replace(generateContentMatch, generateContentReplace);

// 2. Fix the fallback to match the new aiData format
const fallbackMatch = /aiData = \{\n\s+answer: "Our AI analysis service is currently over quota, but we searched the anime databases directly for your query\.",\n\s+animeTitles: \[cleanPrompt\],\n\s+isComparison: false\n\s+\};/;

const fallbackReplace = `aiData = {
        answer: "Our AI analysis service is currently over quota, but we searched the anime databases directly for your query.",
        animeList: [{ title: cleanPrompt, reason: "Direct search fallback" }],
        isComparison: false
      };`;

content = content.replace(fallbackMatch, fallbackReplace);

// 3. Fix the mapping from aiData.animeList to titlesToFetch
const titlesMatch = /const titlesToFetch = Array\.isArray\(aiData\.animeTitles\) \? aiData\.animeTitles\.slice\(0, 30\) : \[\];/;

const titlesReplace = `const titlesToFetch = Array.isArray(aiData.animeList) 
      ? aiData.animeList.slice(0, 30) 
      : (Array.isArray(aiData.animeTitles) ? aiData.animeTitles.slice(0, 30).map((t: string) => ({ title: t, reason: '' })) : []);`;

content = content.replace(titlesMatch, titlesReplace);

// 4. Update the loop to use the object and apply the reason
const loopMatch = /for \(const title of titlesToFetch\) \{/g;
const loopReplace = `for (const item of titlesToFetch) {\n      const title = typeof item === 'string' ? item : item.title;\n      const aiReason = typeof item === 'object' ? item.reason : '';`;

content = content.replace(loopMatch, loopReplace);

// 5. Update the tvItem reason
const tvItemMatch = /if \(tvItem\) \{\n\s+tvItem\.platformAvailability = await verifyAllPlatforms\(tvItem\);\n\s+finalResults\.push\(tvItem\);\n\s+\}/g;
const tvItemReplace = `if (tvItem) {
          tvItem.platformAvailability = await verifyAllPlatforms(tvItem);
          if (aiReason) tvItem.reason = aiReason;
          finalResults.push(tvItem);
        }`;

content = content.replace(tvItemMatch, tvItemReplace);

fs.writeFileSync('server.ts', content);
