/**
 * Validation rules and schema sanitizers for FirmWareManager OpenAPI specifications
 */

export const SERVER_LABEL_REGEX = /^[A-Za-z0-9_-]{3,30}$/;

export const VALID_SSH_PREFIXES = ['ssh-rsa', 'ssh-ed25519', 'ecdsa-', '-----BEGIN'];

/**
 * Validate server label format and domain uniqueness
 */
export function validateServerLabel(label, existingLabels = [], isEdit = false) {
  const trimmed = (label || '').trim();
  if (!trimmed) {
    return { valid: false, error: 'Server Label is required.' };
  }
  if (!SERVER_LABEL_REGEX.test(trimmed)) {
    return {
      valid: false,
      error: 'Server Label must be 3-30 characters (letters, numbers, hyphens, underscores only; no spaces).',
    };
  }
  if (!isEdit && existingLabels.some((l) => l.toLowerCase() === trimmed.toLowerCase())) {
    return {
      valid: false,
      error: `Server label "${trimmed}" already exists in RunningDS (HTTP 409 conflict).`,
    };
  }
  return { valid: true };
}

/**
 * Validate password requirements
 */
export function validatePassword(password, isEdit = false) {
  if (isEdit && !password) {
    return { valid: true }; // Blank in edit mode keeps existing password
  }
  if (password && password.length < 8) {
    return {
      valid: false,
      error: 'Password should be at least 8 characters for security compliance.',
    };
  }
  return { valid: true };
}

/**
 * Validate SSH Key prefix / PEM header
 */
export function validateSshKey(sshKey, isRequired = false) {
  const trimmed = (sshKey || '').trim();
  if (!trimmed) {
    if (isRequired) {
      return { valid: false, error: 'SSH Private Key is required when key authentication is selected.' };
    }
    return { valid: true };
  }
  const hasValidPrefix = VALID_SSH_PREFIXES.some((prefix) => trimmed.startsWith(prefix));
  if (!hasValidPrefix) {
    return {
      valid: false,
      error: 'Invalid SSH key format. Must begin with ssh-rsa, ssh-ed25519, ecdsa-, or -----BEGIN OPENSSH PRIVATE KEY-----.',
    };
  }
  return { valid: true };
}

/**
 * Sanitize server payload to ensure ONLY the 4 OpenAPI spec properties are transmitted
 */
export function sanitizeServerPayload(data) {
  return {
    'server-label': (data.serverLabel || data['server-label'] || '').trim(),
    'user-name': (data.userName || data['user-name'] || '').trim(),
    'password': data.password || data['password'] || '',
    'ssh-key': (data.sshKey || data['ssh-key'] || '').trim(),
  };
}

/**
 * Calculate credential completeness
 */
export function isServerComplete(server) {
  if (!server) return false;
  const pass = server.password || server['password'];
  const key = server.sshKey || server['ssh-key'];
  return Boolean((pass && pass.length > 0) || (key && key.length > 0));
}
