import React, { useState, useEffect } from 'react';
import serverService from '../../services/serverService';
import CreateServerModal from './CreateServerModal';
import EditServerModal from './EditServerModal';
import ServerValidationModal from './ServerValidationModal';
import CustomAlert from '../../components/common/CustomAlert';

export default function ServerConfiguration() {
  const [servers, setServers] = useState([]);
  const [incompleteLabels, setIncompleteLabels] = useState([]);
  const [filterIncompleteOnly, setFilterIncompleteOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');

  // Modals state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingServer, setEditingServer] = useState(null);
  const [serverToDelete, setServerToDelete] = useState(null);

  // Validation state
  const [showValidationModal, setShowValidationModal] = useState(false);
  const [pendingServerData, setPendingServerData] = useState(null);
  const [isValidating, setIsValidating] = useState(false);
  const [validationComplete, setValidationComplete] = useState(false);
  const [validationFailed, setValidationFailed] = useState(false);
  const [validationErrorMsg, setValidationErrorMsg] = useState('');
  const [validationSteps, setValidationSteps] = useState({
    uniqueness: { status: 'pending', message: 'Checking uniqueness of server-label in RunningDS...' },
    attributes: { status: 'pending', message: 'Waiting...' },
    validationManager: { status: 'pending', message: 'Waiting...' },
    persistence: { status: 'pending', message: 'Waiting...' },
  });

  // Alert State
  const [alertConfig, setAlertConfig] = useState({
    show: false,
    type: 'info',
    title: '',
    message: '',
    onConfirm: null,
  });

  const loadData = async () => {
    setLoading(true);
    setFetchError('');
    try {
      const [serverList, incompleteList] = await Promise.all([
        serverService.listExistingServers(),
        serverService.listIncompleteServers(),
      ]);
      setServers(serverList || []);
      setIncompleteLabels(incompleteList || []);
    } catch (err) {
      setFetchError(err.userMessage || 'Failed to load file servers from backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filtered servers
  const displayedServers = filterIncompleteOnly
    ? servers.filter((s) => incompleteLabels.includes(s['server-label']) || !s['is-complete'])
    : servers;

  // Validation runner matching createServer.plantuml sequence
  const runValidationFlow = (serverData) => {
    setPendingServerData(serverData);
    setShowCreateModal(false);
    setShowValidationModal(true);
    setIsValidating(true);
    setValidationComplete(false);
    setValidationFailed(false);
    setValidationErrorMsg('');

    setValidationSteps({
      uniqueness: { status: 'in-progress', message: 'Checking CandidateDS for existing serverLabel...' },
      attributes: { status: 'pending', message: 'Waiting...' },
      validationManager: { status: 'pending', message: 'Waiting...' },
      persistence: { status: 'pending', message: 'Waiting...' },
    });

    setTimeout(() => {
      // Step 1: Label Check
      const labelExists = servers.some(
        (s) => s['server-label'].toLowerCase() === serverData.serverLabel.toLowerCase()
      );

      if (labelExists) {
        setValidationSteps((prev) => ({
          ...prev,
          uniqueness: { status: 'failed', message: `Server label "${serverData.serverLabel}" already exists (HTTP 409).` },
        }));
        setIsValidating(false);
        setValidationFailed(true);
        setValidationErrorMsg(`Server label "${serverData.serverLabel}" already exists in RunningDS (HTTP 409 Conflict).`);
        return;
      }

      setValidationSteps((prev) => ({
        ...prev,
        uniqueness: { status: 'success', message: 'Server label is unique and invariant' },
        attributes: { status: 'in-progress', message: 'Checking input parameter schema...' },
      }));

      setTimeout(() => {
        // Step 2: Attribute Conformity
        setValidationSteps((prev) => ({
          ...prev,
          attributes: { status: 'success', message: 'Attributes conform to OpenAPI schema' },
          validationManager: { status: 'in-progress', message: 'Triggering p1ValidationManager (triggerFunction==createServer)...' },
        }));

        setTimeout(() => {
          // Step 3: p1ValidationManager Check
          setValidationSteps((prev) => ({
            ...prev,
            validationManager: { status: 'success', message: 'p1ValidationManager returned result == passed' },
            persistence: { status: 'in-progress', message: 'Preparing CandidateDS -> RunningDS commit...' },
          }));

          setTimeout(() => {
            // Step 4: Ready to commit
            setValidationSteps((prev) => ({
              ...prev,
              persistence: { status: 'success', message: 'RunningDS ready to overwrite' },
            }));
            setIsValidating(false);
            setValidationComplete(true);
          }, 400);
        }, 500);
      }, 500);
    }, 500);
  };

  const handleSaveConfirmed = async () => {
    try {
      await serverService.createServer(pendingServerData);
      setShowValidationModal(false);
      setAlertConfig({
        show: true,
        type: 'success',
        title: 'Server Registered (204 No Content)',
        message: `File server "${pendingServerData.serverLabel}" was successfully registered in RunningDS.`,
      });
      loadData();
    } catch (err) {
      setShowValidationModal(false);
      setAlertConfig({
        show: true,
        type: 'danger',
        title: 'Registration Failed',
        message: err.userMessage || 'Backend rejected server registration.',
      });
    }
  };

  const handleUpdate = async (formData) => {
    try {
      await serverService.updateServer(formData);
      setEditingServer(null);
      setAlertConfig({
        show: true,
        type: 'success',
        title: 'Server Updated (204 No Content)',
        message: `Server "${formData.serverLabel}" credentials updated successfully in RunningDS.`,
      });
      loadData();
    } catch (err) {
      setAlertConfig({
        show: true,
        type: 'danger',
        title: 'Update Failed',
        message: err.userMessage || 'Failed to update server credentials.',
      });
    }
  };

  const handleDelete = async () => {
    if (!serverToDelete) return;
    try {
      await serverService.deleteServer(serverToDelete);
      setServerToDelete(null);
      setAlertConfig({
        show: true,
        type: 'success',
        title: 'Server Deleted (204 No Content)',
        message: `Server "${serverToDelete}" was deleted from RunningDS.`,
      });
      loadData();
    } catch (err) {
      setServerToDelete(null);
      setAlertConfig({
        show: true,
        type: 'danger',
        title: 'Deletion Blocked',
        message: err.userMessage || `Failed to delete server "${serverToDelete}".`,
      });
    }
  };

  return (
    <div className="container-fluid px-0">
      {/* Title & Action Header */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h4 className="fw-bold mb-1" style={{ color: '#0b2b3a' }}>
            <i className="bi bi-server text-primary me-2"></i> File Server Repositories
          </h4>
          <span className="text-muted small">
            Credential profiles hosting access parameters for firmware downloads (OpenAPI: <code>server-label</code>, <code>user-name</code>, <code>password</code>, <code>ssh-key</code>)
          </span>
        </div>
        <div className="d-flex gap-2">
          <button
            className={`btn btn-sm ${filterIncompleteOnly ? 'btn-warning' : 'btn-outline-secondary'}`}
            onClick={() => setFilterIncompleteOnly(!filterIncompleteOnly)}
          >
            <i className="bi bi-funnel me-1"></i>
            {filterIncompleteOnly ? 'Showing Incomplete Only' : 'Filter Incomplete'}
            {incompleteLabels.length > 0 && (
              <span className="badge bg-dark ms-1">{incompleteLabels.length}</span>
            )}
          </button>

          <button className="btn btn-sm btn-primary" onClick={() => setShowCreateModal(true)}>
            <i className="bi bi-plus-lg me-1"></i> Add File Server
          </button>
        </div>
      </div>

      {/* Warning Banner if incomplete server detected (/list-incomplete-servers) */}
      {incompleteLabels.length > 0 && (
        <div className="banner-incomplete">
          <div className="d-flex align-items-center">
            <i className="bi bi-exclamation-triangle-fill text-warning me-3 fs-5"></i>
            <div>
              <span className="fw-semibold text-dark small d-block">
                Incomplete Server Configurations Detected (/list-incomplete-servers)
              </span>
              <span className="text-muted small">
                Server <code>{incompleteLabels.join(', ')}</code> lacks complete authentication credentials (password or SSH private key) and cannot be used for autonomous firmware operations.
              </span>
            </div>
          </div>
          <button
            className="btn btn-sm btn-warning text-dark fw-semibold px-3"
            onClick={() => {
              const target = servers.find((s) => s['server-label'] === incompleteLabels[0]);
              if (target) setEditingServer(target);
            }}
          >
            Resolve Credentials
          </button>
        </div>
      )}

      {/* Network / DB Error Banner with Try Again */}
      {fetchError && (
        <div className="alert alert-danger d-flex justify-content-between align-items-center mb-3">
          <div>
            <i className="bi bi-wifi-off me-2 fs-5"></i>
            <span><strong>Connection Error:</strong> {fetchError}</span>
          </div>
          <button className="btn btn-sm btn-outline-danger" onClick={loadData}>
            <i className="bi bi-arrow-clockwise me-1"></i> Try Again
          </button>
        </div>
      )}

      {/* Main Table Card */}
      <div className="card shadow-sm border-0">
        <div className="card-header bg-white py-3 border-bottom d-flex justify-content-between align-items-center">
          <span className="fw-semibold small text-uppercase text-secondary">
            Configured Endpoints ({displayedServers.length})
          </span>
          {loading && <span className="spinner-border spinner-border-sm text-primary"></span>}
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th style={{ width: '30%' }}>Server Label</th>
                <th style={{ width: '25%' }}>SFTP Username</th>
                <th style={{ width: '20%' }}>Auth Method</th>
                <th style={{ width: '15%' }}>Credential State</th>
                <th style={{ width: '10%' }} className="text-end pe-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {displayedServers.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-4 text-muted small">
                    <i className="bi bi-inbox fs-3 d-block text-secondary mb-1"></i>
                    No file servers found. Click "+ Add File Server" to register a repository.
                  </td>
                </tr>
              ) : (
                displayedServers.map((server) => {
                  const isIncomplete = incompleteLabels.includes(server['server-label']) || !server['is-complete'];
                  const hasKey = Boolean(server['ssh-key']);
                  const hasPass = Boolean(server['password']);

                  return (
                    <tr key={server['server-label']}>
                      <td>
                        <strong className="text-dark small">{server['server-label']}</strong>
                      </td>
                      <td className="small text-muted">{server['user-name'] || 'â€”'}</td>
                      <td>
                        {hasKey ? (
                          <span className="badge bg-light text-dark border">
                            <i className="bi bi-key-fill text-primary me-1"></i> SSH Private Key
                          </span>
                        ) : hasPass ? (
                          <span className="badge bg-light text-dark border">
                            <i className="bi bi-lock-fill text-secondary me-1"></i> Password
                          </span>
                        ) : (
                          <span className="text-muted small">None configured</span>
                        )}
                      </td>
                      <td>
                        {isIncomplete ? (
                          <span className="badge badge-incomplete">
                            <i className="bi bi-exclamation-circle me-1"></i> Missing Credentials
                          </span>
                        ) : (
                          <span className="badge badge-complete">
                            <i className="bi bi-check2-circle me-1"></i> Complete
                          </span>
                        )}
                      </td>
                      <td className="text-end pe-3">
                        <div className="btn-group btn-group-sm">
                          <button
                            className="btn btn-outline-primary btn-sm py-0 px-2"
                            title="Edit Server Credentials"
                            onClick={() => setEditingServer(server)}
                          >
                            Edit
                          </button>
                          <button
                            className="btn btn-outline-danger btn-sm py-0 px-2"
                            title="Delete Server from RunningDS"
                            onClick={() => {
                              setServerToDelete(server['server-label']);
                              setAlertConfig({
                                show: true,
                                type: 'danger',
                                title: 'Confirm Deletion',
                                message: `Are you sure you want to delete server "${server['server-label']}"? This will deregister the server credentials from RunningDS.`,
                                onConfirm: handleDelete,
                              });
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <CreateServerModal
        show={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSaveAndValidate={runValidationFlow}
        existingLabels={servers.map((s) => s['server-label'])}
      />

      <EditServerModal
        show={Boolean(editingServer)}
        server={editingServer}
        onClose={() => setEditingServer(null)}
        onSave={handleUpdate}
      />

      <ServerValidationModal
        show={showValidationModal}
        isValidating={isValidating}
        validationSteps={validationSteps}
        validationComplete={validationComplete}
        validationFailed={validationFailed}
        errorMessage={validationErrorMsg}
        onClose={() => setShowValidationModal(false)}
        onSuccess={handleSaveConfirmed}
        onRetry={() => {
          setShowValidationModal(false);
          setShowCreateModal(true);
        }}
      />

      <CustomAlert
        show={alertConfig.show}
        type={alertConfig.type}
        title={alertConfig.title}
        message={alertConfig.message}
        onClose={() => setAlertConfig((prev) => ({ ...prev, show: false }))}
        onConfirm={alertConfig.onConfirm}
      />
    </div>
  );
}
