const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf-8');

content = content.replace(
  /console\.warn\(`Model \$\{model\} failed in \/api\/recommend:`, err\?\.message \|\| err\);/g,
  'console.log(`[AI Status] Model ${model} unavailable:`, err?.status || "429");'
);

content = content.replace(
  /console\.warn\("Failed to parse JSON or models failed\. Falling back to direct search\.", e\);/g,
  'console.log("[AI Fallback] Falling back to direct search due to AI unavailability.");'
);

fs.writeFileSync('server.ts', content);
