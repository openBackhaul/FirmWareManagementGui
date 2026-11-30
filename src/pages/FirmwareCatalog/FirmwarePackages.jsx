import React, { useState, useEffect } from 'react';
import firmwareService from '../../services/firmwareService';
import CustomAlert from '../../components/common/CustomAlert';
import CreateResourceModal from './CreateResourceModal';
import UpdateResourceModal from './UpdateResourceModal';
import ResourceValidationModal from './ResourceValidationModal';
import {SEQUENCE_STEPS, INITIAL_RESOURCE, ActionState} from "./FirmwareResourceConstants";

export default function FirmwarePackages() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showUpdateResourceModal, setShowUpdateResourceModal] = useState(false);
  const [action, setAction] = useState(null);
  // Validation state
  const [showValidationModal, setShowValidationModal] = useState(false);
  const [pendingResourceData, setPendingResourceData] = useState(INITIAL_RESOURCE);
 
  const [alertConfig, setAlertConfig] = useState({
    show: false,
    type: 'info',
    title: '',
    message: '',
    onConfirm: null,
  });

  const handleCreate = async () => {
    try {
      await firmwareService.createResource(pendingResourceData);
      setShowValidationModal(false);
      setAlertConfig({
        show: true,
        type: 'success',
        title: 'Firmware Resource Registered',
        message: `Firmware Resource "${pendingResourceData.serverLabel}" was successfully registered in the running domain!`,
      });
      loadData();
    } catch (err) {
      setAlertConfig({
        show: true,
        type: 'danger',
        title: 'Registration Error',
        message: `Failed to create resource: ${err.message}`,
      });
    } finally {
      setPendingResourceData(INITIAL_RESOURCE);
    }
  };

  const handleValidationSaveConfirmed = () => {
    if(action === 'CREATE'){
      handleCreate();
    }else {
      handleUpdate();
    }
  }

  const resourceValidationFailed = ()=>{
    if(action === 'CREATE'){
      setShowValidationModal(false);
      setShowCreateModal(true);
    }else {
      setShowValidationModal(false);
      setShowUpdateResourceModal(true)
    }
  }
  // Validation runner
  const runCreateValidationFlow = (serverData) => {
    setPendingResourceData(serverData);
    setShowCreateModal(false);
    setShowValidationModal(true);
  };

  // Validation runner
  const runUpdateValidationFlow = (serverData) => {
    setPendingResourceData(serverData);
    setShowUpdateResourceModal(false);
    setShowValidationModal(true);
  };

  const onShowCreateResourceModal = () => {
    setAction(ActionState.Create);
    setShowCreateModal(true);
  }

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await firmwareService.listExistingFirmwareResources();
      setPackages(data || []);
    } catch (err) {
      setAlertConfig({
        show: true,
        type: 'danger',
        title: 'Communication Error',
        message: `Failed to load firmware resources: ${err.message}`,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onShowUpdateResourceModal = (data) =>{
    setAction(ActionState.Update);
    setShowUpdateResourceModal(true);
    setPendingResourceData(data);
  }

  const handleUpdate = async () => {
    setShowUpdateResourceModal(false);
    setShowValidationModal(true);
    
    try {
      await firmwareService.updateResource(pendingResourceData);
      setPendingResourceData(INITIAL_RESOURCE);
      setAlertConfig({
        show: true,
        type: 'success',
        title: 'Resource Updated',
        message: `Resource "${pendingResourceData.serverLabel}" credentials have been updated successfully.`,
      });
      setShowValidationModal(false);
      loadData();
    } catch (err) {
      setAlertConfig({
        show: true,
        type: 'danger',
        title: 'Update Error',
        message: `Failed to update resource: ${err.message}`,
      });
    }
  };

  const handleDelete = async (resourceName, resourceVersion) => {
    try {
      await firmwareService.deleteFirmwareResource(resourceName, resourceVersion);
      setAlertConfig({
        show: true,
        type: 'success',
        title: 'Package Removed',
        message: `Firmware package "${resourceName}" & "${resourceVersion}" has been removed.`,
      });
      loadData();
    } catch (err) {
      setAlertConfig({
        show: true,
        type: 'danger',
        title: 'Deletion Error',
        message: `Failed to delete firmware package: ${err.message}`,
      });
    }
  };

  return (
    <div className="container-fluid px-0">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h4 className="fw-bold mb-1" style={{ color: '#0b2b3a' }}>
            <i className="bi bi-boxes text-primary me-2"></i> Firmware Packages Catalog
          </h4>
          <span className="text-muted small">
            Catalog of certified microwave vendor firmware binaries ready for rollouts
          </span>
        </div>

        <button
          className="btn btn-sm btn-primary"
          onClick={onShowCreateResourceModal}
        >
          <i className="bi bi-plus-lg me-1"></i> Register Resource
        </button>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-header bg-white py-3 border-bottom d-flex justify-content-between align-items-center">
          <span className="fw-semibold small text-uppercase text-secondary">
            Certified Packages ({packages.length})
          </span>
          {loading && <span className="spinner-border spinner-border-sm text-primary"></span>}
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 table-fixed">
            <thead>
              <tr>
                <th style={{ width: '17%' }}>Resource Name</th>
                <th style={{ width: '15%' }}>Version</th>
                <th style={{ width: '18%' }}>Server Label</th>
                <th style={{ width: '20%' }}>Source URI</th>
                <th style={{ width: '15%' }}>File Name</th>
                <th style={{ width: '10%' }} className="text-end pe-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {packages.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-4 text-muted small">
                    <i className="bi bi-inbox fs-3 d-block text-secondary mb-1"></i>
                    No firmware packages registered.
                  </td>
                </tr>
              ) : (
                  packages.map((pkg) => (
                    <tr key={pkg['firmwareResourceName']}>
                      <td>
                        <strong className="text-dark small">{pkg['firmwareResourceName']}</strong>
                      </td>
                      <td>
                        <span className="badge bg-light text-dark border">
                          {pkg['firmwareResourceVersion']}
                        </span>
                      </td>
                      <td>
                        <span className="badge bg-light text-dark border">
                          {pkg['serverLabel']}
                        </span>
                      </td>
                      <td>
                        <code className="text-primary small">{pkg['sourceUri']}</code>
                      </td>
                      <td className="small font-monospace text-secondary">{pkg['fileName']}</td>
                      <td className="text-end pe-3">
                        <div className="btn-group btn-group-sm">
                          <button
                            className="btn btn-outline-primary btn-sm py-0 px-2"
                            title="Edit Resource"
                            onClick={()=>onShowUpdateResourceModal(pkg)}
                          >
                            Edit
                          </button>
                           
                          <button
                            className="btn btn-outline-danger btn-sm py-0 px-2"
                            title="Delete Resource"
                            onClick={() => {
                              setAlertConfig({
                                show: true,
                                type: 'danger',
                                title: 'Confirm Deletion',
                                message: `Are you sure you want to delete resource "${pkg['firmwareResourceName']}" & "${pkg['firmwareResourceVersion']}"? This will deregister the endpoint from the network domain.`,
                                onConfirm: ()=>handleDelete(pkg['firmwareResourceName'], pkg['firmwareResourceVersion']),
                              });
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    
                    </tr>
                  ))
                )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <CreateResourceModal
        show={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSaveAndValidate={runCreateValidationFlow}
        initialData={pendingResourceData}
      />

      {showUpdateResourceModal && <UpdateResourceModal
        show={showUpdateResourceModal}
        onClose={() => setShowUpdateResourceModal(false)}
        resource={pendingResourceData}
        onUpdate={runUpdateValidationFlow}
      />}

      <ResourceValidationModal
        show={showValidationModal}
        validationSteps={SEQUENCE_STEPS}
        onClose={() => setShowValidationModal(false)}
        onSuccess={handleValidationSaveConfirmed}
        onRetry={() => runCreateValidationFlow(pendingResourceData)}
        formData={pendingResourceData}
        isBackToRegistration={resourceValidationFailed}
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


