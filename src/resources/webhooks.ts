import type { HttpClient } from '../http';
import type { PaginatedResponse, Webhook, WebhookEvent, WhereFilter } from '../types';

export class WebhooksResource {
  constructor(private readonly http: HttpClient) {}

  async findMany(params?: {
    where?: WhereFilter<Webhook>;
    limit?: number;
    offset?: number;
    page?: number;
  }): Promise<PaginatedResponse<Webhook> | Webhook[]> {
    return this.http.get<PaginatedResponse<Webhook> | Webhook[]>('/webhooks/many', params as Record<string, unknown>);
  }

  async create(data: {
    database_schema: string;
    database_table: string;
    endpoint: string;
    events: WebhookEvent[];
    type: 'pre_exec' | 'post_exec';
    forward_auth_headers?: boolean;
    graphql?: boolean;
    rest?: boolean;
    meta?: Record<string, unknown>;
  }): Promise<Webhook> {
    return this.http.post<Webhook>('/webhooks/one', data);
  }

  async update(webhookId: string, data: Partial<Omit<Webhook, 'id'>>): Promise<Webhook> {
    return this.http.patch<Webhook>('/webhooks/one', data, {
      where: { id: { _eq: webhookId } },
    });
  }

  async delete(webhookId: string): Promise<Webhook> {
    return this.http.delete<Webhook>('/webhooks/one', {
      where: { id: { _eq: webhookId } },
    });
  }
}
