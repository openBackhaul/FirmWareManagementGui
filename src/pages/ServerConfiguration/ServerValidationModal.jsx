import React from 'react';

export default function ServerValidationModal({
  show,
  onClose,
  isValidating,
  validationSteps,
  validationComplete,
  validationFailed,
  errorMessage,
  onSuccess,
  onRetry,
}) {
  if (!show) return null;

  const renderStepIcon = (status) => {
    switch (status) {
      case 'in-progress':
        return (
          <span
            className="spinner-border spinner-border-sm text-primary"
            role="status"
            aria-hidden="true"
          ></span>
        );
      case 'success':
        return <i className="bi bi-check-circle-fill text-success" style={{ fontSize: '1.2rem' }}></i>;
      case 'failed':
        return <i className="bi bi-x-circle-fill text-danger" style={{ fontSize: '1.2rem' }}></i>;
      case 'pending':
      default:
        return <i className="bi bi-circle text-muted" style={{ fontSize: '1.2rem' }}></i>;
    }
  };

  return (
    <div
      className="modal show d-block"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1050 }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content shadow-lg border-0" style={{ borderRadius: '8px' }}>
          <div
            className="modal-header text-white"
            style={{ backgroundColor: '#0067FF', borderTopLeftRadius: '8px', borderTopRightRadius: '8px' }}
          >
            <h5 className="modal-title fs-6 fw-bold">
              <i className="bi bi-shield-check me-2"></i>
              CandidateDS & Security Validation
            </h5>
            {!isValidating && (
              <button
                type="button"
                className="btn-close btn-close-white"
                onClick={onClose}
              ></button>
            )}
          </div>

          <div className="modal-body p-4">
            <div className="list-group list-group-flush mb-3">
              {/* Step 1: Duplicate check */}
              <div className="list-group-item d-flex align-items-center py-2 px-2 border-bottom">
                <div className="me-3" style={{ width: '28px', textAlign: 'center' }}>
                  {renderStepIcon(validationSteps.uniqueness.status)}
                </div>
                <div className="flex-grow-1">
                  <div className="fw-semibold small">1. Label Invariance & Duplicate Check</div>
                  <div className="text-muted small">{validationSteps.uniqueness.message}</div>
                </div>
              </div>

              {/* Step 2: Attribute conformity */}
              <div className="list-group-item d-flex align-items-center py-2 px-2 border-bottom">
                <div className="me-3" style={{ width: '28px', textAlign: 'center' }}>
                  {renderStepIcon(validationSteps.attributes.status)}
                </div>
                <div className="flex-grow-1">
                  <div className="fw-semibold small">2. Input Attribute Schema Conformity</div>
                  <div className="text-muted small">{validationSteps.attributes.message}</div>
                </div>
              </div>

              {/* Step 3: p1ValidationManager trigger */}
              <div className="list-group-item d-flex align-items-center py-2 px-2 border-bottom">
                <div className="me-3" style={{ width: '28px', textAlign: 'center' }}>
                  {renderStepIcon(validationSteps.validationManager.status)}
                </div>
                <div className="flex-grow-1">
                  <div className="fw-semibold small">3. p1ValidationManager Security Compliance</div>
                  <div className="text-muted small">{validationSteps.validationManager.message}</div>
                </div>
              </div>

              {/* Step 4: CandidateDS -> RunningDS commit */}
              <div className="list-group-item d-flex align-items-center py-2 px-2">
                <div className="me-3" style={{ width: '28px', textAlign: 'center' }}>
                  {renderStepIcon(validationSteps.persistence.status)}
                </div>
                <div className="flex-grow-1">
                  <div className="fw-semibold small">4. RunningDS Persistence Verification</div>
                  <div className="text-muted small">{validationSteps.persistence.message}</div>
                </div>
              </div>
            </div>

            {isValidating && (
              <div className="alert alert-info py-2 px-3 small d-flex align-items-center mb-0">
                <span className="spinner-border spinner-border-sm me-2"></span>
                <span>Submitting to CandidateDS and orchestrating validation...</span>
              </div>
            )}

            {validationComplete && (
              <div className="alert alert-success py-2 px-3 small mb-0">
                <i className="bi bi-check-circle-fill me-2"></i>
                All validations passed! Server definition is ready to be committed.
              </div>
            )}

            {validationFailed && (
              <div className="alert alert-danger py-2 px-3 small mb-0">
                <i className="bi bi-exclamation-triangle-fill me-2"></i>
                <strong>Validation Error:</strong> {errorMessage || 'Validation rejected by p1ValidationManager (HTTP 462).'}
              </div>
            )}
          </div>

          <div className="modal-footer bg-light py-2">
            {!isValidating && (
              <>
                {validationFailed ? (
                  <button className="btn btn-sm btn-outline-danger px-3" onClick={onRetry}>
                    <i className="bi bi-arrow-repeat me-1"></i> Edit & Retry
                  </button>
                ) : (
                  <button
                    className="btn btn-sm btn-primary px-4"
                    onClick={onSuccess}
                    disabled={!validationComplete}
                  >
                    Commit to RunningDS
                  </button>
                )}
                <button className="btn btn-sm btn-secondary px-3" onClick={onClose}>
                  Cancel
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
