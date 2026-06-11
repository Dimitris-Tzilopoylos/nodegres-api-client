import { HttpClient } from './http';
import { ApiKeysResource } from './resources/api-keys';
import { AuthResource } from './resources/auth';
import { DatabaseResource } from './resources/database';
import { DataTriggersResource } from './resources/data-triggers';
import { DatasourcesResource } from './resources/datasources';
import { EntitiesResource } from './resources/entities';
import { FileLibraryResource } from './resources/file-library';
import { RelationsResource } from './resources/relations';
import { RolesResource } from './resources/roles';
import { SettingsResource } from './resources/settings';
import { TableSettingsResource } from './resources/table-settings';
import { UsersResource } from './resources/users';
import { WebhooksResource } from './resources/webhooks';
import type { NodegresClientOptions } from './types';

export class NodegresClient {
  private readonly http: HttpClient;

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

  constructor(options: NodegresClientOptions) {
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
  setToken(token: string | undefined): void {
    this.http.setToken(token);
  }

  /** Return the currently active Bearer token (if any). */
  getToken(): string | undefined {
    return this.http.getToken();
  }
}
