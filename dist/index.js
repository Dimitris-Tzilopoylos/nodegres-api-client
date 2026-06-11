"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  NodegresClient: () => NodegresClient,
  NodegresHttpError: () => NodegresHttpError
});
module.exports = __toCommonJS(index_exports);

// src/http.ts
var import_qs = __toESM(require("qs"));
var NodegresHttpError = class extends Error {
  constructor(status, statusText, body) {
    super(`HTTP ${status} ${statusText}`);
    this.status = status;
    this.statusText = statusText;
    this.body = body;
    this.name = "NodegresHttpError";
  }
};
var HttpClient = class {
  constructor(options) {
    this.options = options;
    this.token = options.token;
  }
  setToken(token) {
    this.token = token;
  }
  getToken() {
    return this.token;
  }
  buildHeaders(extra) {
    const headers = {
      "Content-Type": "application/json",
      ...this.options.headers,
      ...extra
    };
    if (this.token) {
      headers["Authorization"] = `Bearer ${this.token}`;
    } else if (this.options.apiKey) {
      headers["x-api-key"] = this.options.apiKey;
    }
    return headers;
  }
  buildUrl(path, params) {
    const base = this.options.baseUrl.replace(/\/$/, "");
    const url = `${base}${path}`;
    if (!params || Object.keys(params).length === 0) return url;
    const query = import_qs.default.stringify(params, { encode: true, arrayFormat: "brackets", allowDots: false });
    return query ? `${url}?${query}` : url;
  }
  async parseResponse(res) {
    const contentType = res.headers.get("content-type") ?? "";
    const isJson = contentType.includes("application/json");
    const body = isJson ? await res.json() : await res.text();
    if (!res.ok) {
      throw new NodegresHttpError(res.status, res.statusText, body);
    }
    return body;
  }
  async requestWithRefresh(fn) {
    let res = await fn();
    if (res.status === 401 && this.options.onTokenRefresh) {
      const newToken = await this.options.onTokenRefresh();
      if (newToken) {
        this.setToken(newToken);
        res = await fn();
      }
    }
    return this.parseResponse(res);
  }
  async get(path, params) {
    return this.requestWithRefresh(
      () => fetch(this.buildUrl(path, params), {
        method: "GET",
        headers: this.buildHeaders()
      })
    );
  }
  async post(path, body, params) {
    return this.requestWithRefresh(
      () => fetch(this.buildUrl(path, params), {
        method: "POST",
        headers: this.buildHeaders(),
        body: body !== void 0 ? JSON.stringify(body) : void 0
      })
    );
  }
  async patch(path, body, params) {
    return this.requestWithRefresh(
      () => fetch(this.buildUrl(path, params), {
        method: "PATCH",
        headers: this.buildHeaders(),
        body: body !== void 0 ? JSON.stringify(body) : void 0
      })
    );
  }
  async put(path, body, params) {
    return this.requestWithRefresh(
      () => fetch(this.buildUrl(path, params), {
        method: "PUT",
        headers: this.buildHeaders(),
        body: body !== void 0 ? JSON.stringify(body) : void 0
      })
    );
  }
  async delete(path, params, body) {
    return this.requestWithRefresh(
      () => fetch(this.buildUrl(path, params), {
        method: "DELETE",
        headers: this.buildHeaders(),
        body: body !== void 0 ? JSON.stringify(body) : void 0
      })
    );
  }
  async postFormData(path, formData) {
    const headers = this.buildHeaders();
    delete headers["Content-Type"];
    return this.requestWithRefresh(
      () => fetch(this.buildUrl(path), {
        method: "POST",
        headers,
        body: formData
      })
    );
  }
};

// src/resources/api-keys.ts
var ApiKeysResource = class {
  constructor(http) {
    this.http = http;
  }
  async findMany(params) {
    return this.http.get("/api-keys/many", params);
  }
  async create(data) {
    return this.http.post("/api-keys/one", data);
  }
  async update(apiKeyId, data) {
    return this.http.patch("/api-keys/one", data, {
      where: { id: { _eq: apiKeyId } }
    });
  }
  async delete(apiKeyId) {
    return this.http.delete("/api-keys/one", {
      where: { id: { _eq: apiKeyId } }
    });
  }
};

