# Product Requirements Document (PRD)

**Project Title:** Smart Rate Limiter API
**Category:** Full Stack Cloud & DevOps
**Target Audience:** API Developers.

## 1. Executive Summary & Objective
Standard rate limiters (like Express-Rate-Limit) are static (e.g., 100 requests / min). The "Smart Rate Limiter API" is a Node.js Redis middleware that adapts dynamically. The AI analyzes historical traffic patterns (time of day, user tier, endpoint complexity) and automatically assigns a custom "Token Bucket" capacity for each specific user, granting more bandwidth during off-peak hours.

## 2. Core Features & Capabilities
- **Redis Token Bucket:** A highly concurrent Redis script (Lua) that implements the Token Bucket algorithm to prevent race conditions.
- **Dynamic Quota Engine:** A Node.js background worker that uses the LLM to analyze the last 24 hours of Redis traffic data and generate a JSON mapping of updated quotas for specific API keys.
- **Express Middleware:** The integration layer that intercepts the HTTP request, checks Redis, and returns `429 Too Many Requests` if the dynamic quota is exceeded.

## 3. Technical Specifications & Architecture
- **Language:** Node.js (JavaScript).
- **Paradigm:** API Security / Middleware.
- **Dependencies:** `ioredis`, `express`, `openai`.

### 3.1 Required Directory Structure
```text
Smart_Rate_Limiter_API/
├── Smart_Rate_Limiter_API_PRD.md
├── README.md
├── package.json
├── .gitignore
├── LICENSE
├── src/
│   ├── index.js
│   ├── middleware.js
│   ├── redis_lua_scripts.js
│   └── dynamic_quota_ai.js
└── tests/
    └── rate_limit.test.js
```

## 4. Organic Git & Anti-Bot Strategy
- **README Style:** "Backend Infrastructure Toolkit" style.
- **Commit Strategy (Backdating Script):**
  - **Commit 1:** Message: `Setup Smart Rate Limiter API middleware`.
  - **Commit 2:** Message: `Implement Redis Lua scripts for atomic token bucket operations`.
  - **Commit 3:** Message: `Integrate AI dynamic quota background worker`.

## 5. Security & Edge Cases
- **Redis Latency:** Rate limiting runs on *every single* API request. If the Node.js to Redis network call takes 50ms, it doubles the latency of the entire API. The middleware MUST use Redis Pipeline/MGET or maintain a persistent connection pool to ensure the rate limit check executes in <2ms.
