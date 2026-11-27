import '../setup.js';
import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { serverService, resetMockServers } from '../../src/services/serverService.js';

describe('ServerApi Specification (Sprint 1 Service Integration)', () => {
  beforeEach(() => {
    resetMockServers();
  });

  describe('US-LOT2-01: View File Server Repositories', () => {
    it('TC-LOT2-01-01: listExistingServers() retrieves all configured repositories (TELSDN-7066)', async () => {
      const servers = await serverService.listExistingServers();
      assert.ok(Array.isArray(servers));
      assert.ok(servers.length >= 3);

      const sftpRepo = servers.find((s) => s['server-label'] === 'SFTP_Repo_01');
      assert.ok(sftpRepo, 'SFTP_Repo_01 must be present');
      assert.equal(sftpRepo['user-name'], 'fw_admin');
      assert.equal(sftpRepo['is-complete'], true);
    });

    it('TC-LOT2-01-02: Returns payload strictly adhering to the 4 OpenAPI fields', async () => {
      const servers = await serverService.listExistingServers();
      servers.forEach((s) => {
        assert.ok(s['server-label']);
        // Verify deprecated fields are absent
        assert.equal(s['destination-url'], undefined);
        assert.equal(s['retention-period'], undefined);
      });
    });
  });

  describe('US-LOT2-02: Filter Incomplete Server Profiles', () => {
    it('TC-LOT2-02-01: listIncompleteServers() returns servers lacking credentials (TELSDN-7067)', async () => {
      const incomplete = await serverService.listIncompleteServers();
      assert.ok(Array.isArray(incomplete));
      assert.ok(incomplete.includes('SFTP_Backup_02'), 'SFTP_Backup_02 should be incomplete');
      assert.ok(!incomplete.includes('SFTP_Repo_01'), 'SFTP_Repo_01 is complete');
      assert.ok(!incomplete.includes('SFTP_Primary_DE'), 'SFTP_Primary_DE is complete');
    });
  });

  describe('US-LOT2-03: Register New File Server', () => {
    it('TC-LOT2-03-01: createServer() registers a new valid repository (TELSDN-7068)', async () => {
      const newServerData = {
        serverLabel: 'SFTP_Lab_09',
        userName: 'lab_tester',
        password: 'SecureLabPass2026!',
        sshKey: '',
      };

      const result = await serverService.createServer(newServerData);
      assert.ok(result);

      const servers = await serverService.listExistingServers();
      const created = servers.find((s) => s['server-label'] === 'SFTP_Lab_09');
      assert.ok(created, 'Newly created server must be in the list');
      assert.equal(created['user-name'], 'lab_tester');
      assert.equal(created['is-complete'], true);
    });
  });

  describe('US-LOT2-04: Enforce Unique Server Labels (Conflict 409)', () => {
    it('TC-LOT2-04-01: createServer() rejects duplicate server label with HTTP 409 (TELSDN-7163)', async () => {
      const duplicateData = {
        serverLabel: 'SFTP_Repo_01', // Already exists in mock dataset
        userName: 'another_user',
        password: 'SomePassword123!',
        sshKey: '',
      };

      await assert.rejects(
        async () => {
          await serverService.createServer(duplicateData);
        },
        (err) => {
          assert.equal(err.response?.status, 409);
          assert.ok(err.userMessage.includes('already exists in RunningDS'));
          return true;
        }
      );
    });
  });

  describe('US-LOT2-05: Update Server Credentials', () => {
    it('TC-LOT2-05-01: updateServer() rotates credentials and marks server Complete (TELSDN-7069)', async () => {
      // SFTP_Backup_02 was initially incomplete
      const updateData = {
        serverLabel: 'SFTP_Backup_02',
        userName: 'admin_backup_rotated',
        password: 'NewStrongPassword2026!',
        sshKey: 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI...',
      };

      const result = await serverService.updateServer(updateData);
      assert.ok(result);

      const servers = await serverService.listExistingServers();
      const updated = servers.find((s) => s['server-label'] === 'SFTP_Backup_02');
      assert.ok(updated);
      assert.equal(updated['user-name'], 'admin_backup_rotated');
      assert.equal(updated['is-complete'], true);

      // Verify it is no longer in the incomplete list
      const incomplete = await serverService.listIncompleteServers();
      assert.ok(!incomplete.includes('SFTP_Backup_02'));
    });

    it('TC-LOT2-05-02: updateServer() returns HTTP 404 if server does not exist (TELSDN-7165)', async () => {
      const nonExistentData = {
        serverLabel: 'NON_EXISTENT_SERVER',
        userName: 'ghost',
        password: 'ghostpassword123',
      };

      await assert.rejects(
        async () => {
          await serverService.updateServer(nonExistentData);
        },
        (err) => {
          assert.equal(err.response?.status, 404);
          assert.ok(err.userMessage.includes('not found in RunningDS'));
          return true;
        }
      );
    });
  });

  describe('US-LOT2-06 & US-LOT2-07: Server Deletion Protection & Deletion Flow', () => {
    it('TC-LOT2-06-01: deleteServer() blocks deletion with HTTP 463 when server is referenced by firmware package', async () => {
      // SFTP_Repo_01 is referenced by firmware resource V200R021C00
      await assert.rejects(
        async () => {
          await serverService.deleteServer('SFTP_Repo_01');
        },
        (err) => {
          assert.equal(err.response?.status, 463);
          assert.ok(err.userMessage.includes('referenced by FirmwareResource'));
          return true;
        }
      );
    });

    it('TC-LOT2-07-01: deleteServer() successfully removes unreferenced file server', async () => {
      // SFTP_Backup_02 has no referencing firmware package
      const result = await serverService.deleteServer('SFTP_Backup_02');
      assert.ok(result);

      const servers = await serverService.listExistingServers();
      assert.equal(servers.find((s) => s['server-label'] === 'SFTP_Backup_02'), undefined);
    });
  });
});