// src/resources/auth.ts
var AuthResource = class {
  constructor(http) {
    this.http = http;
  }
  /** Login with email and password. Returns access + refresh tokens. */
  async login(credentials) {
    return this.http.post("/auth/login", credentials);
  }
  /** Register a new user. */
  async register(data) {
    return this.http.post("/auth/register", data);
  }
  /** Refresh the access token using a refresh token. */
  async refreshToken(refreshToken) {
    return this.http.post("/auth/refresh-token", { refreshToken });
  }
  /** Get the currently authenticated user. */
  async me() {
    return this.http.get("/auth/");
  }
  /** Update the currently authenticated user's profile. */
  async updateProfile(data) {
    return this.http.patch("/auth/", data);
  }
  /** Change the current user's password. */
  async changePassword(data) {
    return this.http.post("/auth/change-password", data);
  }
  // ─── Auth Providers ───────────────────────────────────────────────────────
  async getProviders(params) {
    return this.http.get("/auth/providers/many", params);
  }
  async createProvider(data) {
    return this.http.post("/auth/providers/one", data);
  }
  async updateProvider(providerId, data) {
    return this.http.patch("/auth/providers/one", data, {
      where: { id: { _eq: providerId } }
    });
  }
  async deleteProvider(providerId) {
    return this.http.delete("/auth/providers/one", {
      where: { id: { _eq: providerId } }
    });
  }
};

// src/resources/database.ts
var DatabaseResource = class {
  constructor(http) {
    this.http = http;
  }
  // ─── Schemas ──────────────────────────────────────────────────────────────
  async getSchemas() {
    return this.http.get("/database/schemas");
  }
  async getSchemaTables(schema) {
    return this.http.get(`/database/schemas/${encodeURIComponent(schema)}/tables`);
  }
  async createSchema(schema) {
    return this.http.post("/database/schema", { schema });
  }
  async dropSchema(schema) {
    return this.http.delete("/database/schema", void 0, { schema });
  }
  // ─── Tables ───────────────────────────────────────────────────────────────
  async getTable(schema, table) {
    return this.http.get(
      `/database/schemas/${encodeURIComponent(schema)}/tables/${encodeURIComponent(table)}`
    );
  }
  async createTable(schema, table, columns) {
    return this.http.post("/database/table", { schema, table, columns });
  }
  async dropTable(schema, table) {
    return this.http.delete("/database/table", void 0, { schema, table });
  }
  async getStats() {
    return this.http.get("/database/stats");
  }
  // ─── SQL ─────────────────────────────────────────────────────────────────
  async executeSQL(sql, args) {
    return this.http.post("/database/sql", { sql, args });
  }
  // ─── Columns ─────────────────────────────────────────────────────────────
  async createColumn(schema, table, column) {
    return this.http.post("/database/column", { schema, table, column });
  }
  async renameColumn(schema, table, column, newColumnName) {
    return this.http.patch("/database/column", { schema, table, column, newColumnName });
  }
  async dropColumn(schema, table, column) {
    return this.http.delete("/database/column", void 0, { schema, table, column });
  }
  async setColumnNotNull(schema, table, column) {
    return this.http.patch("/database/column/not-null", { schema, table, column });
  }
  async setColumnNull(schema, table, column) {
    return this.http.patch("/database/column/null", { schema, table, column });
  }
  async setColumnDefault(schema, table, column, defaultValue) {
    return this.http.patch("/database/column/default", {
      schema,
      table,
      column,
      defaultValue
    });
  }
  async dropColumnDefault(schema, table, column) {
    return this.http.delete("/database/column/default", void 0, { schema, table, column });
  }
  async updateColumnConstraint(schema, table, column, constraint) {
    return this.http.patch("/database/column-constraint", {
      schema,
      table,
      column,
      constraint
    });
  }
  // ─── Indexes ─────────────────────────────────────────────────────────────
  async createIndex(options) {
    const { schema, table, columns, type, name, isPartial, whereClause } = options;
    const payload = { schema, table, columns, type, name, isPartial: isPartial ?? false };
    if (isPartial && whereClause) payload.sql = whereClause;
    return this.http.post("/database/index", payload);
  }
  async dropIndex(options) {
    return this.http.delete("/database/index", void 0, options);
  }
  // ─── Constraints ─────────────────────────────────────────────────────────
  async createPrimaryKey(schema, table, columns, name) {
    return this.http.post("/database/primary-key", { schema, table, columns, name });
  }
  async dropPrimaryKey(schema, table, columns, name) {
    return this.http.delete("/database/primary-key", void 0, {
      schema,
      table,
      columns,
      name
    });
  }
  async createForeignKey(options) {
    return this.http.post("/database/foreign-key", options);
  }
  async dropForeignKey(options) {
    return this.http.delete("/database/foreign-key", void 0, options);
  }
  async createUniqueConstraint(schema, table, columns, name) {
    return this.http.post("/database/unique-constraint", {
      schema,
      table,
      columns,
      name
    });
  }
  async dropUniqueConstraint(schema, table, columns, name) {
    return this.http.delete("/database/unique-constraint", void 0, {
      schema,
      table,
      columns,
      name
    });
  }
};

