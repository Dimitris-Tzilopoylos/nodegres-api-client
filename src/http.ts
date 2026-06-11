import qs from 'qs';
import type { NodegresClientOptions } from './types';

export class NodegresHttpError extends Error {
  constructor(
    public readonly status: number,
    public readonly statusText: string,
    public readonly body: unknown,
  ) {
    super(`HTTP ${status} ${statusText}`);
    this.name = 'NodegresHttpError';
  }
}

export class HttpClient {
  private token: string | undefined;
  private readonly options: NodegresClientOptions;

  constructor(options: NodegresClientOptions) {
    this.options = options;
    this.token = options.token;
  }

  setToken(token: string | undefined) {
    this.token = token;
  }

  getToken(): string | undefined {
    return this.token;
  }

  private buildHeaders(extra?: Record<string, string>): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...this.options.headers,
      ...extra,
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    } else if (this.options.apiKey) {
      headers['x-api-key'] = this.options.apiKey;
    }

    return headers;
  }

  private buildUrl(path: string, params?: Record<string, unknown>): string {
    const base = this.options.baseUrl.replace(/\/$/, '');
    const url = `${base}${path}`;

    if (!params || Object.keys(params).length === 0) return url;

    const query = qs.stringify(params, { encode: true, arrayFormat: 'brackets', allowDots: false });
    return query ? `${url}?${query}` : url;
  }

  private async parseResponse<T>(res: Response): Promise<T> {
    const contentType = res.headers.get('content-type') ?? '';
    const isJson = contentType.includes('application/json');
    const body = isJson ? await res.json() : await res.text();

    if (!res.ok) {
      throw new NodegresHttpError(res.status, res.statusText, body);
    }

    return body as T;
  }

  private async requestWithRefresh<T>(fn: () => Promise<Response>): Promise<T> {
    let res = await fn();

    if (res.status === 401 && this.options.onTokenRefresh) {
      const newToken = await this.options.onTokenRefresh();
      if (newToken) {
        this.setToken(newToken);
        res = await fn();
      }
    }

    return this.parseResponse<T>(res);
  }

  async get<T>(path: string, params?: Record<string, unknown>): Promise<T> {
    return this.requestWithRefresh(() =>
      fetch(this.buildUrl(path, params), {
        method: 'GET',
        headers: this.buildHeaders(),
      }),
    );
  }

  async post<T>(path: string, body?: unknown, params?: Record<string, unknown>): Promise<T> {
    return this.requestWithRefresh(() =>
      fetch(this.buildUrl(path, params), {
        method: 'POST',
        headers: this.buildHeaders(),
        body: body !== undefined ? JSON.stringify(body) : undefined,
      }),
    );
  }

  async patch<T>(path: string, body?: unknown, params?: Record<string, unknown>): Promise<T> {
    return this.requestWithRefresh(() =>
      fetch(this.buildUrl(path, params), {
        method: 'PATCH',
        headers: this.buildHeaders(),
        body: body !== undefined ? JSON.stringify(body) : undefined,
      }),
    );
  }

  async put<T>(path: string, body?: unknown, params?: Record<string, unknown>): Promise<T> {
    return this.requestWithRefresh(() =>
      fetch(this.buildUrl(path, params), {
        method: 'PUT',
        headers: this.buildHeaders(),
        body: body !== undefined ? JSON.stringify(body) : undefined,
      }),
    );
  }

  async delete<T>(path: string, params?: Record<string, unknown>, body?: unknown): Promise<T> {
    return this.requestWithRefresh(() =>
      fetch(this.buildUrl(path, params), {
        method: 'DELETE',
        headers: this.buildHeaders(),
        body: body !== undefined ? JSON.stringify(body) : undefined,
      }),
    );
  }

  async postFormData<T>(path: string, formData: FormData): Promise<T> {
    const headers = this.buildHeaders();
    // Let fetch set Content-Type with boundary for multipart
    delete headers['Content-Type'];

    return this.requestWithRefresh(() =>
      fetch(this.buildUrl(path), {
        method: 'POST',
        headers,
        body: formData,
      }),
    );
  }
}
