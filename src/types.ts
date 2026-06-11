// ─── Query Types ─────────────────────────────────────────────────────────────

export type SortDirection =
  | "asc"
  | "desc"
  | "asc_nulls_first"
  | "asc_nulls_last"
  | "desc_nulls_first"
  | "desc_nulls_last";

export interface ColumnFilter<V = unknown> {
  // Comparison
  _eq?: V;
  _neq?: V;
  _lt?: V;
  _lte?: V;
  _gt?: V;
  _gte?: V;
  _between?: [V, V];
  _nbetween?: [V, V];

  // Null checks
  _is?: V | null;
  _is_not?: V | null;

  // Set membership
  _in?: V[];
  _nin?: V[];

  // Pattern matching
  _like?: string;
  _ilike?: string;
  _nlike?: string;
  _nilike?: string;

  // PostgreSQL — array / JSON operators
  _any?: V;
  _nany?: V;
  _all?: V;
  _contains?: V;
  _contained_in?: V;
  _key_exists?: string;
  _key_exists_any?: string[];
  _key_exists_all?: string[];

  // PostgreSQL — array column operators
  _in_array?: V;
  _nin_array?: V;

  // PostgreSQL — full-text search
  _text_search?: string;

  // PostGIS — spatial operators
  _st_intersects?: V;
  _st_contains?: V;
  _st_within?: V;
  _st_distance?: V;
  _st_3d_distance?: V;
  _st_covers?: V;
  _st_overlaps?: V;
  _st_touches?: V;
  _st_crosses?: V;
  _st_disjoint?: V;
  _st_equals?: V;
  _st_d_within?: V;

  // PostGIS — negated spatial operators
  _st_nintersects?: V;
  _st_ncontains?: V;
  _st_nwithin?: V;
  _st_ncovers?: V;
  _st_noverlaps?: V;
  _st_ntouches?: V;
  _st_ncrosses?: V;
  _st_ndisjoint?: V;
  _st_nequals?: V;
  _st_d_nwithin?: V;
}

export type WhereFilter<T = Record<string, unknown>> = {
  [K in keyof T]?: ColumnFilter<T[K]>;
} & {
  _and?: WhereFilter<T>[];
  _or?: WhereFilter<T>[];
  _not?: WhereFilter<T>;
};

export type SelectClause<T = Record<string, unknown>> = {
  [K in keyof T]?: boolean;
};

export type OrderByClause<T = Record<string, unknown>> = {
  [K in keyof T]?: SortDirection;
};

export type IncludeClause = Record<string, boolean | Record<string, unknown>>;

export interface FindManyParams<T = Record<string, unknown>> {
  where?: WhereFilter<T>;
  select?: SelectClause<T>;
  orderBy?: OrderByClause<T>;
  include?: IncludeClause;
  groupBy?: (keyof T & string)[];
  distinct?: (keyof T & string)[];
  limit?: number;
  offset?: number;
  page?: number;
  paginate?: boolean;
  noCache?: boolean;
}

export interface FindOneParams<T = Record<string, unknown>> {
  where?: WhereFilter<T>;
  select?: SelectClause<T>;
  include?: IncludeClause;
  noCache?: boolean;
}

export interface AggregateParams<T = Record<string, unknown>> {
  where?: WhereFilter<T>;
  groupBy?: (keyof T & string)[];
  _count?: boolean | Partial<Record<keyof T & string, boolean>>;
  _min?: Partial<Record<keyof T & string, boolean>>;
  _max?: Partial<Record<keyof T & string, boolean>>;
  _sum?: Partial<Record<keyof T & string, boolean>>;
  _avg?: Partial<Record<keyof T & string, boolean>>;
}

export interface UpdateParams<T = Record<string, unknown>> {
  where?: WhereFilter<T>;
}

