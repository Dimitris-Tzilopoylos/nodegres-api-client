import type { HttpClient } from '../http';
import type { CreateColumnOptions, DatabaseSchema, DatabaseTable } from '../types';

export class DatabaseResource {
  constructor(private readonly http: HttpClient) {}

  // ─── Schemas ──────────────────────────────────────────────────────────────

  async getSchemas(): Promise<DatabaseSchema[]> {
    return this.http.get<DatabaseSchema[]>('/database/schemas');
  }

  async getSchemaTables(schema: string): Promise<string[]> {
    return this.http.get<string[]>(`/database/schemas/${encodeURIComponent(schema)}/tables`);
  }

  async createSchema(schema: string): Promise<Record<string, unknown>> {
    return this.http.post<Record<string, unknown>>('/database/schema', { schema });
  }

  async dropSchema(schema: string): Promise<Record<string, unknown>> {
    return this.http.delete<Record<string, unknown>>('/database/schema', undefined, { schema });
  }

  // ─── Tables ───────────────────────────────────────────────────────────────

  async getTable(schema: string, table: string): Promise<DatabaseTable> {
    return this.http.get<DatabaseTable>(
      `/database/schemas/${encodeURIComponent(schema)}/tables/${encodeURIComponent(table)}`,
    );
  }

  async createTable(
    schema: string,
    table: string,
    columns: CreateColumnOptions[],
  ): Promise<Record<string, unknown>> {
    return this.http.post<Record<string, unknown>>('/database/table', { schema, table, columns });
  }

  async dropTable(schema: string, table: string): Promise<Record<string, unknown>> {
    return this.http.delete<Record<string, unknown>>('/database/table', undefined, { schema, table });
  }

  async getStats(): Promise<Record<string, unknown>> {
    return this.http.get<Record<string, unknown>>('/database/stats');
  }

  // ─── SQL ─────────────────────────────────────────────────────────────────

  async executeSQL(sql: string, args?: unknown[]): Promise<Record<string, unknown>> {
    return this.http.post<Record<string, unknown>>('/database/sql', { sql, args });
  }

  // ─── Columns ─────────────────────────────────────────────────────────────

  async createColumn(
    schema: string,
    table: string,
    column: CreateColumnOptions,
  ): Promise<Record<string, unknown>> {
    return this.http.post<Record<string, unknown>>('/database/column', { schema, table, column });
  }

  async renameColumn(
    schema: string,
    table: string,
    column: string,
    newColumnName: string,
  ): Promise<Record<string, unknown>> {
    return this.http.patch<Record<string, unknown>>('/database/column', { schema, table, column, newColumnName });
  }

  async dropColumn(schema: string, table: string, column: string): Promise<Record<string, unknown>> {
    return this.http.delete<Record<string, unknown>>('/database/column', undefined, { schema, table, column });
  }

  async setColumnNotNull(schema: string, table: string, column: string): Promise<Record<string, unknown>> {
    return this.http.patch<Record<string, unknown>>('/database/column/not-null', { schema, table, column });
  }

  async setColumnNull(schema: string, table: string, column: string): Promise<Record<string, unknown>> {
    return this.http.patch<Record<string, unknown>>('/database/column/null', { schema, table, column });
  }

  async setColumnDefault(
    schema: string,
    table: string,
    column: string,
    defaultValue: string,
  ): Promise<Record<string, unknown>> {
    return this.http.patch<Record<string, unknown>>('/database/column/default', {
      schema, table, column, defaultValue,
    });
  }

  async dropColumnDefault(schema: string, table: string, column: string): Promise<Record<string, unknown>> {
    return this.http.delete<Record<string, unknown>>('/database/column/default', undefined, { schema, table, column });
  }

  async updateColumnConstraint(
    schema: string,
    table: string,
    column: string,
    constraint: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    return this.http.patch<Record<string, unknown>>('/database/column-constraint', {
      schema, table, column, constraint,
    });
  }

  // ─── Indexes ─────────────────────────────────────────────────────────────

  async createIndex(options: {
    schema: string;
    table: string;
    columns: string[];
    type: string;
    name?: string;
    isPartial?: boolean;
    whereClause?: string;
  }): Promise<Record<string, unknown>> {
    const { schema, table, columns, type, name, isPartial, whereClause } = options;
    const payload: Record<string, unknown> = { schema, table, columns, type, name, isPartial: isPartial ?? false };
    if (isPartial && whereClause) payload.sql = whereClause;
    return this.http.post<Record<string, unknown>>('/database/index', payload);
  }

  async dropIndex(options: {
    schema: string;
    table: string;
    columns?: string[];
    name?: string;
    type?: string;
  }): Promise<Record<string, unknown>> {
    return this.http.delete<Record<string, unknown>>('/database/index', undefined, options);
  }

  // ─── Constraints ─────────────────────────────────────────────────────────

  async createPrimaryKey(
    schema: string,
    table: string,
    columns: string[],
    name?: string,
  ): Promise<Record<string, unknown>> {
    return this.http.post<Record<string, unknown>>('/database/primary-key', { schema, table, columns, name });
  }

  async dropPrimaryKey(
    schema: string,
    table: string,
    columns?: string[],
    name?: string,
  ): Promise<Record<string, unknown>> {
    return this.http.delete<Record<string, unknown>>('/database/primary-key', undefined, {
      schema, table, columns, name,
    });
  }

  async createForeignKey(options: {
    schema: string;
    table: string;
    name: string;
    columns: string[];
    referencedSchema: string;
    referencedTable: string;
    referencedColumns: string[];
    onUpdate?: string;
    onDelete?: string;
  }): Promise<Record<string, unknown>> {
    return this.http.post<Record<string, unknown>>('/database/foreign-key', options);
  }

  async dropForeignKey(options: {
    schema: string;
    table: string;
    name: string;
    columns: string[];
    referencedSchema: string;
    referencedTable: string;
    referencedColumns: string[];
    onUpdate?: string;
    onDelete?: string;
  }): Promise<Record<string, unknown>> {
    return this.http.delete<Record<string, unknown>>('/database/foreign-key', undefined, options);
  }

  async createUniqueConstraint(
    schema: string,
    table: string,
    columns: string[],
    name?: string,
  ): Promise<Record<string, unknown>> {
    return this.http.post<Record<string, unknown>>('/database/unique-constraint', {
      schema, table, columns, name,
    });
  }

  async dropUniqueConstraint(
    schema: string,
    table: string,
    columns?: string[],
    name?: string,
  ): Promise<Record<string, unknown>> {
    return this.http.delete<Record<string, unknown>>('/database/unique-constraint', undefined, {
      schema, table, columns, name,
    });
  }
}
