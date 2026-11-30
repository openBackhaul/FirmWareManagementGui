import apiClient from '../api/apiClient.js';
import { initialMockFirmwareResources } from './mockData.js';

let mockFirmwareResources = [...initialMockFirmwareResources];

export const isMockFallbackEnabled = () => {
  return (import.meta.env?.VITE_ENABLE_MOCK_FALLBACK ?? 'true') === 'true';
};


export const resetMockFirmware = () => {
  mockFirmwareResources = [...initialMockFirmwareResources];
};

export const firmwareService = {
  /**
   * Fetch all registered firmware resources
   */
  async listExistingFirmwareResources() {
    try {
      const res = await apiClient.post('/v1/list-existing-firmware-resources', {}, { journey: 'firmware-catalog' });
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled()) {
        return [...mockFirmwareResources];
      }
      throw err;
    }
  },

  /**
   * Register a new firmware resource
   */
  async createResource(resource) {
    const payload = {
      'firmware-resource-name': resource.firmwareResourceName,
      'firmware-resource-version': resource.firmwareResourceVersion,
      'server-label': resource.serverLabel,
      'source-uri': resource.sourceUri,
      'file-name': resource.fileName
    }
    try {
      const res = await apiClient.post('/v1/create-firmware-resource', payload, { journey: 'resource-creation' });
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled()) {
        mockFirmwareResources.push(resource);
        return { success: true };
      }
      throw err;
    }
  },

   /**
   * Update an existing resource
   */
  async updateResource(resource) {
    const payload = {
      ...(resource.firmwareResourceName && {'firmware-resource-name': resource.firmwareResourceName}),
      ...(resource.firmwareResourceVersion && {'firmware-resource-version': resource.firmwareResourceVersion}),
      ...(resource.serverLabel && {'server-label': resource.serverLabel}),
      ...(resource.sourceUri && {'source-uri': resource.sourceUri}),
      ...(resource.fileName && {'file-name': resource.fileName})
    }

    try {
      const res = await apiClient.post('/v1/update-firmware-resource', payload, { journey: 'resource-update' });
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled()) {
        mockFirmwareResources = mockFirmwareResources.map((s) => {
          if (s['serverLabel'] === resource.serverLabel) {
            return {
              ...s,
              ...payload
            };
          }
          return s;
        });
        return { success: true, message: 'Resource updated in mock mode' };
      }
      throw err;
    }
  },


  /**
   * Delete a firmware resource
   */
  async deleteFirmwareResource(resourceName, resourceVersion) {
    const payload = { 
      'firmware-resource-name': resourceName,
      'firmware-resource-version': resourceVersion
    }

    try {
      const res = await apiClient.post('/v1/delete-firmware-resource', payload, { journey: 'firmware-catalog' });
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled()) {
        mockFirmwareResources = mockFirmwareResources.filter(
          (r) => r['firmware-resource-name'] !== resourceName
        );
        return { success: true };
      }
      throw err;
    }
  },
};

export default firmwareService;