// src/resources/data-triggers.ts
var DataTriggersResource = class {
  constructor(http) {
    this.http = http;
  }
  async findMany(params) {
    return this.http.get(
      "/data-triggers/many",
      params
    );
  }
  async create(data) {
    return this.http.post("/data-triggers/one", data);
  }
  async update(id, data) {
    return this.http.patch("/data-triggers/one", data, {
      where: { id: { _eq: id } }
    });
  }
  async delete(id) {
    return this.http.delete("/data-triggers/one", {
      where: { id: { _eq: id } }
    });
  }
};

// src/resources/datasources.ts
var DatasourcesResource = class {
  constructor(http) {
    this.http = http;
  }
  async findMany(params) {
    return this.http.get(
      "/datasources/many",
      params
    );
  }
  async findOne(params) {
    return this.http.get("/datasources/one", params);
  }
  async aggregate(params) {
    return this.http.get("/datasources/aggregate", params);
  }
  async create(data) {
    return this.http.post("/datasources/one", data);
  }
  async update(params, data) {
    return this.http.patch("/datasources/one", data, params);
  }
  async delete(params) {
    return this.http.delete("/datasources/one", params);
  }
};

// src/resources/entities.ts
var EntitiesResource = class {
  constructor(http) {
    this.http = http;
  }
  /**
   * Fetch many records. Returns a paginated response when `paginate` is true
   * (the default), or a plain array when disabled.
   */
  async findMany(schema, table, params) {
    return this.http.get(
      `/entities/${schema}/${table}/many`,
      params
    );
  }
  /** Fetch a single record matching the given filters. */
  async findOne(schema, table, params) {
    return this.http.get(
      `/entities/${schema}/${table}/one`,
      params
    );
  }
  /** Run an aggregate query (count, sum, avg, min, max). */
  async aggregate(schema, table, params) {
    return this.http.get(
      `/entities/${schema}/${table}/aggregate`,
      params
    );
  }
  /** Create a single record. */
  async createOne(schema, table, data) {
    return this.http.post(`/entities/${schema}/${table}/one`, data);
  }
  /** Create multiple records in one request. */
  async createMany(schema, table, data) {
    return this.http.post(`/entities/${schema}/${table}/many`, data);
  }
  /** Partially update a single record (PATCH). */
  async updateOne(schema, table, data, params) {
    return this.http.patch(
      `/entities/${schema}/${table}/one`,
      data,
      params
    );
  }
  /** Partially update multiple records (PATCH). */
  async updateMany(schema, table, data, params) {
    return this.http.patch(
      `/entities/${schema}/${table}/many`,
      data,
      params
    );
  }
  /** Replace a single record (PUT). */
  async replaceOne(schema, table, data, params) {
    return this.http.put(
      `/entities/${schema}/${table}/one`,
      data,
      params
    );
  }
  /** Replace multiple records (PUT). */
  async replaceMany(schema, table, data, params) {
    return this.http.put(
      `/entities/${schema}/${table}/many`,
      data,
      params
    );
  }
  /** Delete a single record matching the given filters. */
  async deleteOne(schema, table, params) {
    return this.http.delete(
      `/entities/${schema}/${table}/one`,
      params
    );
  }
  /** Delete multiple records matching the given filters. */
  async deleteMany(schema, table, params) {
    return this.http.delete(
      `/entities/${schema}/${table}/many`,
      params
    );
  }
  /**
   * Execute multiple operations in a single database transaction.
   * All operations succeed or all are rolled back.
   */
  async transaction(operations) {
    return this.http.post("/entities/transaction", operations);
  }
};

// src/resources/file-library.ts
var FileLibraryResource = class {
  constructor(http) {
    this.http = http;
  }
  // ─── Libraries ────────────────────────────────────────────────────────────
  async findMany(params) {
    return this.http.get(
      "/file-library/many",
      params
    );
  }
  async findOne(params) {
    return this.http.get("/file-library/one", params);
  }
  async create(data) {
    return this.http.post("/file-library/one", data);
  }
  async update(params, data) {
    return this.http.patch("/file-library/one", data, params);
  }
  async delete(params) {
    return this.http.delete("/file-library/one", params);
  }
  // ─── Files ────────────────────────────────────────────────────────────────
  /** Upload one or more files to a named library. */
  async upload(libraryName, files) {
    const formData = new FormData();
    const fileArray = files instanceof FileList ? Array.from(files) : Array.isArray(files) ? files : [files];
    fileArray.forEach((f) => formData.append("files", f));
    return this.http.postFormData(`/file-library/${libraryName}/upload`, formData);
  }
  async findFiles(libraryName, params) {
    return this.http.get(
      `/file-library/${libraryName}/files/many`,
      params
    );
  }
  async findFile(libraryName, params) {
    return this.http.get(
      `/file-library/${libraryName}/files/one`,
      params
    );
  }
  async updateFile(libraryName, params, data) {
    return this.http.patch(
      `/file-library/${libraryName}/files/one`,
      data,
      params
    );
  }
  async deleteFile(libraryName, params) {
    return this.http.delete(
      `/file-library/${libraryName}/files/one`,
      params
    );
  }
};

