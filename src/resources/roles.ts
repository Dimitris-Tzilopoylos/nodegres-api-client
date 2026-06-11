import type { HttpClient } from '../http';
import type { PaginatedResponse, Role, RolePermissions, WhereFilter } from '../types';

export class RolesResource {
  constructor(private readonly http: HttpClient) {}

  async findMany(params?: {
    where?: WhereFilter<Role>;
    limit?: number;
    offset?: number;
    page?: number;
  }): Promise<PaginatedResponse<Role> | Role[]> {
    return this.http.get<PaginatedResponse<Role> | Role[]>('/roles/many', params as Record<string, unknown>);
  }

  async create(data: {
    name: string;
    description?: string;
    is_default?: boolean;
    permissions: RolePermissions;
  }): Promise<Role> {
    return this.http.post<Role>('/roles/one', data);
  }

  async update(roleId: string, data: Partial<Omit<Role, 'id'>>): Promise<Role> {
    return this.http.patch<Role>('/roles/one', data, {
      where: { id: { _eq: roleId } },
    });
  }

  async delete(roleId: string): Promise<Role> {
    return this.http.delete<Role>('/roles/one', {
      where: { id: { _eq: roleId } },
    });
  }
}
