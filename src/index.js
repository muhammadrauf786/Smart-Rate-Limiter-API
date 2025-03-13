require('dotenv').config();
const express = require('express');
const { smartRateLimiter } = require('./middleware');
const { startQuotaWorker } = require('./dynamic_quota_ai');

const app = express();
const PORT = process.env.PORT || 3000;

// Apply Smart Rate Limiter globally or on specific routes
app.use(smartRateLimiter);

app.get('/api/data', (req, res) => {
    res.json({ message: "Success! You have enough tokens." });
});

app.listen(PORT, () => {
    console.log(\`🚀 Smart Rate Limiter API listening on port \${PORT}\`);
    
    // Start background AI worker to dynamically adjust quotas
    startQuotaWorker();
});