export interface DeleteParams<T = Record<string, unknown>> {
  where?: WhereFilter<T>;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ─── Transaction Types ────────────────────────────────────────────────────────

export interface TransactionFindMany {
  action: "findMany";
  schema: string;
  table: string;
  query?: FindManyParams;
}

export interface TransactionFindOne {
  action: "findOne";
  schema: string;
  table: string;
  query?: FindOneParams;
}

export interface TransactionAggregate {
  action: "aggregate";
  schema: string;
  table: string;
  query?: AggregateParams;
}

export interface TransactionCreateOne {
  action: "createOne";
  schema: string;
  table: string;
  data: Record<string, unknown>;
}

export interface TransactionCreateMany {
  action: "createMany";
  schema: string;
  table: string;
  data: Record<string, unknown>[];
}

export interface TransactionUpdateOne {
  action: "updateOne";
  schema: string;
  table: string;
  update: Record<string, unknown>;
  where?: WhereFilter;
}

export interface TransactionUpdateMany {
  action: "updateMany";
  schema: string;
  table: string;
  update: Record<string, unknown>;
  where?: WhereFilter;
}

export interface TransactionDeleteOne {
  action: "deleteOne";
  schema: string;
  table: string;
  where?: WhereFilter;
}

export interface TransactionDeleteMany {
  action: "deleteMany";
  schema: string;
  table: string;
  where?: WhereFilter;
}

export type TransactionOperation =
  | TransactionFindMany
  | TransactionFindOne
  | TransactionAggregate
  | TransactionCreateOne
  | TransactionCreateMany
  | TransactionUpdateOne
  | TransactionUpdateMany
  | TransactionDeleteOne
  | TransactionDeleteMany;

export interface TransactionResult<T = unknown> {
  action: string;
  schema: string;
  table: string;
  result: T;
}

// ─── Domain Types ─────────────────────────────────────────────────────────────

export interface User {
  id?: string;
  email?: string;
  username?: string;
  phone?: string;
  first_name?: string;
  last_name?: string;
  avatar?: string;
  blocked?: boolean;
  role_id?: string;
  verified?: boolean;
  last_login_at?: string;
  created_at?: string;
  updated_at?: string;
  meta?: Record<string, unknown>;
  role?: Role;
}

export interface AccessControlEntity {
  type: string;
  actions: Record<string, unknown>;
}

export interface EntityPermissions {
  columns?: string[];
  ownership?: {
    enabled?: boolean;
    columns?: string[];
    columnToUserFieldMapper?: Record<string, string>;
  };
  preConditions?: { where?: Record<string, unknown>; input?: unknown };
}

export type ApiAction =
  | "aggregate"
  | "findMany"
  | "findOne"
  | "createOne"
  | "createMany"
  | "updateOne"
  | "updateMany"
  | "deleteOne"
  | "deleteMany";

export interface RolePermissions {
  accessControl: AccessControlEntity[];
  entities: Record<
    string,
    Record<string, Partial<Record<ApiAction, EntityPermissions>>>
  >;
}

export interface Role {
  id: string;
  name: string;
  is_default?: boolean;
  description?: string;
  permissions: RolePermissions;
  created_at?: string;
  updated_at?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse extends AuthTokens {
  user?: User;
}

export interface LoginRequest {
  identity: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  username?: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
}

export interface ApiKey {
  id: string;
  api_key: string;
  enabled: boolean;
  meta: Record<string, unknown>;
  role_id: string;
  role: Role;
  created_at: string;
  updated_at: string;
}

export type WebhookEvent =
  | "findMany"
  | "findOne"
  | "createMany"
  | "createOne"
  | "updateMany"
  | "updateOne"
  | "deleteOne"
  | "deleteMany"
  | "aggregate";

export interface Webhook {
  id: string;
  database_schema: string;
  database_table: string;
  endpoint: string;
  events: WebhookEvent[];
  type: "pre_exec" | "post_exec";
  forward_auth_headers: boolean;
  graphql: boolean;
  rest: boolean;
  meta: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface DataTrigger {
  id: string;
  database_schema: string;
  database_table: string;
  events: ApiAction[];
  graphql: boolean;
  rest: boolean;
  meta: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface TableSetting {
  id: string;
  database_schema: string;
  database_table: string;
  meta: Record<string, unknown>;
  settings: {
    cache?: { disabled?: boolean; ttl?: number };
    pagination?: {
      disabled?: boolean;
      maxLimit?: number;
      defaultLimit?: number;
    };
  };
  created_at: string;
  updated_at: string;
}

export interface Relation {
  id: string;
  alias: string;
  from_schema: string;
  from_table: string;
  to_table: string;
  from_column: string[];
  to_column: string[];
  type: "object" | "array";
  to_schema?: string;
  where?: unknown;
  created_at: string;
  updated_at: string;
  meta: Record<string, unknown>;
}

export type DatasourceType =
  | "postgres"
  | "mysql"
  | "mssql"
  | "oracle"
  | "mongodb"
  | "api"
  | "csv"
  | "excel"
  | "json"
  | "xml";

export interface Datasource {
  id?: string;
  database_schema: string;
  database_table: string;
  name: string;
  is_public: boolean;
  type: DatasourceType;
  settings: Record<string, unknown>;
  meta: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface FileLibrary {
  id: string;
  name: string;
  is_public: boolean;
  description: string | null;
  storage_config: Record<string, unknown>;
  created_at: string;
  updated_at: string;
  meta: Record<string, unknown>;
}

export interface FileLibraryFile {
  id: string;
  filename: string;
  originalname: string;
  mimetype: string;
  file_size: number;
  file_extension: string;
  file_library_id: string;
  is_public: boolean;
  parent_id: string;
  created_at: string;
  updated_at: string;
  meta: Record<string, unknown>;
}

export type SettingValueType =
  | "number"
  | "string"
  | "boolean"
  | "object"
  | "array";

export interface EngineSetting {
  id: string;
  key: string;
  config: { type: SettingValueType; value: unknown };
  description: string;
  is_editable: boolean;
  is_deletable: boolean;
  created_at: string;
  updated_at: string;
  meta: Record<string, unknown>;
}

export interface AuthProvider {
  id: string;
  name: string;
  type: string;
  enabled: boolean;
  config: Record<string, unknown>;
  meta: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

// ─── Database Types ───────────────────────────────────────────────────────────

export interface DatabaseColumn {
  name: string;
  type: string;
  nullable: boolean;
  isArray: boolean;
}

export interface DatabaseIndex {
  index_name: string;
  index_definition: string;
  index_type: string;
  is_unique: boolean;
  is_primary: boolean;
  indexed_columns: string[];
}

export interface DatabaseForeignKey {
  fk_name: string;
  column_table: string;
  column_names: string[];
  referenced_schema: string;
  referenced_table: string;
  referenced_columns: string[];
  on_update?: string;
  on_delete?: string;
}

export interface DatabaseTable {
  table: string;
  columns: DatabaseColumn[];
  indexes: DatabaseIndex[];
  foreignKeys: DatabaseForeignKey[];
}

export interface DatabaseSchema {
  schema: string;
  tables: DatabaseTable[];
}

export interface CreateColumnOptions {
  name: string;
  type: string;
  nullable?: boolean;
  defaultValue?: string;
  unique?: boolean;
  primary?: boolean;
  check?: string | string[];
  length?: number;
}

// ─── Client Config ────────────────────────────────────────────────────────────

export interface NodegresClientOptions {
  /** Base URL of the Nodegres API (e.g. "http://localhost:8000/api") */
  baseUrl: string;
  /** Bearer token for authentication */
  token?: string;
  /** API key for authentication (sent as x-api-key header) */
  apiKey?: string;
  /** Called on 401; return a new token or null to stop retrying */
  onTokenRefresh?: () => Promise<string | null>;
  /** Additional headers included on every request */
  headers?: Record<string, string>;
}
