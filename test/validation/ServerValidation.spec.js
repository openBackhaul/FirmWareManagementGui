import '../setup.js';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  validateServerLabel,
  validatePassword,
  validateSshKey,
  SERVER_LABEL_REGEX,
} from '../../src/utils/validation.js';

describe('ServerValidation Specification (Sprint 1 UI Validations)', () => {
  const existingLabels = ['SFTP_Repo_01', 'SFTP_Primary_DE', 'SFTP_Backup_02'];

  describe('US-LOT2-03 & US-LOT2-04: Server Label Validation', () => {
    it('TC-VAL-01: Rejects empty or whitespace-only labels', () => {
      assert.equal(validateServerLabel('').valid, false);
      assert.equal(validateServerLabel('   ').valid, false);
      assert.equal(validateServerLabel(null).valid, false);
      assert.equal(validateServerLabel(undefined).valid, false);
    });

    it('TC-VAL-02: Accepts valid server labels (3-30 chars, alphanumeric, hyphens, underscores)', () => {
      const validLabels = [
        'SFTP_North_01',
        'sftp-primary',
        'repo_2026',
        'lab-server-12',
        'backup_de',
        'ABC',
        'A'.repeat(30),
      ];
      validLabels.forEach((label) => {
        const res = validateServerLabel(label, existingLabels, false);
        assert.equal(res.valid, true, `Expected "${label}" to be valid`);
      });
    });

    it('TC-VAL-03: Rejects labels violating regex (spaces, special characters, dots, IP addresses)', () => {
      const invalidLabels = [
        'SFTP Repo 01', // Space
        'repo.server.de', // Dot
        '10.244.18.25', // IP format used as label
        'server@home', // Special char @
        'server#1', // Special char #
        'sftp:22', // Colon
      ];
      invalidLabels.forEach((label) => {
        const res = validateServerLabel(label, existingLabels, false);
        assert.equal(res.valid, false, `Expected "${label}" to be rejected`);
      });
    });

    it('TC-VAL-04: Enforces length boundary (3 to 30 characters)', () => {
      // Too short (< 3)
      assert.equal(validateServerLabel('a', existingLabels, false).valid, false);
      assert.equal(validateServerLabel('ab', existingLabels, false).valid, false);

      // Too long (> 30)
      assert.equal(validateServerLabel('A'.repeat(31), existingLabels, false).valid, false);
    });

    it('TC-VAL-05: Pre-flight Duplicate Check (TELSDN-7163 / HTTP 409 Conflict)', () => {
      // Exact match
      const resExact = validateServerLabel('SFTP_Repo_01', existingLabels, false);
      assert.equal(resExact.valid, false);
      assert.ok(resExact.error.includes('already exists in RunningDS'));
      assert.ok(resExact.error.includes('409'));

      // Case-insensitive match (e.g. sftp_repo_01)
      const resCase = validateServerLabel('sftp_repo_01', existingLabels, false);
      assert.equal(resCase.valid, false);
      assert.ok(resCase.error.includes('409'));

      // Unique label should pass
      const resUnique = validateServerLabel('SFTP_New_Repo', existingLabels, false);
      assert.equal(resUnique.valid, true);
    });

    it('TC-VAL-06: Allows existing label when in Edit mode (isEdit = true)', () => {
      // In edit mode, the server's own label should not trigger self-conflict
      const resEdit = validateServerLabel('SFTP_Repo_01', existingLabels, true);
      assert.equal(resEdit.valid, true);
    });
  });

  describe('US-LOT2-05: Password & Security Validation', () => {
    it('TC-VAL-07: Enforces minimum 8 characters for new passwords in create mode', () => {
      assert.equal(validatePassword('short', false).valid, false);
      assert.equal(validatePassword('1234567', false).valid, false);
      assert.equal(validatePassword('12345678', false).valid, true);
      assert.equal(validatePassword('ComplexP@ssw0rd!', false).valid, true);
    });

    it('TC-VAL-08: Allows blank password in edit mode (keeps existing credential intact)', () => {
      // In edit mode, leaving password blank means operator does not want to rotate it
      const resEditBlank = validatePassword('', true);
      assert.equal(resEditBlank.valid, true);

      // But if operator types a new password, it must be >= 8 characters
      assert.equal(validatePassword('123', true).valid, false);
      assert.equal(validatePassword('newSecret123', true).valid, true);
    });
  });

  describe('SSH Private Key Validation', () => {
    it('TC-VAL-09: Accepts valid OpenSSH and PEM key formats', () => {
      const validKeys = [
        'ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQC...',
        'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI...',
        'ecdsa-sha2-nistp256 AAAAE2VjZHNhLXNoYTItbmlzdHAyNTY...',
        '-----BEGIN OPENSSH PRIVATE KEY-----\nb3BlbnNzaC1rZXktdjEAAAA...\n-----END OPENSSH PRIVATE KEY-----',
        '-----BEGIN RSA PRIVATE KEY-----\nMIIEowIBAAKCAQEA...\n-----END RSA PRIVATE KEY-----',
      ];
      validKeys.forEach((key) => {
        assert.equal(validateSshKey(key, true).valid, true);
      });
    });

    it('TC-VAL-10: Rejects malformed SSH keys lacking recognized header', () => {
      const invalidKeys = [
        'just-some-random-text',
        'password123',
        'PGP PRIVATE KEY BLOCK',
        'dGhpcyBpcyBub3QgYSBrZXk=',
      ];
      invalidKeys.forEach((key) => {
        const res = validateSshKey(key, true);
        assert.equal(res.valid, false);
        assert.ok(res.error.includes('Invalid SSH key format'));
      });
    });

    it('TC-VAL-11: Handles optional SSH key when not required', () => {
      assert.equal(validateSshKey('', false).valid, true);
      assert.equal(validateSshKey(null, false).valid, true);
      assert.equal(validateSshKey('', true).valid, false); // Required when authType is 'key'
    });
  });
});
