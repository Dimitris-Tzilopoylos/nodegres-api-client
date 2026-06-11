type SortDirection = "asc" | "desc" | "asc_nulls_first" | "asc_nulls_last" | "desc_nulls_first" | "desc_nulls_last";
interface ColumnFilter<V = unknown> {
    _eq?: V;
    _neq?: V;
    _lt?: V;
    _lte?: V;
    _gt?: V;
    _gte?: V;
    _between?: [V, V];
    _nbetween?: [V, V];
    _is?: V | null;
    _is_not?: V | null;
    _in?: V[];
    _nin?: V[];
    _like?: string;
    _ilike?: string;
    _nlike?: string;
    _nilike?: string;
    _any?: V;
    _nany?: V;
    _all?: V;
    _contains?: V;
    _contained_in?: V;
    _key_exists?: string;
    _key_exists_any?: string[];
    _key_exists_all?: string[];
    _in_array?: V;
    _nin_array?: V;
    _text_search?: string;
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
type WhereFilter<T = Record<string, unknown>> = {
    [K in keyof T]?: ColumnFilter<T[K]>;
} & {
    _and?: WhereFilter<T>[];
    _or?: WhereFilter<T>[];
    _not?: WhereFilter<T>;
};
type SelectClause<T = Record<string, unknown>> = {
    [K in keyof T]?: boolean;
};
type OrderByClause<T = Record<string, unknown>> = {
    [K in keyof T]?: SortDirection;
};
type IncludeClause = Record<string, boolean | Record<string, unknown>>;
interface FindManyParams<T = Record<string, unknown>> {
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
interface FindOneParams<T = Record<string, unknown>> {
    where?: WhereFilter<T>;
    select?: SelectClause<T>;
    include?: IncludeClause;
    noCache?: boolean;
}
interface AggregateParams<T = Record<string, unknown>> {
    where?: WhereFilter<T>;
    groupBy?: (keyof T & string)[];
    _count?: boolean | Partial<Record<keyof T & string, boolean>>;
    _min?: Partial<Record<keyof T & string, boolean>>;
    _max?: Partial<Record<keyof T & string, boolean>>;
    _sum?: Partial<Record<keyof T & string, boolean>>;
    _avg?: Partial<Record<keyof T & string, boolean>>;
}
interface UpdateParams<T = Record<string, unknown>> {
    where?: WhereFilter<T>;
}
interface DeleteParams<T = Record<string, unknown>> {
    where?: WhereFilter<T>;
}
interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}
interface TransactionFindMany {
    action: "findMany";
    schema: string;
    table: string;
    query?: FindManyParams;
}
interface TransactionFindOne {
    action: "findOne";
    schema: string;
    table: string;
    query?: FindOneParams;
}
interface TransactionAggregate {
    action: "aggregate";
    schema: string;
    table: string;
    query?: AggregateParams;
}
interface TransactionCreateOne {
    action: "createOne";
    schema: string;
    table: string;
    data: Record<string, unknown>;
}
interface TransactionCreateMany {
    action: "createMany";
    schema: string;
    table: string;
    data: Record<string, unknown>[];
}
interface TransactionUpdateOne {
    action: "updateOne";
    schema: string;
    table: string;
    update: Record<string, unknown>;
    where?: WhereFilter;
}
interface TransactionUpdateMany {
    action: "updateMany";
    schema: string;
    table: string;
    update: Record<string, unknown>;
    where?: WhereFilter;
}
interface TransactionDeleteOne {
    action: "deleteOne";
    schema: string;
    table: string;
    where?: WhereFilter;
}
interface TransactionDeleteMany {
    action: "deleteMany";
    schema: string;
    table: string;
    where?: WhereFilter;
}
type TransactionOperation = TransactionFindMany | TransactionFindOne | TransactionAggregate | TransactionCreateOne | TransactionCreateMany | TransactionUpdateOne | TransactionUpdateMany | TransactionDeleteOne | TransactionDeleteMany;
interface TransactionResult<T = unknown> {
    action: string;
    schema: string;
    table: string;
    result: T;
}
interface User {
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
interface AccessControlEntity {
    type: string;
    actions: Record<string, unknown>;
}
interface EntityPermissions {
    columns?: string[];
    ownership?: {
        enabled?: boolean;
        columns?: string[];
        columnToUserFieldMapper?: Record<string, string>;
    };
    preConditions?: {
        where?: Record<string, unknown>;
        input?: unknown;
    };
}
type ApiAction = "aggregate" | "findMany" | "findOne" | "createOne" | "createMany" | "updateOne" | "updateMany" | "deleteOne" | "deleteMany";
interface RolePermissions {
    accessControl: AccessControlEntity[];
    entities: Record<string, Record<string, Partial<Record<ApiAction, EntityPermissions>>>>;
}
interface Role {
    id: string;
    name: string;
    is_default?: boolean;
    description?: string;
    permissions: RolePermissions;
    created_at?: string;
    updated_at?: string;
}
interface AuthTokens {
    accessToken: string;
    refreshToken: string;
}
interface AuthResponse extends AuthTokens {
    user?: User;
}
interface LoginRequest {
    email: string;
    password: string;
}
interface RegisterRequest {
    email: string;
    password: string;
    username?: string;
    first_name?: string;
    last_name?: string;
    phone?: string;
}
interface ApiKey {
    id: string;
    api_key: string;
    enabled: boolean;
    meta: Record<string, unknown>;
    role_id: string;
    role: Role;
    created_at: string;
    updated_at: string;
}
type WebhookEvent = "findMany" | "findOne" | "createMany" | "createOne" | "updateMany" | "updateOne" | "deleteOne" | "deleteMany" | "aggregate";
interface Webhook {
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
interface DataTrigger {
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
interface TableSetting {
    id: string;
    database_schema: string;
    database_table: string;
    meta: Record<string, unknown>;
    settings: {
        cache?: {
            disabled?: boolean;
            ttl?: number;
        };
        pagination?: {
            disabled?: boolean;
            maxLimit?: number;
            defaultLimit?: number;
        };
    };
    created_at: string;
    updated_at: string;
}
interface Relation {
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
type DatasourceType = "postgres" | "mysql" | "mssql" | "oracle" | "mongodb" | "api" | "csv" | "excel" | "json" | "xml";
interface Datasource {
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
interface FileLibrary {
    id: string;
    name: string;
    is_public: boolean;
    description: string | null;
    storage_config: Record<string, unknown>;
    created_at: string;
    updated_at: string;
    meta: Record<string, unknown>;
}
interface FileLibraryFile {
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
type SettingValueType = "number" | "string" | "boolean" | "object" | "array";
interface EngineSetting {
    id: string;
    key: string;
    config: {
        type: SettingValueType;
        value: unknown;
    };
    description: string;
    is_editable: boolean;
    is_deletable: boolean;
    created_at: string;
    updated_at: string;
    meta: Record<string, unknown>;
}
interface AuthProvider {
    id: string;
    name: string;
    type: string;
    enabled: boolean;
    config: Record<string, unknown>;
    meta: Record<string, unknown>;
    created_at: string;
    updated_at: string;
}
interface DatabaseColumn {
    name: string;
    type: string;
    nullable: boolean;
    isArray: boolean;
}
interface DatabaseIndex {
    index_name: string;
    index_definition: string;
    index_type: string;
    is_unique: boolean;
    is_primary: boolean;
    indexed_columns: string[];
}
interface DatabaseForeignKey {
    fk_name: string;
    column_table: string;
    column_names: string[];
    referenced_schema: string;
    referenced_table: string;
    referenced_columns: string[];
    on_update?: string;
    on_delete?: string;
}
interface DatabaseTable {
    table: string;
    columns: DatabaseColumn[];
    indexes: DatabaseIndex[];
    foreignKeys: DatabaseForeignKey[];
}
interface DatabaseSchema {
    schema: string;
    tables: DatabaseTable[];
}
interface CreateColumnOptions {
    name: string;
    type: string;
    nullable?: boolean;
    defaultValue?: string;
    unique?: boolean;
    primary?: boolean;
    check?: string | string[];
    length?: number;
}
interface NodegresClientOptions {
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

declare class NodegresHttpError extends Error {
    readonly status: number;
    readonly statusText: string;
    readonly body: unknown;
    constructor(status: number, statusText: string, body: unknown);
}
declare class HttpClient {
    private token;
    private readonly options;
    constructor(options: NodegresClientOptions);
    setToken(token: string | undefined): void;
    getToken(): string | undefined;
    private buildHeaders;
    private buildUrl;
    private parseResponse;
    private requestWithRefresh;
    get<T>(path: string, params?: Record<string, unknown>): Promise<T>;
    post<T>(path: string, body?: unknown, params?: Record<string, unknown>): Promise<T>;
    patch<T>(path: string, body?: unknown, params?: Record<string, unknown>): Promise<T>;
    put<T>(path: string, body?: unknown, params?: Record<string, unknown>): Promise<T>;
    delete<T>(path: string, params?: Record<string, unknown>, body?: unknown): Promise<T>;
    postFormData<T>(path: string, formData: FormData): Promise<T>;
}

declare class ApiKeysResource {
    private readonly http;
    constructor(http: HttpClient);
    findMany(params?: {
        where?: WhereFilter<ApiKey>;
    }): Promise<ApiKey[]>;
    create(data: {
        role_id?: string;
        enabled?: boolean;
        meta?: Record<string, unknown>;
    }): Promise<ApiKey>;
    update(apiKeyId: string, data: Partial<Omit<ApiKey, 'id' | 'api_key'>>): Promise<ApiKey>;
    delete(apiKeyId: string): Promise<ApiKey>;
}

declare class AuthResource {
    private readonly http;
    constructor(http: HttpClient);
    /** Login with email and password. Returns access + refresh tokens. */
    login(credentials: LoginRequest): Promise<AuthResponse>;
    /** Register a new user. */
    register(data: RegisterRequest): Promise<{
        message: string;
    }>;
    /** Refresh the access token using a refresh token. */
    refreshToken(refreshToken: string): Promise<AuthTokens>;
    /** Get the currently authenticated user. */
    me(): Promise<User>;
    /** Update the currently authenticated user's profile. */
    updateProfile(data: Partial<User>): Promise<{
        message: string;
    }>;
    /** Change the current user's password. */
    changePassword(data: {
        oldPassword: string;
        currentPassword: string;
        verifyPassword: string;
    }): Promise<{
        message: string;
    }>;
    getProviders(params?: Record<string, unknown>): Promise<AuthProvider[]>;
    createProvider(data: {
        name: string;
        type: string;
        enabled: boolean;
        config: Record<string, unknown>;
        meta?: Record<string, unknown>;
    }): Promise<AuthProvider>;
    updateProvider(providerId: string, data: Partial<{
        name: string;
        enabled: boolean;
        config: Record<string, unknown>;
        meta: Record<string, unknown>;
    }>): Promise<AuthProvider>;
    deleteProvider(providerId: string): Promise<AuthProvider>;
}

declare class DatabaseResource {
    private readonly http;
    constructor(http: HttpClient);
    getSchemas(): Promise<DatabaseSchema[]>;
    getSchemaTables(schema: string): Promise<string[]>;
    createSchema(schema: string): Promise<Record<string, unknown>>;
    dropSchema(schema: string): Promise<Record<string, unknown>>;
    getTable(schema: string, table: string): Promise<DatabaseTable>;
    createTable(schema: string, table: string, columns: CreateColumnOptions[]): Promise<Record<string, unknown>>;
    dropTable(schema: string, table: string): Promise<Record<string, unknown>>;
    getStats(): Promise<Record<string, unknown>>;
    executeSQL(sql: string, args?: unknown[]): Promise<Record<string, unknown>>;
    createColumn(schema: string, table: string, column: CreateColumnOptions): Promise<Record<string, unknown>>;
    renameColumn(schema: string, table: string, column: string, newColumnName: string): Promise<Record<string, unknown>>;
    dropColumn(schema: string, table: string, column: string): Promise<Record<string, unknown>>;
    setColumnNotNull(schema: string, table: string, column: string): Promise<Record<string, unknown>>;
    setColumnNull(schema: string, table: string, column: string): Promise<Record<string, unknown>>;
    setColumnDefault(schema: string, table: string, column: string, defaultValue: string): Promise<Record<string, unknown>>;
    dropColumnDefault(schema: string, table: string, column: string): Promise<Record<string, unknown>>;
    updateColumnConstraint(schema: string, table: string, column: string, constraint: Record<string, unknown>): Promise<Record<string, unknown>>;
    createIndex(options: {
        schema: string;
        table: string;
        columns: string[];
        type: string;
        name?: string;
        isPartial?: boolean;
        whereClause?: string;
    }): Promise<Record<string, unknown>>;
    dropIndex(options: {
        schema: string;
        table: string;
        columns?: string[];
        name?: string;
        type?: string;
    }): Promise<Record<string, unknown>>;
    createPrimaryKey(schema: string, table: string, columns: string[], name?: string): Promise<Record<string, unknown>>;
    dropPrimaryKey(schema: string, table: string, columns?: string[], name?: string): Promise<Record<string, unknown>>;
    createForeignKey(options: {
        schema: string;
        table: string;
        name: string;
        columns: string[];
        referencedSchema: string;
        referencedTable: string;
        referencedColumns: string[];
        onUpdate?: string;
        onDelete?: string;
    }): Promise<Record<string, unknown>>;
    dropForeignKey(options: {
        schema: string;
        table: string;
        name: string;
        columns: string[];
        referencedSchema: string;
        referencedTable: string;
        referencedColumns: string[];
        onUpdate?: string;
        onDelete?: string;
    }): Promise<Record<string, unknown>>;
    createUniqueConstraint(schema: string, table: string, columns: string[], name?: string): Promise<Record<string, unknown>>;
    dropUniqueConstraint(schema: string, table: string, columns?: string[], name?: string): Promise<Record<string, unknown>>;
}

declare class DataTriggersResource {
    private readonly http;
    constructor(http: HttpClient);
    findMany(params?: {
        where?: WhereFilter<DataTrigger>;
        limit?: number;
        offset?: number;
        page?: number;
    }): Promise<PaginatedResponse<DataTrigger> | DataTrigger[]>;
    create(data: {
        database_schema: string;
        database_table: string;
        events: ApiAction[];
        graphql?: boolean;
        rest?: boolean;
        meta?: Record<string, unknown>;
    }): Promise<DataTrigger>;
    update(id: string, data: Partial<Omit<DataTrigger, 'id'>>): Promise<DataTrigger>;
    delete(id: string): Promise<DataTrigger>;
}

declare class DatasourcesResource {
    private readonly http;
    constructor(http: HttpClient);
    findMany(params?: {
        where?: WhereFilter<Datasource>;
        limit?: number;
        offset?: number;
        page?: number;
    }): Promise<PaginatedResponse<Datasource> | Datasource[]>;
    findOne(params?: {
        where?: WhereFilter<Datasource>;
    }): Promise<Datasource>;
    aggregate(params?: Record<string, unknown>): Promise<Record<string, unknown>>;
    create(data: {
        name: string;
        database_schema: string;
        database_table: string;
        is_public: boolean;
        type: DatasourceType;
        settings: Record<string, unknown>;
        meta?: Record<string, unknown>;
    }): Promise<Datasource>;
    update(params: {
        where?: WhereFilter<Datasource>;
    }, data: Partial<Pick<Datasource, 'name' | 'is_public' | 'settings' | 'meta'>>): Promise<Datasource>;
    delete(params?: {
        where?: WhereFilter<Datasource>;
    }): Promise<Datasource>;
}

declare class EntitiesResource {
    private readonly http;
    constructor(http: HttpClient);
    /**
     * Fetch many records. Returns a paginated response when `paginate` is true
     * (the default), or a plain array when disabled.
     */
    findMany<T = Record<string, unknown>>(schema: string, table: string, params?: FindManyParams<T>): Promise<PaginatedResponse<T> | T[]>;
    /** Fetch a single record matching the given filters. */
    findOne<T = Record<string, unknown>>(schema: string, table: string, params?: FindOneParams<T>): Promise<T>;
    /** Run an aggregate query (count, sum, avg, min, max). */
    aggregate<T = Record<string, unknown>>(schema: string, table: string, params?: AggregateParams<T>): Promise<Record<string, unknown>>;
    /** Create a single record. */
    createOne<T = Record<string, unknown>>(schema: string, table: string, data: Partial<T>): Promise<T>;
    /** Create multiple records in one request. */
    createMany<T = Record<string, unknown>>(schema: string, table: string, data: Partial<T>[]): Promise<T[]>;
    /** Partially update a single record (PATCH). */
    updateOne<T = Record<string, unknown>>(schema: string, table: string, data: Partial<T>, params?: UpdateParams<T>): Promise<T>;
    /** Partially update multiple records (PATCH). */
    updateMany<T = Record<string, unknown>>(schema: string, table: string, data: Partial<T>[], params?: UpdateParams<T>): Promise<T[]>;
    /** Replace a single record (PUT). */
    replaceOne<T = Record<string, unknown>>(schema: string, table: string, data: Partial<T>, params?: UpdateParams<T>): Promise<T>;
    /** Replace multiple records (PUT). */
    replaceMany<T = Record<string, unknown>>(schema: string, table: string, data: Partial<T>[], params?: UpdateParams<T>): Promise<T[]>;
    /** Delete a single record matching the given filters. */
    deleteOne<T = Record<string, unknown>>(schema: string, table: string, params?: DeleteParams<T>): Promise<T>;
    /** Delete multiple records matching the given filters. */
    deleteMany<T = Record<string, unknown>>(schema: string, table: string, params?: DeleteParams<T>): Promise<T[]>;
    /**
     * Execute multiple operations in a single database transaction.
     * All operations succeed or all are rolled back.
     */
    transaction(operations: TransactionOperation[]): Promise<TransactionResult[]>;
}

declare class FileLibraryResource {
    private readonly http;
    constructor(http: HttpClient);
    findMany(params?: {
        where?: WhereFilter<FileLibrary>;
        limit?: number;
        offset?: number;
        page?: number;
    }): Promise<PaginatedResponse<FileLibrary> | FileLibrary[]>;
    findOne(params?: {
        where?: WhereFilter<FileLibrary>;
    }): Promise<FileLibrary>;
    create(data: {
        name: string;
        description?: string;
        storage_config: Record<string, unknown>;
        is_public: boolean;
        meta?: Record<string, unknown>;
    }): Promise<FileLibrary>;
    update(params: {
        where?: WhereFilter<FileLibrary>;
    }, data: Partial<Omit<FileLibrary, 'id' | 'created_at' | 'updated_at'>>): Promise<FileLibrary>;
    delete(params?: {
        where?: WhereFilter<FileLibrary>;
    }): Promise<FileLibrary>;
    /** Upload one or more files to a named library. */
    upload(libraryName: string, files: File | File[] | FileList): Promise<Record<string, unknown>>;
    findFiles(libraryName: string, params?: {
        where?: WhereFilter<FileLibraryFile>;
        limit?: number;
        offset?: number;
        page?: number;
    }): Promise<PaginatedResponse<FileLibraryFile> | FileLibraryFile[]>;
    findFile(libraryName: string, params?: {
        where?: WhereFilter<FileLibraryFile>;
    }): Promise<FileLibraryFile>;
    updateFile(libraryName: string, params: {
        where?: WhereFilter<FileLibraryFile>;
    }, data: Partial<Omit<FileLibraryFile, 'id' | 'created_at' | 'updated_at'>>): Promise<FileLibraryFile>;
    deleteFile(libraryName: string, params?: {
        where?: WhereFilter<FileLibraryFile>;
    }): Promise<FileLibraryFile>;
}

declare class RelationsResource {
    private readonly http;
    constructor(http: HttpClient);
    findMany(params?: {
        where?: WhereFilter<Relation>;
        limit?: number;
        offset?: number;
        page?: number;
    }): Promise<PaginatedResponse<Relation> | Relation[]>;
    findOne(params?: {
        where?: WhereFilter<Relation>;
    }): Promise<Relation>;
    create(data: {
        from_schema: string;
        from_table: string;
        from_column: string[];
        to_schema?: string;
        to_table: string;
        to_column: string[];
        alias: string;
        type: 'object' | 'array';
        meta?: Record<string, unknown>;
    }): Promise<Relation>;
    update(params: {
        where?: WhereFilter<Relation>;
    }, data: Partial<Omit<Relation, 'id'>>): Promise<Relation>;
    delete(params?: {
        where?: WhereFilter<Relation>;
    }): Promise<Relation>;
}

declare class RolesResource {
    private readonly http;
    constructor(http: HttpClient);
    findMany(params?: {
        where?: WhereFilter<Role>;
        limit?: number;
        offset?: number;
        page?: number;
    }): Promise<PaginatedResponse<Role> | Role[]>;
    create(data: {
        name: string;
        description?: string;
        is_default?: boolean;
        permissions: RolePermissions;
    }): Promise<Role>;
    update(roleId: string, data: Partial<Omit<Role, 'id'>>): Promise<Role>;
    delete(roleId: string): Promise<Role>;
}

declare class SettingsResource {
    private readonly http;
    constructor(http: HttpClient);
    findMany(params?: {
        where?: WhereFilter<EngineSetting>;
        limit?: number;
        offset?: number;
        page?: number;
    }): Promise<PaginatedResponse<EngineSetting> | EngineSetting[]>;
    findOne(params?: {
        where?: WhereFilter<EngineSetting>;
    }): Promise<EngineSetting>;
    create(data: {
        key: string;
        description?: string;
        is_editable?: boolean;
        is_deletable?: boolean;
        config: {
            type: SettingValueType;
            value: unknown;
        };
        meta?: Record<string, unknown>;
    }): Promise<EngineSetting>;
    update(params: {
        where?: WhereFilter<EngineSetting>;
    }, data: Partial<Pick<EngineSetting, 'description' | 'is_editable' | 'is_deletable' | 'config' | 'meta'>>): Promise<EngineSetting>;
    delete(params?: {
        where?: WhereFilter<EngineSetting>;
    }): Promise<EngineSetting>;
    /** Trigger a hot-reload of the engine configuration. */
    reloadEngine(): Promise<Record<string, unknown>>;
}

declare class TableSettingsResource {
    private readonly http;
    constructor(http: HttpClient);
    findMany(params?: {
        where?: WhereFilter<TableSetting>;
        limit?: number;
        offset?: number;
        page?: number;
    }): Promise<PaginatedResponse<TableSetting> | TableSetting[]>;
    findOne(params?: {
        where?: WhereFilter<TableSetting>;
    }): Promise<TableSetting>;
    create(data: {
        database_schema: string;
        database_table: string;
        settings: TableSetting['settings'];
        meta?: Record<string, unknown>;
    }): Promise<TableSetting>;
    update(params: {
        where?: WhereFilter<TableSetting>;
    }, data: Partial<Pick<TableSetting, 'settings' | 'meta'>>): Promise<TableSetting>;
    delete(params?: {
        where?: WhereFilter<TableSetting>;
    }): Promise<TableSetting>;
}

declare class UsersResource {
    private readonly http;
    constructor(http: HttpClient);
    findMany(params?: {
        where?: WhereFilter<User>;
        limit?: number;
        offset?: number;
        page?: number;
        orderBy?: Record<string, 'asc' | 'desc'>;
    }): Promise<PaginatedResponse<User> | User[]>;
    findOne(params?: {
        where?: WhereFilter<User>;
    }): Promise<User>;
    create(data: Partial<User> & {
        password?: string;
    }): Promise<User>;
    update(data: Partial<User> & {
        password?: string;
    }, params?: {
        where?: WhereFilter<User>;
    }): Promise<User>;
    delete(params?: {
        where?: WhereFilter<User>;
    }): Promise<User>;
}

declare class WebhooksResource {
    private readonly http;
    constructor(http: HttpClient);
    findMany(params?: {
        where?: WhereFilter<Webhook>;
        limit?: number;
        offset?: number;
        page?: number;
    }): Promise<PaginatedResponse<Webhook> | Webhook[]>;
    create(data: {
        database_schema: string;
        database_table: string;
        endpoint: string;
        events: WebhookEvent[];
        type: 'pre_exec' | 'post_exec';
        forward_auth_headers?: boolean;
        graphql?: boolean;
        rest?: boolean;
        meta?: Record<string, unknown>;
    }): Promise<Webhook>;
    update(webhookId: string, data: Partial<Omit<Webhook, 'id'>>): Promise<Webhook>;
    delete(webhookId: string): Promise<Webhook>;
}

declare class NodegresClient {
    private readonly http;
    /** Entity CRUD, aggregate, and transaction operations. */
    readonly entities: EntitiesResource;
    /** Authentication — login, register, token refresh, profile. */
    readonly auth: AuthResource;
    /** Engine user management. */
    readonly users: UsersResource;
    /** Role management. */
    readonly roles: RolesResource;
    /** API key management. */
    readonly apiKeys: ApiKeysResource;
    /** Webhook management. */
    readonly webhooks: WebhooksResource;
    /** Data trigger management. */
    readonly dataTriggers: DataTriggersResource;
    /** Relation (join alias) management. */
    readonly relations: RelationsResource;
    /** External datasource management. */
    readonly datasources: DatasourcesResource;
    /** File library management and uploads. */
    readonly fileLibrary: FileLibraryResource;
    /** Engine settings + reload. */
    readonly settings: SettingsResource;
    /** Per-table cache and pagination settings. */
    readonly tableSettings: TableSettingsResource;
    /** Database schema / table / column / constraint management. */
    readonly database: DatabaseResource;
    constructor(options: NodegresClientOptions);
    /** Set or replace the Bearer token used for authentication. */
    setToken(token: string | undefined): void;
    /** Return the currently active Bearer token (if any). */
    getToken(): string | undefined;
}

export { type AccessControlEntity, type AggregateParams, type ApiAction, type ApiKey, type AuthProvider, type AuthResponse, type AuthTokens, type ColumnFilter, type CreateColumnOptions, type DataTrigger, type DatabaseColumn, type DatabaseForeignKey, type DatabaseIndex, type DatabaseSchema, type DatabaseTable, type Datasource, type DatasourceType, type DeleteParams, type EngineSetting, type EntityPermissions, type FileLibrary, type FileLibraryFile, type FindManyParams, type FindOneParams, type IncludeClause, type LoginRequest, NodegresClient, type NodegresClientOptions, NodegresHttpError, type OrderByClause, type PaginatedResponse, type RegisterRequest, type Relation, type Role, type RolePermissions, type SelectClause, type SettingValueType, type SortDirection, type TableSetting, type TransactionAggregate, type TransactionCreateMany, type TransactionCreateOne, type TransactionDeleteMany, type TransactionDeleteOne, type TransactionFindMany, type TransactionFindOne, type TransactionOperation, type TransactionResult, type TransactionUpdateMany, type TransactionUpdateOne, type UpdateParams, type User, type Webhook, type WebhookEvent, type WhereFilter };
