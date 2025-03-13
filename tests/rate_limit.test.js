const { smartRateLimiter } = require('../src/middleware');
const httpMocks = require('node-mocks-http');

describe('Smart Rate Limiter', () => {
    it('should inject rate limit headers and call next() in mock mode', async () => {
        const req = httpMocks.createRequest({
            method: 'GET',
            url: '/api/data',
            headers: { 'x-api-key': 'tier_free' }
        });
        const res = httpMocks.createResponse();
        const next = jest.fn();

        await smartRateLimiter(req, res, next);

        expect(next).toHaveBeenCalled();
        expect(res.getHeader('X-RateLimit-Limit')).toBeDefined();
    });
});
