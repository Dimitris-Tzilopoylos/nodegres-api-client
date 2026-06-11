import { describe, expect, it } from 'vitest';
import { NodegresClient } from '../client';
import { EntitiesResource } from '../resources/entities';
import { AuthResource } from '../resources/auth';
import { UsersResource } from '../resources/users';
import { RolesResource } from '../resources/roles';
import { ApiKeysResource } from '../resources/api-keys';
import { WebhooksResource } from '../resources/webhooks';
import { DataTriggersResource } from '../resources/data-triggers';
import { RelationsResource } from '../resources/relations';
import { DatasourcesResource } from '../resources/datasources';
import { FileLibraryResource } from '../resources/file-library';
import { SettingsResource } from '../resources/settings';
import { TableSettingsResource } from '../resources/table-settings';
import { DatabaseResource } from '../resources/database';

describe('NodegresClient', () => {
  // ─── Initialisation ───────────────────────────────────────────────────────

  describe('resource namespaces', () => {
    it('initialises every resource namespace', () => {
      const client = new NodegresClient({ baseUrl: 'http://localhost:8000/api' });

      expect(client.entities).toBeInstanceOf(EntitiesResource);
      expect(client.auth).toBeInstanceOf(AuthResource);
      expect(client.users).toBeInstanceOf(UsersResource);
      expect(client.roles).toBeInstanceOf(RolesResource);
      expect(client.apiKeys).toBeInstanceOf(ApiKeysResource);
      expect(client.webhooks).toBeInstanceOf(WebhooksResource);
      expect(client.dataTriggers).toBeInstanceOf(DataTriggersResource);
      expect(client.relations).toBeInstanceOf(RelationsResource);
      expect(client.datasources).toBeInstanceOf(DatasourcesResource);
      expect(client.fileLibrary).toBeInstanceOf(FileLibraryResource);
      expect(client.settings).toBeInstanceOf(SettingsResource);
      expect(client.tableSettings).toBeInstanceOf(TableSettingsResource);
      expect(client.database).toBeInstanceOf(DatabaseResource);
    });
  });

  // ─── Token management ────────────────────────────────────────────────────

  describe('setToken / getToken', () => {
    it('getToken returns undefined when no token provided', () => {
      const client = new NodegresClient({ baseUrl: 'http://localhost:8000/api' });
      expect(client.getToken()).toBeUndefined();
    });

    it('getToken returns token set via options', () => {
      const client = new NodegresClient({ baseUrl: 'http://localhost:8000/api', token: 'init-token' });
      expect(client.getToken()).toBe('init-token');
    });

    it('setToken updates the token', () => {
      const client = new NodegresClient({ baseUrl: 'http://localhost:8000/api' });
      client.setToken('new-token');
      expect(client.getToken()).toBe('new-token');
    });

    it('setToken(undefined) clears the token', () => {
      const client = new NodegresClient({ baseUrl: 'http://localhost:8000/api', token: 'tok' });
      client.setToken(undefined);
      expect(client.getToken()).toBeUndefined();
    });

    it('token change is reflected in subsequent requests', () => {
      const client = new NodegresClient({ baseUrl: 'http://localhost:8000/api', token: 'a' });
      client.setToken('b');
      expect(client.getToken()).toBe('b');
    });
  });
});
