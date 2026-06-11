import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import qs from 'qs';
import { HttpClient, NodegresHttpError } from '../http';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function mockResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 200 ? 'OK' : 'Error',
    headers: { get: () => 'application/json' },
    json: vi.fn().mockResolvedValue(body),
    text: vi.fn().mockResolvedValue(JSON.stringify(body)),
  } as unknown as Response;
}

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('HttpClient', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  // ─── URL building ─────────────────────────────────────────────────────────

  describe('URL building', () => {
    it('appends path to baseUrl', async () => {
      fetchMock.mockResolvedValue(mockResponse({}));
      const client = new HttpClient({ baseUrl: 'http://localhost:8000/api' });
      await client.get('/users');
      expect(fetchMock.mock.calls[0][0]).toBe('http://localhost:8000/api/users');
    });

    it('strips trailing slash from baseUrl', async () => {
      fetchMock.mockResolvedValue(mockResponse({}));
      const client = new HttpClient({ baseUrl: 'http://localhost:8000/api/' });
      await client.get('/users');
      expect(fetchMock.mock.calls[0][0]).toBe('http://localhost:8000/api/users');
    });

    it('omits query string when params is empty', async () => {
      fetchMock.mockResolvedValue(mockResponse({}));
      const client = new HttpClient({ baseUrl: 'http://localhost:8000/api' });
      await client.get('/users', {});
      expect(fetchMock.mock.calls[0][0]).toBe('http://localhost:8000/api/users');
    });

    it('serializes primitive params', async () => {
      fetchMock.mockResolvedValue(mockResponse({}));
      const client = new HttpClient({ baseUrl: 'http://localhost:8000/api' });
      await client.get('/users', { limit: 10, page: 2 });
      const url: string = fetchMock.mock.calls[0][0];
      expect(url).toContain('limit=10');
      expect(url).toContain('page=2');
    });

    it('serializes nested objects using qs bracket notation', async () => {
      fetchMock.mockResolvedValue(mockResponse([]));
      const client = new HttpClient({ baseUrl: 'http://localhost:8000/api' });
      await client.get('/entities/public/users/many', {
        where: { email: { _eq: 'test@example.com' } },
        limit: 10,
      });
      const url: string = fetchMock.mock.calls[0][0];
      const rawQuery = url.split('?')[1];
      // The server uses qs.parse with depth:100 — round-trip must produce original object
      const parsed = qs.parse(rawQuery, { depth: 100 });
      expect(parsed).toMatchObject({
        where: { email: { _eq: 'test@example.com' } },
      });
    });
  });

  // ─── Headers ─────────────────────────────────────────────────────────────

  describe('headers', () => {
    it('sends Content-Type: application/json by default', async () => {
      fetchMock.mockResolvedValue(mockResponse({}));
      const client = new HttpClient({ baseUrl: 'http://localhost:8000/api' });
      await client.get('/test');
      expect(fetchMock.mock.calls[0][1].headers['Content-Type']).toBe('application/json');
    });

    it('attaches Bearer token when token is set', async () => {
      fetchMock.mockResolvedValue(mockResponse({}));
      const client = new HttpClient({ baseUrl: 'http://localhost:8000/api', token: 'my-token' });
      await client.get('/test');
      expect(fetchMock.mock.calls[0][1].headers['Authorization']).toBe('Bearer my-token');
    });

    it('attaches x-api-key when no token', async () => {
      fetchMock.mockResolvedValue(mockResponse({}));
      const client = new HttpClient({ baseUrl: 'http://localhost:8000/api', apiKey: 'my-key' });
      await client.get('/test');
      expect(fetchMock.mock.calls[0][1].headers['x-api-key']).toBe('my-key');
    });

    it('prefers token over apiKey when both provided', async () => {
      fetchMock.mockResolvedValue(mockResponse({}));
      const client = new HttpClient({ baseUrl: 'http://localhost:8000/api', token: 'tok', apiKey: 'key' });
      await client.get('/test');
      const { headers } = fetchMock.mock.calls[0][1];
      expect(headers['Authorization']).toBe('Bearer tok');
      expect(headers['x-api-key']).toBeUndefined();
    });

    it('merges custom headers', async () => {
      fetchMock.mockResolvedValue(mockResponse({}));
      const client = new HttpClient({
        baseUrl: 'http://localhost:8000/api',
        headers: { 'x-tenant': 'acme' },
      });
      await client.get('/test');
      expect(fetchMock.mock.calls[0][1].headers['x-tenant']).toBe('acme');
    });
  });

  // ─── HTTP method routing ─────────────────────────────────────────────────

  describe('HTTP methods', () => {
    it('GET uses GET method', async () => {
      fetchMock.mockResolvedValue(mockResponse({}));
      const client = new HttpClient({ baseUrl: 'http://localhost:8000/api' });
      await client.get('/test');
      expect(fetchMock.mock.calls[0][1].method).toBe('GET');
    });

    it('POST sends body as JSON string', async () => {
      fetchMock.mockResolvedValue(mockResponse({}));
      const client = new HttpClient({ baseUrl: 'http://localhost:8000/api' });
      await client.post('/test', { name: 'Alice' });
      const call = fetchMock.mock.calls[0][1];
      expect(call.method).toBe('POST');
      expect(call.body).toBe(JSON.stringify({ name: 'Alice' }));
    });

    it('PATCH sends body as JSON string', async () => {
      fetchMock.mockResolvedValue(mockResponse({}));
      const client = new HttpClient({ baseUrl: 'http://localhost:8000/api' });
      await client.patch('/test', { name: 'Bob' });
      const call = fetchMock.mock.calls[0][1];
      expect(call.method).toBe('PATCH');
      expect(call.body).toBe(JSON.stringify({ name: 'Bob' }));
    });

    it('PUT sends body as JSON string', async () => {
      fetchMock.mockResolvedValue(mockResponse({}));
      const client = new HttpClient({ baseUrl: 'http://localhost:8000/api' });
      await client.put('/test', { name: 'Charlie' });
      expect(fetchMock.mock.calls[0][1].method).toBe('PUT');
    });

    it('DELETE sends params in query string', async () => {
      fetchMock.mockResolvedValue(mockResponse({}));
      const client = new HttpClient({ baseUrl: 'http://localhost:8000/api' });
      await client.delete('/test', { where: { id: { _eq: '1' } } });
      const url: string = fetchMock.mock.calls[0][0];
      expect(url).toContain('where');
      expect(fetchMock.mock.calls[0][1].method).toBe('DELETE');
    });

    it('DELETE with body sends JSON body', async () => {
      fetchMock.mockResolvedValue(mockResponse({}));
      const client = new HttpClient({ baseUrl: 'http://localhost:8000/api' });
      await client.delete('/database/schema', undefined, { schema: 'public' });
      const call = fetchMock.mock.calls[0][1];
      expect(call.body).toBe(JSON.stringify({ schema: 'public' }));
    });

    it('POST without body sends no body', async () => {
      fetchMock.mockResolvedValue(mockResponse({}));
      const client = new HttpClient({ baseUrl: 'http://localhost:8000/api' });
      await client.post('/test');
      expect(fetchMock.mock.calls[0][1].body).toBeUndefined();
    });
  });

  // ─── setToken / getToken ─────────────────────────────────────────────────

  describe('setToken / getToken', () => {
    it('getToken returns undefined by default', () => {
      const client = new HttpClient({ baseUrl: 'http://localhost:8000/api' });
      expect(client.getToken()).toBeUndefined();
    });

    it('setToken updates the Authorization header on subsequent requests', async () => {
      fetchMock.mockResolvedValue(mockResponse({}));
      const client = new HttpClient({ baseUrl: 'http://localhost:8000/api' });
      client.setToken('new-token');
      await client.get('/test');
      expect(fetchMock.mock.calls[0][1].headers['Authorization']).toBe('Bearer new-token');
    });

    it('setToken(undefined) removes the Authorization header', async () => {
      fetchMock.mockResolvedValue(mockResponse({}));
      const client = new HttpClient({ baseUrl: 'http://localhost:8000/api', token: 'old' });
      client.setToken(undefined);
      await client.get('/test');
      expect(fetchMock.mock.calls[0][1].headers['Authorization']).toBeUndefined();
    });
  });

  // ─── Error handling ──────────────────────────────────────────────────────

  describe('error handling', () => {
    it('throws NodegresHttpError on 4xx response', async () => {
      fetchMock.mockResolvedValue(mockResponse({ message: 'Not found' }, 404));
      const client = new HttpClient({ baseUrl: 'http://localhost:8000/api' });
      await expect(client.get('/test')).rejects.toBeInstanceOf(NodegresHttpError);
    });

    it('throws NodegresHttpError on 5xx response', async () => {
      fetchMock.mockResolvedValue(mockResponse({ message: 'Server error' }, 500));
      const client = new HttpClient({ baseUrl: 'http://localhost:8000/api' });
      await expect(client.get('/test')).rejects.toBeInstanceOf(NodegresHttpError);
    });

    it('NodegresHttpError carries status and body', async () => {
      fetchMock.mockResolvedValue(mockResponse({ message: 'Forbidden' }, 403));
      const client = new HttpClient({ baseUrl: 'http://localhost:8000/api' });
      try {
        await client.get('/test');
        expect.fail('should have thrown');
      } catch (err) {
        expect(err).toBeInstanceOf(NodegresHttpError);
        const httpErr = err as NodegresHttpError;
        expect(httpErr.status).toBe(403);
        expect(httpErr.body).toEqual({ message: 'Forbidden' });
      }
    });
  });

  // ─── Token refresh ───────────────────────────────────────────────────────

  describe('token refresh', () => {
    it('calls onTokenRefresh on 401 and retries with new token', async () => {
      fetchMock
        .mockResolvedValueOnce(mockResponse({ message: 'Unauthorized' }, 401))
        .mockResolvedValueOnce(mockResponse({ id: '1' }, 200));

      const onTokenRefresh = vi.fn().mockResolvedValue('new-token');
      const client = new HttpClient({
        baseUrl: 'http://localhost:8000/api',
        token: 'expired-token',
        onTokenRefresh,
      });

      const result = await client.get('/test');

      expect(onTokenRefresh).toHaveBeenCalledOnce();
      expect(client.getToken()).toBe('new-token');
      expect(fetchMock).toHaveBeenCalledTimes(2);
      // Retry must use the new token
      expect(fetchMock.mock.calls[1][1].headers['Authorization']).toBe('Bearer new-token');
      expect(result).toEqual({ id: '1' });
    });

    it('throws when onTokenRefresh returns null (no retry)', async () => {
      fetchMock.mockResolvedValue(mockResponse({ message: 'Unauthorized' }, 401));
      const onTokenRefresh = vi.fn().mockResolvedValue(null);
      const client = new HttpClient({
        baseUrl: 'http://localhost:8000/api',
        onTokenRefresh,
      });

      await expect(client.get('/test')).rejects.toBeInstanceOf(NodegresHttpError);
      expect(fetchMock).toHaveBeenCalledOnce(); // no retry
    });

    it('throws without retrying when no onTokenRefresh configured', async () => {
      fetchMock.mockResolvedValue(mockResponse({ message: 'Unauthorized' }, 401));
      const client = new HttpClient({ baseUrl: 'http://localhost:8000/api' });

      await expect(client.get('/test')).rejects.toBeInstanceOf(NodegresHttpError);
      expect(fetchMock).toHaveBeenCalledOnce();
    });

    it('does not call onTokenRefresh for non-401 errors', async () => {
      fetchMock.mockResolvedValue(mockResponse({ message: 'Forbidden' }, 403));
      const onTokenRefresh = vi.fn();
      const client = new HttpClient({
        baseUrl: 'http://localhost:8000/api',
        onTokenRefresh,
      });

      await expect(client.get('/test')).rejects.toBeInstanceOf(NodegresHttpError);
      expect(onTokenRefresh).not.toHaveBeenCalled();
    });
  });
});
