const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf-8');
content = content.replace(
  /console\.log\(`\[AI Status\] Model \$\{model\} unavailable:`, err\?\.status \|\| "429"\);/,
  `console.log(\`[AI Status] Model \${model} unavailable:\`, err?.status || "429", err?.message);`
);
fs.writeFileSync('server.ts', content);
