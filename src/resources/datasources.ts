import type { HttpClient } from '../http';
import type { Datasource, DatasourceType, PaginatedResponse, WhereFilter } from '../types';

export class DatasourcesResource {
  constructor(private readonly http: HttpClient) {}

  async findMany(params?: {
    where?: WhereFilter<Datasource>;
    limit?: number;
    offset?: number;
    page?: number;
  }): Promise<PaginatedResponse<Datasource> | Datasource[]> {
    return this.http.get<PaginatedResponse<Datasource> | Datasource[]>(
      '/datasources/many',
      params as Record<string, unknown>,
    );
  }

  async findOne(params?: { where?: WhereFilter<Datasource> }): Promise<Datasource> {
    return this.http.get<Datasource>('/datasources/one', params as Record<string, unknown>);
  }

  async aggregate(params?: Record<string, unknown>): Promise<Record<string, unknown>> {
    return this.http.get<Record<string, unknown>>('/datasources/aggregate', params);
  }

  async create(data: {
    name: string;
    database_schema: string;
    database_table: string;
    is_public: boolean;
    type: DatasourceType;
    settings: Record<string, unknown>;
    meta?: Record<string, unknown>;
  }): Promise<Datasource> {
    return this.http.post<Datasource>('/datasources/one', data);
  }

  async update(
    params: { where?: WhereFilter<Datasource> },
    data: Partial<Pick<Datasource, 'name' | 'is_public' | 'settings' | 'meta'>>,
  ): Promise<Datasource> {
    return this.http.patch<Datasource>('/datasources/one', data, params as Record<string, unknown>);
  }

  async delete(params?: { where?: WhereFilter<Datasource> }): Promise<Datasource> {
    return this.http.delete<Datasource>('/datasources/one', params as Record<string, unknown>);
  }
}
