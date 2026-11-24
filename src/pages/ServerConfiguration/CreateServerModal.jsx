import React, { useState } from 'react';
import { FaEye, FaEyeSlash } from 'react-icons/fa';

export default function CreateServerModal({ show, onClose, onSaveAndValidate, existingLabels = [] }) {
  const [formData, setFormData] = useState({
    serverLabel: '',
    userName: '',
    authType: 'password', // 'password' | 'key'
    password: '',
    sshKey: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  if (!show) return null;

  const validateInputs = () => {
    const errors = {};
    const labelTrimmed = formData.serverLabel.trim();

    // 1. Server Label Validation
    if (!labelTrimmed) {
      errors.serverLabel = 'Server Label is required.';
    } else if (!/^[A-Za-z0-9_-]{3,30}$/.test(labelTrimmed)) {
      errors.serverLabel = 'Server Label must be 3-30 characters (letters, numbers, hyphens, underscores only; no spaces).';
    } else if (existingLabels.some((l) => l.toLowerCase() === labelTrimmed.toLowerCase())) {
      errors.serverLabel = `Server label "${labelTrimmed}" already exists in RunningDS (HTTP 409 conflict).`;
    }

    // 2. Authentication Validation
    if (formData.authType === 'password') {
      if (formData.password && formData.password.length < 8) {
        errors.password = 'Password should be at least 8 characters for security compliance.';
      }
    } else if (formData.authType === 'key') {
      const keyTrimmed = formData.sshKey.trim();
      if (!keyTrimmed) {
        errors.sshKey = 'SSH Private Key is required when key authentication is selected.';
      } else if (!keyTrimmed.startsWith('ssh-') && !keyTrimmed.startsWith('-----BEGIN') && !keyTrimmed.startsWith('ecdsa-')) {
        errors.sshKey = 'Invalid SSH key format. Must begin with ssh-rsa, ssh-ed25519, ecdsa-, or -----BEGIN OPENSSH PRIVATE KEY-----.';
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateInputs()) return;
    onSaveAndValidate(formData);
  };

  return (
    <div
      className="modal show d-block"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(0,0,0,0.55)', zIndex: 1040 }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content shadow border-0" style={{ borderRadius: '8px' }}>
          <div
            className="modal-header text-white"
            style={{
              backgroundColor: '#0067FF',
              borderTopLeftRadius: '8px',
              borderTopRightRadius: '8px',
            }}
          >
            <h5 className="modal-title fs-6 fw-bold">
              <i className="bi bi-server me-2"></i> Register New File Server
            </h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="modal-body p-4">
              <div className="mb-3">
                <label className="form-label small fw-semibold">
                  Server Label <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  className={`form-control form-control-sm ${fieldErrors.serverLabel ? 'is-invalid' : ''}`}
                  name="serverLabel"
                  placeholder="e.g. SFTP_Primary_DE"
                  value={formData.serverLabel}
                  onChange={handleChange}
                  autoFocus
                />
                {fieldErrors.serverLabel ? (
                  <div className="invalid-feedback small">{fieldErrors.serverLabel}</div>
                ) : (
                  <div className="form-text small text-muted">
                    Invariant unique identifier in the network domain (maps to <code>server-label</code>).
                  </div>
                )}
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">SFTP Username</label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  name="userName"
                  placeholder="e.g. fw_admin"
                  value={formData.userName}
                  onChange={handleChange}
                />
                <div className="form-text small text-muted">Username to access the file server for firmware downloads.</div>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold d-block">Authentication Credential Type</label>
                <div className="form-check form-check-inline">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="authType"
                    id="createAuthPassword"
                    value="password"
                    checked={formData.authType === 'password'}
                    onChange={handleChange}
                  />
                  <label className="form-check-label small" htmlFor="createAuthPassword">
                    Password
                  </label>
                </div>
                <div className="form-check form-check-inline">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="authType"
                    id="createAuthKey"
                    value="key"
                    checked={formData.authType === 'key'}
                    onChange={handleChange}
                  />
                  <label className="form-check-label small" htmlFor="createAuthKey">
                    SSH Private Key
                  </label>
                </div>
              </div>

              {formData.authType === 'password' ? (
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Password</label>
                  <div className="input-group input-group-sm">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      className={`form-control ${fieldErrors.password ? 'is-invalid' : ''}`}
                      name="password"
                      placeholder="Enter file server password"
                      value={formData.password}
                      onChange={handleChange}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => setShowPassword(!showPassword)}
                      title={showPassword ? 'Hide Password' : 'Show Password'}
                    >
                      {showPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                    {fieldErrors.password && (
                      <div className="invalid-feedback d-block small">{fieldErrors.password}</div>
                    )}
                  </div>
                  <div className="form-text small text-muted">Encrypted into CandidateDS upon creation.</div>
                </div>
              ) : (
                <div className="mb-3">
                  <label className="form-label small fw-semibold">
                    SSH Private Key <span className="text-danger">*</span>
                  </label>
                  <textarea
                    className={`form-control form-control-sm font-monospace ${fieldErrors.sshKey ? 'is-invalid' : ''}`}
                    rows="4"
                    name="sshKey"
                    placeholder="ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQ...&#10;or -----BEGIN OPENSSH PRIVATE KEY-----"
                    value={formData.sshKey}
                    onChange={handleChange}
                  ></textarea>
                  {fieldErrors.sshKey && (
                    <div className="invalid-feedback d-block small">{fieldErrors.sshKey}</div>
                  )}
                  <div className="form-text small text-muted">Client key for SSH/SFTP public key authentication.</div>
                </div>
              )}
            </div>

            <div className="modal-footer bg-light py-2">
              <button type="button" className="btn btn-sm btn-outline-secondary px-3" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-sm btn-primary px-3">
                <i className="bi bi-shield-check me-1"></i> Validate & Register Server
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
