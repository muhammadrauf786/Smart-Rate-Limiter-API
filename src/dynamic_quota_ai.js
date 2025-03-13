const OpenAI = require('openai');

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || 'mock',
});

// In-memory store for dynamic quotas updated by the AI
const currentQuotas = new Map();

// Helper for the middleware
async function getQuotaForUser(apiKey) {
    return currentQuotas.get(apiKey) || null;
}

async function analyzeTrafficAndSetQuotas() {
    // In a real app, you would query Redis or Elasticsearch for traffic logs.
    const mockTrafficData = {
        "user_tier_free": { requests_last_hour: 4500, errors: 0 },
        "user_tier_pro": { requests_last_hour: 12000, errors: 50 },
        "current_time": new Date().toISOString(),
        "server_load_cpu": "35%"
    };

    if (process.env.OPENAI_API_KEY === 'mock' || !process.env.OPENAI_API_KEY) {
        console.log("🧠 [Mock AI] Adjusting quotas for off-peak hours...");
        currentQuotas.set('tier_free', { capacity: 20, refillRate: 0.02 }); // 20 tokens, 1 every 50ms
        currentQuotas.set('tier_pro', { capacity: 100, refillRate: 0.1 });
        return;
    }

    const systemPrompt = \`You are an AI API Gateway Manager.
    Analyze the traffic patterns. Set Token Bucket parameters (capacity and refillRate (tokens per ms)).
    If it's off-peak (low server load), increase capacity.
    Output JSON ONLY:
    {
       "tier_free": { "capacity": 15, "refillRate": 0.01 },
       "tier_pro": { "capacity": 100, "refillRate": 0.1 }
    }\`;

    try {
        const response = await openai.chat.completions.create({
            model: 'gpt-3.5-turbo',
            response_format: { type: "json_object" },
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: JSON.stringify(mockTrafficData) }
            ],
            temperature: 0.2,
        });

        const newQuotas = JSON.parse(response.choices[0].message.content);
        for (const [key, quota] of Object.entries(newQuotas)) {
            currentQuotas.set(key, quota);
        }
        console.log("🧠 [AI Quota Worker] Quotas updated dynamically.");
    } catch (error) {
        console.error("AI Quota Worker Error:", error.message);
    }
}

function startQuotaWorker() {
    // Run immediately, then every 5 minutes
    analyzeTrafficAndSetQuotas();
    setInterval(analyzeTrafficAndSetQuotas, 5 * 60 * 1000);
}

module.exports = { startQuotaWorker, getQuotaForUser };
