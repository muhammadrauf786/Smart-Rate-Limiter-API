const Redis = require('ioredis');
const { defineTokenBucketScript } = require('./redis_lua_scripts');
const { getQuotaForUser } = require('./dynamic_quota_ai');

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
    maxRetriesPerRequest: 1
});

// Load the Lua script into Redis for atomic operations
defineTokenBucketScript(redis);

let isRedisReady = false;
redis.on('ready', () => { isRedisReady = true; });
redis.on('error', () => { isRedisReady = false; console.warn("⚠️ Redis unavailable. Using Mock Rate Limiter."); });

async function smartRateLimiter(req, res, next) {
    const apiKey = req.headers['x-api-key'] || req.ip; // Identify user
    
    // Default fallback quota if AI hasn't set one yet
    const dynamicQuota = await getQuotaForUser(apiKey) || { capacity: 10, refillRate: 1 };

    if (!isRedisReady) {
        // Mock fallback for testing without Redis
        res.setHeader('X-RateLimit-Limit', dynamicQuota.capacity);
        return next();
    }

    try {
        const now = Date.now();
        // Execute the atomic Lua script
        const result = await redis.consumeToken(
            1, // number of keys
            \`rate:\${apiKey}\`, // key
            dynamicQuota.capacity, 
            dynamicQuota.refillRate, 
            now
        );

        // Result format: [allowed (1/0), currentTokens]
        const allowed = result[0] === 1;
        const currentTokens = result[1];

        res.setHeader('X-RateLimit-Limit', dynamicQuota.capacity);
        res.setHeader('X-RateLimit-Remaining', Math.max(0, currentTokens));

        if (!allowed) {
            return res.status(429).json({ error: "Too Many Requests. Token bucket empty." });
        }

        next();
    } catch (error) {
        console.error("Rate Limiter Error:", error.message);
        next(); // Fail open so API doesn't go down if Redis crashes
    }
}

module.exports = { smartRateLimiter };
