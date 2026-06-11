import type { HttpClient } from '../http';
import type { ApiAction, DataTrigger, PaginatedResponse, WhereFilter } from '../types';

export class DataTriggersResource {
  constructor(private readonly http: HttpClient) {}

  async findMany(params?: {
    where?: WhereFilter<DataTrigger>;
    limit?: number;
    offset?: number;
    page?: number;
  }): Promise<PaginatedResponse<DataTrigger> | DataTrigger[]> {
    return this.http.get<PaginatedResponse<DataTrigger> | DataTrigger[]>(
      '/data-triggers/many',
      params as Record<string, unknown>,
    );
  }

  async create(data: {
    database_schema: string;
    database_table: string;
    events: ApiAction[];
    graphql?: boolean;
    rest?: boolean;
    meta?: Record<string, unknown>;
  }): Promise<DataTrigger> {
    return this.http.post<DataTrigger>('/data-triggers/one', data);
  }

  async update(id: string, data: Partial<Omit<DataTrigger, 'id'>>): Promise<DataTrigger> {
    return this.http.patch<DataTrigger>('/data-triggers/one', data, {
      where: { id: { _eq: id } },
    });
  }

  async delete(id: string): Promise<DataTrigger> {
    return this.http.delete<DataTrigger>('/data-triggers/one', {
      where: { id: { _eq: id } },
    });
  }
}
