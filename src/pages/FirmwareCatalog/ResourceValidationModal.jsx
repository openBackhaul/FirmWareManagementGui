import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  STEP_THEMES,
  INITIAL_FIRMWARE_RESOURCES,
  INITIAL_SERVERS,
  RESOURCE_ERRORS, GET_STEP_BOOTSTRAP_CLASSES
} from "./FirmwareResourceConstants";

const toCleanLower = (val) =>
  typeof val === "string" ? val.trim().toLowerCase() : "";

export default function ResourceValidationModal({
  show,
  onClose,
  validationSteps = [],
  onSuccess,
  onRetry,
  formData = {},
  isBackToRegistration
}) {
  const [isExecuting, setIsExecuting] = useState(false);
  const [activeStepId, setActiveStepId] = useState(null);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [failedStepId, setFailedStepId] = useState(null);
  const [runningResources] = useState(INITIAL_FIRMWARE_RESOURCES);
  const [lastResponse, setLastResponse] = useState(null);
  const [runningServers] = useState(INITIAL_SERVERS);
  const [runKey, setRunKey] = useState(0);

  const runningResourcesRef = useRef(runningResources);
  const runningServersRef = useRef(runningServers);
  const formDataRef = useRef(formData);
  const validationStepsRef = useRef(validationSteps);
  const timerRef = useRef(null);
 
  const pause = (ms) =>
    new Promise((resolve) => {
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(resolve, ms);
    });

  const clearPause = () => {
    clearTimeout(timerRef.current);
    timerRef.current = null;
  };

  // const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  useEffect(() => {
    runningResourcesRef.current = runningResources;
  }, [runningResources]);

  useEffect(() => {
    runningServersRef.current = runningServers;
  }, [runningServers]);

  useEffect(() => {
    formDataRef.current = formData || {};
  }, [formData]);

  useEffect(() => {
    validationStepsRef.current = Array.isArray(validationSteps) ? validationSteps : [];
  }, [validationSteps]);

  const normalizeTuple = (serverLabel, sourceUri, fileName) => ({
    s: toCleanLower(serverLabel),
    u: toCleanLower(sourceUri).replace(/\/+$/, ""),
    f: toCleanLower(fileName),
  });

  const buildResourceError = (
    errorKey, currentFormData = {}, overrideMessage,
  ) => {
    const def = RESOURCE_ERRORS[errorKey];
    if (!def) {
      return {
        status: 500,
        code: "ERR_INTERNAL_EXECUTION",
        message: overrideMessage || "Internal Server Error (500): Unexpected execution failure.",
      };
    }

    return {
      status: def.status,
      code: def.code,
      message: overrideMessage || def.buildMessage(currentFormData),
    };
  };


  const isResourceExistence = async (resource, currentFormData) => {
    const targetName = toCleanLower(currentFormData.firmwareResourceName);
    const targetVersion = toCleanLower(currentFormData.firmwareResourceVersion);

    const existingResource = runningResourcesRef.current.find((r) =>
        toCleanLower(r.firmwareResourceName) === targetName &&
        toCleanLower(r.firmwareResourceVersion) === targetVersion,
    );

    if (existingResource) {
      Object.assign(resource, buildResourceError(409, currentFormData));
    }
    return resource;
  };

  const isServerExistence = async (resource, currentFormData) => {
    const targetLabel = typeof currentFormData.serverLabel === "string"  ? currentFormData.serverLabel.trim() : "";
    const serverExists = runningServersRef.current.some((srv) => srv.label === targetLabel);
    if (serverExists) {
      Object.assign(resource, buildResourceError(404, currentFormData));
    }
    return resource;
  };

  const isDuplicateResource = async (resource, currentFormData) => {
    const targetTuple = normalizeTuple(
      currentFormData.serverLabel,
      currentFormData.sourceUri,
      currentFormData.fileName,
    );
    for (const item of runningResourcesRef.current) {
      const itemTuple = normalizeTuple(
        item.serverLabel,
        item.sourceUri,
        item.fileName,
      );
      if (
        itemTuple.s === targetTuple.s &&
        itemTuple.u === targetTuple.u &&
        itemTuple.f === targetTuple.f
      ) {
        Object.assign(resource, buildResourceError(422, currentFormData));
        break;
      }
    }
    return resource;
  };


  const isRollbackUnlock = async (isBlocked, resource, currentFormData) => {
    if (isBlocked) {
      Object.assign(resource, buildResourceError(462, currentFormData));
    }
    return resource;
  };


  const checkResource = async (stepId, currentFormData) => {
    const resource = { status: null, code: null, message: null };
    if (stepId === 2) {
      await isResourceExistence(resource, currentFormData);
    } else if (stepId === 3) {
      await isServerExistence(resource, currentFormData);
    } else if (stepId === 4) {
      await isDuplicateResource(resource, currentFormData);
    } else if (stepId === 5) {
      const rollbackBlocked = Boolean(currentFormData.rollbackBlocked);
      await isRollbackUnlock(rollbackBlocked, resource, currentFormData);
    }

    if (resource.status) {
      setLastResponse(resource);
      return false;
    }
    return true;
  };


  const executeSteps = useCallback(async (isCancelledRef) => {
    const steps = validationStepsRef.current;
    const currentFormData = formDataRef.current;

    setIsExecuting(true);
    setActiveStepId(null);
    setCompletedSteps([]);
    setFailedStepId(null);
    setLastResponse(null);

    await pause(400);
    if (isCancelledRef.current) return;

    for (const step of steps) {
      if (isCancelledRef.current) return;

      setActiveStepId(step.id);
      await pause(450);

      if (isCancelledRef.current) return;

      const passed = await checkResource(step.id, currentFormData);
      if (isCancelledRef.current) return;

      if (!passed) {
        setIsExecuting(false);
        setFailedStepId(step.id);
        return;
      }
      setCompletedSteps((prev) => [...prev, step.id]);
    }

    if (!isCancelledRef.current) {
      setActiveStepId(null);
      setIsExecuting(false);
    }
  }, []);

  useEffect(() => {
    if (!show) return;
    const isCancelledRef = { current: false };
    executeSteps(isCancelledRef);
    return () => {
      isCancelledRef.current = true;
      clearPause();
    };
  }, [show, runKey, executeSteps]);

  if (!show) return null;

  const steps = Array.isArray(validationSteps) ? validationSteps : [];
  const activeStep = steps.find((s) => s.id === activeStepId);
  const allStepsCompleted =
    steps.length > 0 &&
    completedSteps.length === steps.length &&
    !failedStepId &&
    !isExecuting;
  const hasFailed = Boolean(failedStepId);

  const handleRetryClick = () => {
    setRunKey((prev) => prev + 1);
    if (typeof onRetry === "function") {
      onRetry();
    }
  };

  return (
    <div className="modal show d-block bg-dark bg-opacity-50" tabIndex="-1">
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content shadow-lg border-0 rounded-3">
          <div className="modal-header bg-primary text-white rounded-top-3">
            <h5 className="modal-title fs-6 fw-bold mb-0">
              <i className="bi bi-shield-check me-2"></i> Firmware Staging & Commit Flow
            </h5>
            
            {!isExecuting && !hasFailed && (
              <button
                type="button"
                className="btn-close btn-close-white"
                aria-label="Close"
              ></button>
            )}
          </div>
          <div className="modal-body p-4">
            <div className="list-group list-group-flush mb-3">
              <div className="d-flex flex-column gap-2">
                {steps.map((step) => {
                  const stepCompleted = completedSteps.includes(step.id);
                  const stepActive = activeStepId === step.id;
                  const stepFailed = failedStepId === step.id;

                  const statusKey = stepFailed ? "failed"  : stepActive ? "active" : stepCompleted ? "completed" : "idle";
                  const stepClasses = GET_STEP_BOOTSTRAP_CLASSES(statusKey);

                  return (
                    <div
                      key={step.id}
                      className={`d-flex align-items-start justify-content-between p-2 rounded-3 ${stepClasses.row}`}
                    >
                      <div className="d-flex align-items-start gap-2 flex-grow-1 overflow-hidden">
                        <span
                          className={`rounded-circle d-inline-flex align-items-center justify-content-center font-monospace fw-bold flex-shrink-0 small py-0 px-1 lh-sm mt-1 ${stepClasses.badge}`}
                        >
                          {step.id}
                        </span>

                        <div className="flex-grow-1 overflow-hidden">
                          <div className="d-flex flex-wrap align-items-center gap-2">
                            <span
                              className={`small fw-semibold ${stepClasses.title}`}
                            >
                              {step.title}
                            </span>
                            <span className="badge bg-white text-secondary border border-secondary-subtle font-monospace fw-medium px-2 py-1 small">
                              {step.actor}
                            </span>
                          </div>

                          <p className="mb-0 mt-1 text-secondary small">
                            {step.desc}
                          </p>
                        </div>
                      </div>

                      <div className="flex-shrink-0 pt-1 d-flex align-items-center">
                        {stepFailed && (
                          <i className="bi bi-x-circle-fill text-danger fs-6"></i>
                        )}

                        {stepActive && !stepFailed && (
                          <span
                            className="spinner-border spinner-border-sm text-primary"
                            role="status"
                            aria-label="Executing step"
                          ></span>
                        )}

                        {stepCompleted && !stepFailed && !stepActive && (
                          <i className="bi bi-check-circle-fill text-success fs-6"></i>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {isExecuting && (
              <div className="alert alert-info py-2 px-3 small d-flex align-items-center mb-0">
                <span className="spinner-border spinner-border-sm me-2"></span>
                <span>
                  {activeStep
                    ? `Executing: ${activeStep.title}...`
                    : "Preparing validation pipeline..."}
                </span>
              </div>
            )}

            {allStepsCompleted && (
              <div className="alert alert-success py-2 px-3 small mb-0">
                <i className="bi bi-check-circle-fill me-2"></i>
                      All diagnostics passed! Resource is ready to be saved.
              </div>
            )}

            {hasFailed && (
              <div className="alert alert-danger py-2 px-3 small mb-0">
                <i className="bi bi-exclamation-triangle-fill me-2"></i>
                {lastResponse?.message || "Validation failed. Please verify the input details and try again."}
              </div>
            )}
          </div>

          <div className="modal-footer bg-light py-2">
            {hasFailed ? (
                <>
                <button
                  type="button"
                  className="btn btn-link btn-sm d-inline-flex align-items-center gap-2 p-0 fw-medium text-decoration-none me-auto"
                  onClick={isBackToRegistration}
                >
                  <i className="bi bi-arrow-left"></i>
                  <span>Back to Registration</span>
                </button>

                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger px-3"
                  onClick={handleRetryClick}
                >
                  <i className="bi bi-arrow-repeat me-1"></i> Retry
                </button>
                </>
            ) : (
                <button
                  type="button"
                  className="btn btn-sm btn-primary px-4"
                  onClick={onSuccess}
                  disabled={!allStepsCompleted}
                > Save & Finish </button>
              )}
              <button
                type="button"
                className="btn btn-sm btn-secondary px-3"
                disabled={isExecuting}
                onClick={onClose}
              > Cancel </button>
          </div>
        </div>
      </div>
    </div>
  );
}

