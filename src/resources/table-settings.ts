import type { HttpClient } from '../http';
import type { PaginatedResponse, TableSetting, WhereFilter } from '../types';

export class TableSettingsResource {
  constructor(private readonly http: HttpClient) {}

  async findMany(params?: {
    where?: WhereFilter<TableSetting>;
    limit?: number;
    offset?: number;
    page?: number;
  }): Promise<PaginatedResponse<TableSetting> | TableSetting[]> {
    return this.http.get<PaginatedResponse<TableSetting> | TableSetting[]>(
      '/table-settings/many',
      params as Record<string, unknown>,
    );
  }

  async findOne(params?: { where?: WhereFilter<TableSetting> }): Promise<TableSetting> {
    return this.http.get<TableSetting>('/table-settings/one', params as Record<string, unknown>);
  }

  async create(data: {
    database_schema: string;
    database_table: string;
    settings: TableSetting['settings'];
    meta?: Record<string, unknown>;
  }): Promise<TableSetting> {
    return this.http.post<TableSetting>('/table-settings/one', data);
  }

  async update(
    params: { where?: WhereFilter<TableSetting> },
    data: Partial<Pick<TableSetting, 'settings' | 'meta'>>,
  ): Promise<TableSetting> {
    return this.http.patch<TableSetting>('/table-settings/one', data, params as Record<string, unknown>);
  }

  async delete(params?: { where?: WhereFilter<TableSetting> }): Promise<TableSetting> {
    return this.http.delete<TableSetting>('/table-settings/one', params as Record<string, unknown>);
  }
}
