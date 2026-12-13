const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf-8');

const oldErr = `    } catch (e: any) {
      console.warn("Failed to parse JSON or models failed", e);
      return res.status(429).json({ error: "AI service is currently busy or over quota. Please try again later." });
    }`;

const newErr = `    } catch (e: any) {
      console.warn("Failed to parse JSON or models failed. Falling back to direct search.", e);
      // Fallback: Use the raw prompt as the title if AI is over quota
      aiData = {
        answer: "Our AI analysis service is currently over quota, but we searched the anime databases directly for your query.",
        animeTitles: [cleanPrompt],
        isComparison: false
      };
    }`;

content = content.replace(oldErr, newErr);
fs.writeFileSync('server.ts', content);
