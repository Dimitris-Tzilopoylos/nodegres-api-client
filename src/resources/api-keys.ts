import type { HttpClient } from '../http';
import type { ApiKey, WhereFilter } from '../types';

export class ApiKeysResource {
  constructor(private readonly http: HttpClient) {}

  async findMany(params?: { where?: WhereFilter<ApiKey> }): Promise<ApiKey[]> {
    return this.http.get<ApiKey[]>('/api-keys/many', params as Record<string, unknown>);
  }

  async create(data: {
    role_id?: string;
    enabled?: boolean;
    meta?: Record<string, unknown>;
  }): Promise<ApiKey> {
    return this.http.post<ApiKey>('/api-keys/one', data);
  }

  async update(apiKeyId: string, data: Partial<Omit<ApiKey, 'id' | 'api_key'>>): Promise<ApiKey> {
    return this.http.patch<ApiKey>('/api-keys/one', data, {
      where: { id: { _eq: apiKeyId } },
    });
  }

  async delete(apiKeyId: string): Promise<ApiKey> {
    return this.http.delete<ApiKey>('/api-keys/one', {
      where: { id: { _eq: apiKeyId } },
    });
  }
}