// src/resources/relations.ts
var RelationsResource = class {
  constructor(http) {
    this.http = http;
  }
  async findMany(params) {
    return this.http.get(
      "/relations/many",
      params
    );
  }
  async findOne(params) {
    return this.http.get("/relations/one", params);
  }
  async create(data) {
    return this.http.post("/relations/one", data);
  }
  async update(params, data) {
    return this.http.patch("/relations/one", data, params);
  }
  async delete(params) {
    return this.http.delete("/relations/one", params);
  }
};

// src/resources/roles.ts
var RolesResource = class {
  constructor(http) {
    this.http = http;
  }
  async findMany(params) {
    return this.http.get("/roles/many", params);
  }
  async create(data) {
    return this.http.post("/roles/one", data);
  }
  async update(roleId, data) {
    return this.http.patch("/roles/one", data, {
      where: { id: { _eq: roleId } }
    });
  }
  async delete(roleId) {
    return this.http.delete("/roles/one", {
      where: { id: { _eq: roleId } }
    });
  }
};

// src/resources/settings.ts
var SettingsResource = class {
  constructor(http) {
    this.http = http;
  }
  async findMany(params) {
    return this.http.get(
      "/engine/settings/many",
      params
    );
  }
  async findOne(params) {
    return this.http.get("/engine/settings/one", params);
  }
  async create(data) {
    return this.http.post("/engine/settings/one", data);
  }
  async update(params, data) {
    return this.http.patch("/engine/settings/one", data, params);
  }
  async delete(params) {
    return this.http.delete("/engine/settings/one", params);
  }
  /** Trigger a hot-reload of the engine configuration. */
  async reloadEngine() {
    return this.http.post("/engine/reload");
  }
};

// src/resources/table-settings.ts
var TableSettingsResource = class {
  constructor(http) {
    this.http = http;
  }
  async findMany(params) {
    return this.http.get(
      "/table-settings/many",
      params
    );
  }
  async findOne(params) {
    return this.http.get("/table-settings/one", params);
  }
  async create(data) {
    return this.http.post("/table-settings/one", data);
  }
  async update(params, data) {
    return this.http.patch("/table-settings/one", data, params);
  }
  async delete(params) {
    return this.http.delete("/table-settings/one", params);
  }
};

// src/resources/users.ts
var UsersResource = class {
  constructor(http) {
    this.http = http;
  }
  async findMany(params) {
    return this.http.get("/users/many", params);
  }
  async findOne(params) {
    return this.http.get("/users/one", params);
  }
  async create(data) {
    return this.http.post("/users/one", data);
  }
  async update(data, params) {
    return this.http.patch("/users/one", data, params);
  }
  async delete(params) {
    return this.http.delete("/users/one", params);
  }
};

// src/resources/webhooks.ts
var WebhooksResource = class {
  constructor(http) {
    this.http = http;
  }
  async findMany(params) {
    return this.http.get("/webhooks/many", params);
  }
  async create(data) {
    return this.http.post("/webhooks/one", data);
  }
  async update(webhookId, data) {
    return this.http.patch("/webhooks/one", data, {
      where: { id: { _eq: webhookId } }
    });
  }
  async delete(webhookId) {
    return this.http.delete("/webhooks/one", {
      where: { id: { _eq: webhookId } }
    });
  }
};

// src/client.ts
var NodegresClient = class {
  constructor(options) {
    this.http = new HttpClient(options);
    this.entities = new EntitiesResource(this.http);
    this.auth = new AuthResource(this.http);
    this.users = new UsersResource(this.http);
    this.roles = new RolesResource(this.http);
    this.apiKeys = new ApiKeysResource(this.http);
    this.webhooks = new WebhooksResource(this.http);
    this.dataTriggers = new DataTriggersResource(this.http);
    this.relations = new RelationsResource(this.http);
    this.datasources = new DatasourcesResource(this.http);
    this.fileLibrary = new FileLibraryResource(this.http);
    this.settings = new SettingsResource(this.http);
    this.tableSettings = new TableSettingsResource(this.http);
    this.database = new DatabaseResource(this.http);
  }
  /** Set or replace the Bearer token used for authentication. */
  setToken(token) {
    this.http.setToken(token);
  }
  /** Return the currently active Bearer token (if any). */
  getToken() {
    return this.http.getToken();
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  NodegresClient,
  NodegresHttpError
});
