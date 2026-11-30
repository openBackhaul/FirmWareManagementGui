import React, { useState, useEffect } from 'react';
import {REQUIRED_FIELDS, INITIAL_RESOURCE} from "./FirmwareResourceConstants";

export default function UpdateResourceModal({ show, onClose, resource, onUpdate}) {
    const [formData, setFormData] = useState(INITIAL_RESOURCE);
    const [errorMsg, setErrorMsg] = useState('');
    
    useEffect(() => { 
      setFormData((prev)=>({...prev, ...resource}));
    }, [resource]);

    if (!show) return null;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        setErrorMsg('');
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const missing = validateClientForm(formData) 
        if(missing.length > 0){
            setErrorMsg(`Bad Request : Missing required field(s): ${missing.join(', ')}.`);
            return;
        }
        onUpdate(formData);
        setFormData(INITIAL_RESOURCE);
    };

    const validateClientForm = (data = {}) => {
        return REQUIRED_FIELDS
          .filter((field) => !data[field.name]?.trim())
          .map((field) => field.label);
    };

    return (
        <div
            className="modal show d-block"
            tabIndex="-1"
            style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1040 }}
        >
            <div className="modal-dialog modal-dialog-centered modal-lg">
                <div className="modal-content shadow border-0" style={{ borderRadius: '8px' }}>
                    <div
                        className="modal-header"
                        style={{
                            backgroundColor: '#0067FF',
                            color: '#ffffff',
                            borderTopLeftRadius: '8px',
                            borderTopRightRadius: '8px',
                        }}
                    >
                        <h5 className="modal-title fs-6 fw-bold">
                            <i className="bi bi-server me-2"></i> Update Firmware Resource
                        </h5>
                        <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="modal-body p-4">
                            {errorMsg && (
                                <div className="alert alert-danger py-2 px-3 small mb-3">
                                    <i className="bi bi-exclamation-triangle-fill me-2"></i>
                                    {errorMsg}
                                </div>
                            )}

                            <div className="row g-3">
                                <div className="col-md-6">
                                    <label className="form-label small fw-semibold">Server Label *</label>
                                    <input
                                        type="text"
                                        className="form-control form-control-sm"
                                        name="serverLabel"
                                        placeholder="e.g. SFTP_Primary_DE"
                                        value={formData.serverLabel}
                                        onChange={handleChange}
                                        readOnly
                                        required
                                    />
                                    <div className="form-text small">Unique label in network domain.</div>
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label small fw-semibold">File Name *</label>
                                    <input
                                        type="text"
                                        className="form-control form-control-sm"
                                        name="fileName"
                                        placeholder="e.g. firmware_v1.0"
                                        value={formData.fileName}
                                        onChange={handleChange}
                                        readOnly
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label small fw-semibold">Resource Name *</label>
                                    <input
                                        type="text"
                                        className="form-control form-control-sm"
                                        name="firmwareResourceName"
                                        placeholder="e.g. HUAWEI-RTN-980L"
                                        value={formData.firmwareResourceName}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label small fw-semibold">Resource Version *</label>
                                    <input
                                        type="text"
                                        className="form-control form-control-sm"
                                        name="firmwareResourceVersion"
                                        placeholder="e.g. 12.8.0.4"
                                        value={formData.firmwareResourceVersion}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="col-md-12">
                                    <label className="form-label small fw-semibold">Source URI / Host *</label>
                                    <input
                                        type="text"
                                        className="form-control form-control-sm"
                                        name="sourceUri"
                                        placeholder="sftp://10.244.18.25/firmware"
                                        value={formData.sourceUri}
                                        onChange={handleChange}
                                        readOnly
                                        required
                                    />
                                    <div className="form-text small">Protocol and target directory path.</div>
                                </div>
                            </div>
                        </div>

                        <div className="modal-footer bg-light py-2">
                            <button type="button" className="btn btn-sm btn-outline-secondary px-3" onClick={onClose}>
                                Cancel
                            </button>
                            <button type="submit" className="btn btn-sm btn-primary px-3">
                                <i className="bi bi-shield-check me-1"></i> Validate & Update Resource
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}


