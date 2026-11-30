import 'dotenv/config';
import { env } from '../src/config/env.js';

async function testGemini() {
  const apiKey = env.geminiApiKey;

  if (!apiKey || apiKey === 'replace-with-server-only-key') {
    console.log('\n❌ GEMINI_API_KEY is not configured in server/.env');
    console.log('----------------------------------------------------');
    console.log('To set it up:');
    console.log('1. Open server/.env');
    console.log('2. Set: GEMINI_API_KEY=your_gemini_api_key_here');
    console.log('3. (Optional) Set: GEMINI_MODELS=gemini-2.5-flash,gemini-2.0-flash,gemini-1.5-flash');
    console.log('4. Run: npm run test:gemini --workspace=@doccheck/server\n');
    process.exit(1);
  }

  console.log('\n🔍 Testing Gemini API Key...');
  console.log(`Key prefix: ${apiKey.slice(0, 6)}...${apiKey.slice(-4)}`);
  console.log(`Configured models: ${env.geminiModels.join(', ')}\n`);

  let succeeded = false;

  for (const model of env.geminiModels) {
    process.stdout.write(`Testing model "${model}"... `);
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [{ text: 'Respond with ONLY valid JSON: {"status": "ok", "message": "Gemini API working"}' }],
              },
            ],
            generationConfig: {
              responseMimeType: 'application/json',
              temperature: 0,
            },
          }),
        },
      );

      if (response.ok) {
        const data = await response.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        console.log(`✅ Success! Response: ${text?.trim()}`);
        succeeded = true;
        break;
      } else {
        const error = await response.text();
        console.log(`❌ HTTP ${response.status}: ${error.slice(0, 120)}`);
      }
    } catch (err) {
      console.log(`❌ Network Error: ${err.message}`);
    }
  }

  if (succeeded) {
    console.log('\n🎉 Gemini API is properly configured and ready for document verification!\n');
  } else {
    console.log('\n⚠️ Could not connect to Gemini API with any configured model. Check your API key or network.\n');
    process.exit(1);
  }
}

testGemini();
