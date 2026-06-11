import type { HttpClient } from '../http';
import type {
  AggregateParams,
  DeleteParams,
  FindManyParams,
  FindOneParams,
  PaginatedResponse,
  TransactionOperation,
  TransactionResult,
  UpdateParams,
} from '../types';

export class EntitiesResource {
  constructor(private readonly http: HttpClient) {}

  /**
   * Fetch many records. Returns a paginated response when `paginate` is true
   * (the default), or a plain array when disabled.
   */
  async findMany<T = Record<string, unknown>>(
    schema: string,
    table: string,
    params?: FindManyParams<T>,
  ): Promise<PaginatedResponse<T> | T[]> {
    return this.http.get<PaginatedResponse<T> | T[]>(
      `/entities/${schema}/${table}/many`,
      params as Record<string, unknown>,
    );
  }

  /** Fetch a single record matching the given filters. */
  async findOne<T = Record<string, unknown>>(
    schema: string,
    table: string,
    params?: FindOneParams<T>,
  ): Promise<T> {
    return this.http.get<T>(
      `/entities/${schema}/${table}/one`,
      params as Record<string, unknown>,
    );
  }

  /** Run an aggregate query (count, sum, avg, min, max). */
  async aggregate<T = Record<string, unknown>>(
    schema: string,
    table: string,
    params?: AggregateParams<T>,
  ): Promise<Record<string, unknown>> {
    return this.http.get<Record<string, unknown>>(
      `/entities/${schema}/${table}/aggregate`,
      params as Record<string, unknown>,
    );
  }

  /** Create a single record. */
  async createOne<T = Record<string, unknown>>(
    schema: string,
    table: string,
    data: Partial<T>,
  ): Promise<T> {
    return this.http.post<T>(`/entities/${schema}/${table}/one`, data);
  }

  /** Create multiple records in one request. */
  async createMany<T = Record<string, unknown>>(
    schema: string,
    table: string,
    data: Partial<T>[],
  ): Promise<T[]> {
    return this.http.post<T[]>(`/entities/${schema}/${table}/many`, data);
  }

  /** Partially update a single record (PATCH). */
  async updateOne<T = Record<string, unknown>>(
    schema: string,
    table: string,
    data: Partial<T>,
    params?: UpdateParams<T>,
  ): Promise<T> {
    return this.http.patch<T>(
      `/entities/${schema}/${table}/one`,
      data,
      params as Record<string, unknown>,
    );
  }

  /** Partially update multiple records (PATCH). */
  async updateMany<T = Record<string, unknown>>(
    schema: string,
    table: string,
    data: Partial<T>[],
    params?: UpdateParams<T>,
  ): Promise<T[]> {
    return this.http.patch<T[]>(
      `/entities/${schema}/${table}/many`,
      data,
      params as Record<string, unknown>,
    );
  }

  /** Replace a single record (PUT). */
  async replaceOne<T = Record<string, unknown>>(
    schema: string,
    table: string,
    data: Partial<T>,
    params?: UpdateParams<T>,
  ): Promise<T> {
    return this.http.put<T>(
      `/entities/${schema}/${table}/one`,
      data,
      params as Record<string, unknown>,
    );
  }

  /** Replace multiple records (PUT). */
  async replaceMany<T = Record<string, unknown>>(
    schema: string,
    table: string,
    data: Partial<T>[],
    params?: UpdateParams<T>,
  ): Promise<T[]> {
    return this.http.put<T[]>(
      `/entities/${schema}/${table}/many`,
      data,
      params as Record<string, unknown>,
    );
  }

  /** Delete a single record matching the given filters. */
  async deleteOne<T = Record<string, unknown>>(
    schema: string,
    table: string,
    params?: DeleteParams<T>,
  ): Promise<T> {
    return this.http.delete<T>(
      `/entities/${schema}/${table}/one`,
      params as Record<string, unknown>,
    );
  }

  /** Delete multiple records matching the given filters. */
  async deleteMany<T = Record<string, unknown>>(
    schema: string,
    table: string,
    params?: DeleteParams<T>,
  ): Promise<T[]> {
    return this.http.delete<T[]>(
      `/entities/${schema}/${table}/many`,
      params as Record<string, unknown>,
    );
  }

  /**
   * Execute multiple operations in a single database transaction.
   * All operations succeed or all are rolled back.
   */
  async transaction(operations: TransactionOperation[]): Promise<TransactionResult[]> {
    return this.http.post<TransactionResult[]>('/entities/transaction', operations);
  }
}
