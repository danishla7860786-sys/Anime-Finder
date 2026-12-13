const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf-8');

const match = /const conversationContext: ChatMessageContext\[\] = history\.map\(\(turn\) => \(\{\n\s+role: 'user',\n\s+content: turn\.query,\n\s+animeTitles: turn\.animeResults\.map\(\(a\) => a\.title\),\n\s+\}\)\);/;

const replace = `const conversationContext: ChatMessageContext[] = [];
      history.forEach(turn => {
        if (turn.id !== turnId) {
          conversationContext.push({
            role: 'user',
            content: turn.query
          });
          if (turn.answer) {
             conversationContext.push({
               role: 'assistant',
               content: turn.answer,
               animeTitles: turn.animeResults?.map(a => a.title)
             });
          }
        }
      });`;

content = content.replace(match, replace);
fs.writeFileSync('src/App.tsx', content);
