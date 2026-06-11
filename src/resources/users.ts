import type { HttpClient } from '../http';
import type { PaginatedResponse, User, WhereFilter } from '../types';

export class UsersResource {
  constructor(private readonly http: HttpClient) {}

  async findMany(params?: {
    where?: WhereFilter<User>;
    limit?: number;
    offset?: number;
    page?: number;
    orderBy?: Record<string, 'asc' | 'desc'>;
  }): Promise<PaginatedResponse<User> | User[]> {
    return this.http.get<PaginatedResponse<User> | User[]>('/users/many', params as Record<string, unknown>);
  }

  async findOne(params?: { where?: WhereFilter<User> }): Promise<User> {
    return this.http.get<User>('/users/one', params as Record<string, unknown>);
  }

  async create(data: Partial<User> & { password?: string }): Promise<User> {
    return this.http.post<User>('/users/one', data);
  }

  async update(
    data: Partial<User> & { password?: string },
    params?: { where?: WhereFilter<User> },
  ): Promise<User> {
    return this.http.patch<User>('/users/one', data, params as Record<string, unknown>);
  }

  async delete(params?: { where?: WhereFilter<User> }): Promise<User> {
    return this.http.delete<User>('/users/one', params as Record<string, unknown>);
  }
}
