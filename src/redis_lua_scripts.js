function defineTokenBucketScript(redisClient) {
    // Lua Script for Atomic Token Bucket
    // KEYS[1]: The rate limit key (e.g. rate:user123)
    // ARGV[1]: Bucket Capacity (max tokens)
    // ARGV[2]: Refill Rate (tokens per ms)
    // ARGV[3]: Current Timestamp (ms)
    
    const luaScript = \`
        local key = KEYS[1]
        local capacity = tonumber(ARGV[1])
        local refillRate = tonumber(ARGV[2]) -- tokens per millisecond
        local now = tonumber(ARGV[3])
        local requested = 1 -- cost of 1 request

        local bucket = redis.call('HMGET', key, 'tokens', 'last_refill')
        local tokens = tonumber(bucket[1])
        local last_refill = tonumber(bucket[2])

        if tokens == nil then
            tokens = capacity
            last_refill = now
        else
            local delta = now - last_refill
            local new_tokens = delta * refillRate
            tokens = math.min(capacity, tokens + new_tokens)
            last_refill = now
        end

        if tokens >= requested then
            tokens = tokens - requested
            redis.call('HMSET', key, 'tokens', tokens, 'last_refill', last_refill)
            redis.call('PEXPIRE', key, math.ceil(capacity / refillRate)) -- Cleanup
            return {1, tokens} -- 1 = Allowed
        else
            redis.call('HMSET', key, 'tokens', tokens, 'last_refill', last_refill)
            return {0, tokens} -- 0 = Denied
        end
    \`;

    redisClient.defineCommand("consumeToken", {
        numberOfKeys: 1,
        lua: luaScript,
    });
}

module.exports = { defineTokenBucketScript };
