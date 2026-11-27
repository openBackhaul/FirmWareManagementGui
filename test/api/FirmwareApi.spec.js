import '../setup.js';
import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { firmwareService, resetMockFirmware } from '../../src/services/firmwareService.js';

describe('FirmwareApi Specification (US-LOT2-08 Catalog Integration)', () => {
  beforeEach(() => {
    resetMockFirmware();
  });

  it('TC-LOT2-08-01: listExistingFirmwareResources() returns registered packages (TELSDN-7071)', async () => {
    const packages = await firmwareService.listExistingFirmwareResources();
    assert.ok(Array.isArray(packages));
    assert.ok(packages.length >= 4);

    const first = packages[0];
    assert.ok(first['firmware-resource-name']);
    assert.ok(first['firmware-resource-version']);
    assert.ok(first['server-label']);
    assert.ok(first['file-name']);
  });

  it('TC-LOT2-08-02: Package records link to valid file server labels', async () => {
    const packages = await firmwareService.listExistingFirmwareResources();
    const serverLabels = packages.map((p) => p['server-label']);

    // Ensure they point to realistic server labels
    assert.ok(serverLabels.includes('SFTP_Repo_01'));
    assert.ok(serverLabels.includes('SFTP_Primary_DE'));
  });

  it('TC-LOT2-08-03: createFirmwareResource() appends new package to catalog', async () => {
    const newPkg = {
      'firmware-resource-name': 'NOKIA_SR_OS',
      'firmware-resource-version': '22.10',
      'server-label': 'SFTP_Primary_DE',
      'file-name': 'sros_2210.bin',
    };

    const res = await firmwareService.createFirmwareResource(newPkg);
    assert.ok(res);

    const list = await firmwareService.listExistingFirmwareResources();
    const found = list.find((p) => p['firmware-resource-name'] === 'NOKIA_SR_OS');
    assert.ok(found, 'Newly registered package must be present');
    assert.equal(found['firmware-resource-version'], '22.10');
  });

  it('TC-LOT2-08-04: deleteFirmwareResource() removes package from catalog', async () => {
    const res = await firmwareService.deleteFirmwareResource('ALC_CORE');
    assert.ok(res);

    const list = await firmwareService.listExistingFirmwareResources();
    const found = list.find((p) => p['firmware-resource-name'] === 'ALC_CORE');
    assert.equal(found, undefined, 'Deleted package must not appear in catalog');
  });
});
