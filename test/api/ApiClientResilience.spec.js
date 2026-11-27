import '../setup.js';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { authUtils } from '../../src/utils/authUtils.js';

describe('ApiClientResilience Specification (openBackhaul Interceptors & Headers)', () => {
  it('TC-RESIL-01: Injects mandatory ONF SDN openBackhaul headers', () => {
    const headers = authUtils.getHeaders('server-configuration');

    assert.equal(headers['Content-Type'], 'application/json');
    assert.equal(headers['trace-indicator'], '1.0');
    assert.equal(headers['originator'], 'FirmWareManagementGui');
    assert.equal(headers['customer-journey'], 'server-configuration');
    assert.ok(headers['user']);

    // UUID v4 format verification: 8-4-4-4-12 hex format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    assert.ok(uuidRegex.test(headers['x-correlator']), `Correlator "${headers['x-correlator']}" must be UUID v4`);
  });

  it('TC-RESIL-02: Each request generates a unique x-correlator for end-to-end tracing', () => {
    const h1 = authUtils.getHeaders('server-1');
    const h2 = authUtils.getHeaders('server-2');
    assert.notEqual(h1['x-correlator'], h2['x-correlator'], 'x-correlator must be unique per request');
  });

  it('TC-RESIL-03: Session credentials manage auth token and basic auth header', () => {
    authUtils.saveCredentials('test_user', 'test_password');
    const creds = authUtils.getCredentials();
    assert.equal(creds.user, 'test_user');
    assert.ok(creds.token);

    const headers = authUtils.getHeaders('journey-auth');
    assert.ok(headers['Authorization']);
    assert.ok(headers['Authorization'].startsWith('Basic '));

    authUtils.clearAuth();
    const cleared = authUtils.getCredentials();
    assert.equal(cleared.token, null);
  });
});
