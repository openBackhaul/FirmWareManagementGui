import React, { useState, useEffect } from 'react';
import { FaEye, FaEyeSlash } from 'react-icons/fa';

export default function EditServerModal({ show, server, onClose, onSave }) {
  const [formData, setFormData] = useState({
    serverLabel: '',
    userName: '',
    authType: 'password',
    password: '',
    sshKey: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (server) {
      setFormData({
        serverLabel: server['server-label'] || '',
        userName: server['user-name'] || '',
        authType: server['ssh-key'] ? 'key' : 'password',
        password: '', // Kept empty for security; operator enters only if updating
        sshKey: server['ssh-key'] || '',
      });
      setFieldErrors({});
    }
  }, [server]);

  if (!show || !server) return null;

  const validateInputs = () => {
    const errors = {};

    if (formData.authType === 'password') {
      if (formData.password && formData.password.length < 8) {
        errors.password = 'New password should be at least 8 characters.';
      }
    } else if (formData.authType === 'key') {
      const keyTrimmed = formData.sshKey.trim();
      if (keyTrimmed && !keyTrimmed.startsWith('ssh-') && !keyTrimmed.startsWith('-----BEGIN') && !keyTrimmed.startsWith('ecdsa-')) {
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
    onSave(formData);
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
              <i className="bi bi-pencil-square me-2"></i> Update Server Credentials: {server['server-label']}
            </h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="modal-body p-4">
              <div className="mb-3">
                <label className="form-label small fw-semibold">Server Label (Invariant Key)</label>
                <input
                  type="text"
                  className="form-control form-control-sm bg-light"
                  value={formData.serverLabel}
                  disabled
                  title="Server label is the primary key in RunningDS and cannot be modified"
                />
                <div className="form-text small text-muted">Immutable key identifier in RunningDS.</div>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">SFTP Username</label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  name="userName"
                  placeholder="Enter SFTP username"
                  value={formData.userName}
                  onChange={handleChange}
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold d-block">Authentication Credential Type</label>
                <div className="form-check form-check-inline">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="authType"
                    id="editAuthPass"
                    value="password"
                    checked={formData.authType === 'password'}
                    onChange={handleChange}
                  />
                  <label className="form-check-label small" htmlFor="editAuthPass">
                    Password
                  </label>
                </div>
                <div className="form-check form-check-inline">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="authType"
                    id="editAuthKey"
                    value="key"
                    checked={formData.authType === 'key'}
                    onChange={handleChange}
                  />
                  <label className="form-check-label small" htmlFor="editAuthKey">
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
                      placeholder="Enter new password (leave blank to keep existing)"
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
                  <div className="form-text small text-muted">Leave blank if keeping the currently configured password.</div>
                </div>
              ) : (
                <div className="mb-3">
                  <label className="form-label small fw-semibold">SSH Private Key</label>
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
                  <div className="form-text small text-muted">Update client key for accessing the file server.</div>
                </div>
              )}
            </div>

            <div className="modal-footer bg-light py-2">
              <button type="button" className="btn btn-sm btn-outline-secondary px-3" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-sm btn-primary px-3">
                Update Configuration
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
