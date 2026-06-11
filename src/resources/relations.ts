import type { HttpClient } from '../http';
import type { PaginatedResponse, Relation, WhereFilter } from '../types';

export class RelationsResource {
  constructor(private readonly http: HttpClient) {}

  async findMany(params?: {
    where?: WhereFilter<Relation>;
    limit?: number;
    offset?: number;
    page?: number;
  }): Promise<PaginatedResponse<Relation> | Relation[]> {
    return this.http.get<PaginatedResponse<Relation> | Relation[]>(
      '/relations/many',
      params as Record<string, unknown>,
    );
  }

  async findOne(params?: { where?: WhereFilter<Relation> }): Promise<Relation> {
    return this.http.get<Relation>('/relations/one', params as Record<string, unknown>);
  }

  async create(data: {
    from_schema: string;
    from_table: string;
    from_column: string[];
    to_schema?: string;
    to_table: string;
    to_column: string[];
    alias: string;
    type: 'object' | 'array';
    meta?: Record<string, unknown>;
  }): Promise<Relation> {
    return this.http.post<Relation>('/relations/one', data);
  }

  async update(
    params: { where?: WhereFilter<Relation> },
    data: Partial<Omit<Relation, 'id'>>,
  ): Promise<Relation> {
    return this.http.patch<Relation>('/relations/one', data, params as Record<string, unknown>);
  }

  async delete(params?: { where?: WhereFilter<Relation> }): Promise<Relation> {
    return this.http.delete<Relation>('/relations/one', params as Record<string, unknown>);
  }
}
