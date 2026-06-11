import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EntitiesResource } from '../resources/entities';
import type { HttpClient } from '../http';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function makeHttp(): HttpClient {
  return {
    get: vi.fn().mockResolvedValue({}),
    post: vi.fn().mockResolvedValue({}),
    patch: vi.fn().mockResolvedValue({}),
    put: vi.fn().mockResolvedValue({}),
    delete: vi.fn().mockResolvedValue({}),
    postFormData: vi.fn().mockResolvedValue({}),
    setToken: vi.fn(),
    getToken: vi.fn(),
  } as unknown as HttpClient;
}

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('EntitiesResource', () => {
  let http: HttpClient;
  let entities: EntitiesResource;

  beforeEach(() => {
    http = makeHttp();
    entities = new EntitiesResource(http);
  });

  // ─── findMany ─────────────────────────────────────────────────────────────

  describe('findMany', () => {
    it('calls GET /entities/{schema}/{table}/many', async () => {
      await entities.findMany('public', 'users');
      expect(http.get).toHaveBeenCalledWith('/entities/public/users/many', undefined);
    });

    it('forwards where/orderBy/limit params', async () => {
      const params = {
        where: { email: { _eq: 'x@x.com' } },
        orderBy: { created_at: 'desc' as const },
        limit: 20,
      };
      await entities.findMany('public', 'users', params);
      expect(http.get).toHaveBeenCalledWith('/entities/public/users/many', params);
    });

    it('uses schema and table in path', async () => {
      await entities.findMany('myschema', 'orders');
      expect(http.get).toHaveBeenCalledWith('/entities/myschema/orders/many', undefined);
    });
  });

  // ─── findOne ─────────────────────────────────────────────────────────────

  describe('findOne', () => {
    it('calls GET /entities/{schema}/{table}/one', async () => {
      const params = { where: { id: { _eq: '1' } } };
      await entities.findOne('public', 'users', params);
      expect(http.get).toHaveBeenCalledWith('/entities/public/users/one', params);
    });
  });

  // ─── aggregate ───────────────────────────────────────────────────────────

  describe('aggregate', () => {
    it('calls GET /entities/{schema}/{table}/aggregate', async () => {
      const params = { _count: true, where: { active: { _eq: true } } };
      await entities.aggregate('public', 'users', params);
      expect(http.get).toHaveBeenCalledWith('/entities/public/users/aggregate', params);
    });

    it('supports all aggregate functions', async () => {
      const params = {
        _count: true,
        _sum: { score: true },
        _avg: { score: true },
        _min: { score: true },
        _max: { score: true },
      };
      await entities.aggregate('analytics', 'events', params);
      expect(http.get).toHaveBeenCalledWith('/entities/analytics/events/aggregate', params);
    });
  });

  // ─── createOne ───────────────────────────────────────────────────────────

  describe('createOne', () => {
    it('calls POST /entities/{schema}/{table}/one with body', async () => {
      const data = { email: 'new@example.com', name: 'Alice' };
      await entities.createOne('public', 'users', data);
      expect(http.post).toHaveBeenCalledWith('/entities/public/users/one', data);
    });
  });

  // ─── createMany ──────────────────────────────────────────────────────────

  describe('createMany', () => {
    it('calls POST /entities/{schema}/{table}/many with array body', async () => {
      const data = [{ email: 'a@example.com' }, { email: 'b@example.com' }];
      await entities.createMany('public', 'users', data);
      expect(http.post).toHaveBeenCalledWith('/entities/public/users/many', data);
    });
  });

  // ─── updateOne ───────────────────────────────────────────────────────────

  describe('updateOne', () => {
    it('calls PATCH /entities/{schema}/{table}/one with body and where', async () => {
      const data = { name: 'Updated' };
      const params = { where: { id: { _eq: '1' } } };
      await entities.updateOne('public', 'users', data, params);
      expect(http.patch).toHaveBeenCalledWith('/entities/public/users/one', data, params);
    });

    it('works without where params', async () => {
      await entities.updateOne('public', 'users', { name: 'X' });
      expect(http.patch).toHaveBeenCalledWith('/entities/public/users/one', { name: 'X' }, undefined);
    });
  });

  // ─── updateMany ──────────────────────────────────────────────────────────

  describe('updateMany', () => {
    it('calls PATCH /entities/{schema}/{table}/many', async () => {
      const data = [{ id: '1', name: 'A' }, { id: '2', name: 'B' }];
      await entities.updateMany('public', 'users', data);
      expect(http.patch).toHaveBeenCalledWith('/entities/public/users/many', data, undefined);
    });
  });

  // ─── replaceOne ──────────────────────────────────────────────────────────

  describe('replaceOne', () => {
    it('calls PUT /entities/{schema}/{table}/one', async () => {
      const data = { id: '1', email: 'x@x.com', name: 'Full Replace' };
      await entities.replaceOne('public', 'users', data);
      expect(http.put).toHaveBeenCalledWith('/entities/public/users/one', data, undefined);
    });
  });

  // ─── replaceMany ─────────────────────────────────────────────────────────

  describe('replaceMany', () => {
    it('calls PUT /entities/{schema}/{table}/many', async () => {
      const data = [{ id: '1', name: 'A' }];
      await entities.replaceMany('public', 'users', data);
      expect(http.put).toHaveBeenCalledWith('/entities/public/users/many', data, undefined);
    });
  });

  // ─── deleteOne ───────────────────────────────────────────────────────────

  describe('deleteOne', () => {
    it('calls DELETE /entities/{schema}/{table}/one with where params', async () => {
      const params = { where: { id: { _eq: '1' } } };
      await entities.deleteOne('public', 'users', params);
      expect(http.delete).toHaveBeenCalledWith('/entities/public/users/one', params);
    });
  });

  // ─── deleteMany ──────────────────────────────────────────────────────────

  describe('deleteMany', () => {
    it('calls DELETE /entities/{schema}/{table}/many with where params', async () => {
      const params = { where: { role: { _eq: 'guest' } } };
      await entities.deleteMany('public', 'users', params);
      expect(http.delete).toHaveBeenCalledWith('/entities/public/users/many', params);
    });
  });

  // ─── transaction ─────────────────────────────────────────────────────────

  describe('transaction', () => {
    it('calls POST /entities/transaction with operations array', async () => {
      const ops = [
        { action: 'createOne' as const, schema: 'public', table: 'orders', data: { user_id: '1' } },
        { action: 'updateOne' as const, schema: 'public', table: 'users', update: { last_order_at: '2024-01-01' }, where: { id: { _eq: '1' } } },
      ];
      await entities.transaction(ops);
      expect(http.post).toHaveBeenCalledWith('/entities/transaction', ops);
    });

    it('supports all operation types', async () => {
      const ops = [
        { action: 'findMany' as const, schema: 'public', table: 'users' },
        { action: 'findOne' as const, schema: 'public', table: 'users' },
        { action: 'aggregate' as const, schema: 'public', table: 'users' },
        { action: 'createOne' as const, schema: 'public', table: 'users', data: {} },
        { action: 'createMany' as const, schema: 'public', table: 'users', data: [{}] },
        { action: 'updateMany' as const, schema: 'public', table: 'users', update: {} },
        { action: 'deleteOne' as const, schema: 'public', table: 'users' },
        { action: 'deleteMany' as const, schema: 'public', table: 'users' },
      ];
      await entities.transaction(ops);
      expect(http.post).toHaveBeenCalledWith('/entities/transaction', ops);
    });
  });
});
