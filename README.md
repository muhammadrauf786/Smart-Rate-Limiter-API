# Smart Rate Limiter API

A Backend Infrastructure Toolkit providing an Express middleware for AI-driven dynamic rate limiting. Using a highly concurrent Redis Lua script for the Token Bucket algorithm, this system dynamically adjusts an API key's quota based on time-of-day, historical usage patterns, and server load, providing a "Smart" alternative to static rate limits.

## Features
- **Redis Token Bucket:** Atomic Lua script execution ensures exact rate limits under high concurrency with <2ms latency.
- **AI Quota Engine:** Analyzes aggregate traffic patterns in the background to boost quotas during off-peak hours or throttle heavy users.
- **Express Middleware:** Seamless drop-in replacement for standard rate limiters, injecting `X-RateLimit-*` headers into the response.

## Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Set Environment Variables:
   ```
   REDIS_URL=redis://localhost:6379
   OPENAI_API_KEY=your_key
   ```
3. Run the API and background worker:
   ```bash
   npm start
   ```

*(Note: Without a local Redis instance, the app falls back to an in-memory mock for demonstration purposes).*

**Author:** Muhammad Rauf
