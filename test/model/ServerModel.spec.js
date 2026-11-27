import '../setup.js';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeServerPayload, isServerComplete } from '../../src/utils/validation.js';
import { initialMockServers } from '../../src/services/mockData.js';

describe('ServerModel Specification (OpenAPI Schema Conformity)', () => {
  it('TC-MODEL-01: Server schema must only contain the 4 specification properties', () => {
    // Spec: /spec/InitialData/Domain/Schema/openApiSpec/informationStructure.yaml lines 246-275
    // Exactly 4 fields: server-label, user-name, password, ssh-key
    const rawInput = {
      serverLabel: 'SFTP_Repo_01',
      userName: 'fw_admin',
      password: 'StrongPassword123!',
      sshKey: 'ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQ...',
      // Legacy fields ported mistakenly from _BackupAndRestore:
      destinationUrl: 'sftp://10.244.18.25:22/firmware',
      retentionPeriod: 30,
    };

    const sanitized = sanitizeServerPayload(rawInput);

    // Verify 4 spec properties exist
    assert.equal(sanitized['server-label'], 'SFTP_Repo_01');
    assert.equal(sanitized['user-name'], 'fw_admin');
    assert.equal(sanitized['password'], 'StrongPassword123!');
    assert.equal(sanitized['ssh-key'], 'ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQ...');

    // Verify extra properties are stripped
    assert.equal(sanitized['destination-url'], undefined);
    assert.equal(sanitized['destinationUrl'], undefined);
    assert.equal(sanitized['retention-period'], undefined);
    assert.equal(sanitized['retentionPeriod'], undefined);

    const keys = Object.keys(sanitized);
    assert.equal(keys.length, 4);
  });

  it('TC-MODEL-02: Initial mock dataset contains no destination-url or retention-period', () => {
    assert.ok(Array.isArray(initialMockServers));
    assert.ok(initialMockServers.length >= 3);

    initialMockServers.forEach((server) => {
      assert.ok(server['server-label'], 'server-label must be present');
      assert.equal(server['destination-url'], undefined, 'destination-url must not be present');
      assert.equal(server['retention-period'], undefined, 'retention-period must not be present');
      assert.equal(server['host'], undefined, 'host must not be present');
      assert.equal(server['retention'], undefined, 'retention must not be present');
    });
  });

  it('TC-MODEL-03: Zero Mojibake check in passwords and labels', () => {
    initialMockServers.forEach((server) => {
      // Mojibake sequence Ã¢â‚¬Â¢ is CP1252 artifact for UTF-8 bullet
      assert.ok(!server['server-label'].includes('Ã¢â‚¬Â¢'), 'Label contains Mojibake');
      assert.ok(!server['password'].includes('Ã¢â‚¬Â¢'), 'Password contains Mojibake');
    });
  });

  it('TC-MODEL-04: Credential completeness helper accurately identifies incomplete servers', () => {
    // Complete with password
    assert.equal(isServerComplete({ password: 'secretpassword', sshKey: '' }), true);
    // Complete with SSH Key
    assert.equal(isServerComplete({ password: '', sshKey: 'ssh-rsa AAAA...' }), true);
    // Complete with both
    assert.equal(isServerComplete({ password: 'pass', sshKey: 'ssh-rsa AAAA...' }), true);
    // Incomplete when both are missing
    assert.equal(isServerComplete({ password: '', sshKey: '' }), false);
    assert.equal(isServerComplete({}), false);
    assert.equal(isServerComplete(null), false);
  });
});
