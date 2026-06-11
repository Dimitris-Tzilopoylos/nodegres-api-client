import type { HttpClient } from '../http';
import type { EngineSetting, PaginatedResponse, SettingValueType, WhereFilter } from '../types';

export class SettingsResource {
  constructor(private readonly http: HttpClient) {}

  async findMany(params?: {
    where?: WhereFilter<EngineSetting>;
    limit?: number;
    offset?: number;
    page?: number;
  }): Promise<PaginatedResponse<EngineSetting> | EngineSetting[]> {
    return this.http.get<PaginatedResponse<EngineSetting> | EngineSetting[]>(
      '/engine/settings/many',
      params as Record<string, unknown>,
    );
  }

  async findOne(params?: { where?: WhereFilter<EngineSetting> }): Promise<EngineSetting> {
    return this.http.get<EngineSetting>('/engine/settings/one', params as Record<string, unknown>);
  }

  async create(data: {
    key: string;
    description?: string;
    is_editable?: boolean;
    is_deletable?: boolean;
    config: { type: SettingValueType; value: unknown };
    meta?: Record<string, unknown>;
  }): Promise<EngineSetting> {
    return this.http.post<EngineSetting>('/engine/settings/one', data);
  }

  async update(
    params: { where?: WhereFilter<EngineSetting> },
    data: Partial<Pick<EngineSetting, 'description' | 'is_editable' | 'is_deletable' | 'config' | 'meta'>>,
  ): Promise<EngineSetting> {
    return this.http.patch<EngineSetting>('/engine/settings/one', data, params as Record<string, unknown>);
  }

  async delete(params?: { where?: WhereFilter<EngineSetting> }): Promise<EngineSetting> {
    return this.http.delete<EngineSetting>('/engine/settings/one', params as Record<string, unknown>);
  }

  /** Trigger a hot-reload of the engine configuration. */
  async reloadEngine(): Promise<Record<string, unknown>> {
    return this.http.post<Record<string, unknown>>('/engine/reload');
  }
}
