import apiClient from '../api/apiClient.js';
import { initialMockServers } from './mockData.js';

// In-memory store for local mock fallback
let mockServers = [...initialMockServers];

export const isMockFallbackEnabled = () => {
  return (import.meta.env?.VITE_ENABLE_MOCK_FALLBACK ?? 'true') === 'true';
};

export const resetMockServers = () => {
  mockServers = [...initialMockServers];
};

export const serverService = {
  /**
   * Fetch all configured servers (TELSDN-7066, TELSDN-7155)
   * Matches spec: POST /v1/list-existing-servers
   */
  async listExistingServers() {
    try {
      const res = await apiClient.post('/v1/list-existing-servers', {}, { journey: 'server-configuration' });
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled()) {
        return [...mockServers];
      }
      throw err;
    }
  },

  /**
   * Fetch servers with incomplete credentials (TELSDN-7067, TELSDN-7157)
   * Matches spec: POST /v1/list-incomplete-servers -> returns string[] of labels
   */
  async listIncompleteServers() {
    try {
      const res = await apiClient.post('/v1/list-incomplete-servers', {}, { journey: 'server-configuration' });
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled()) {
        return mockServers.filter((s) => !s['is-complete']).map((s) => s['server-label']);
      }
      throw err;
    }
  },

  /**
   * Create a new server (TELSDN-7068, TELSDN-7163, TELSDN-7164)
   * Matches spec: POST /v1/create-server
   * Payload: { 'server-label', 'user-name', 'password', 'ssh-key' }
   */
  async createServer(serverData) {
    const payload = {
      'server-label': serverData.serverLabel.trim(),
      'user-name': serverData.userName ? serverData.userName.trim() : '',
      'password': serverData.password || '',
      'ssh-key': serverData.sshKey ? serverData.sshKey.trim() : '',
    };

    try {
      const res = await apiClient.post('/v1/create-server', payload, { journey: 'server-creation' });
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled()) {
        // Mock duplicate check (TELSDN-7163)
        const exists = mockServers.some((s) => s['server-label'].toLowerCase() === payload['server-label'].toLowerCase());
        if (exists) {
          const conflictErr = new Error('Server label already exists.');
          conflictErr.userMessage = `Server label "${payload['server-label']}" already exists in RunningDS (HTTP 409).`;
          conflictErr.response = { status: 409 };
          throw conflictErr;
        }

        const isComplete = Boolean((payload['password'] || payload['ssh-key']) && payload['user-name']);
        const newServer = {
          ...payload,
          'is-complete': isComplete,
        };
        mockServers.push(newServer);
        return { success: true };
      }
      throw err;
    }
  },

  /**
   * Update an existing server (TELSDN-7069, TELSDN-7165)
   * Matches spec: POST /v1/update-server
   * Payload: { 'server-label', 'user-name', 'password', 'ssh-key' }
   */
  async updateServer(serverData) {
    const payload = {
      'server-label': serverData.serverLabel,
      ...(serverData.userName !== undefined && { 'user-name': serverData.userName.trim() }),
      ...(serverData.password && { 'password': serverData.password }),
      ...(serverData.sshKey !== undefined && { 'ssh-key': serverData.sshKey.trim() }),
    };

    try {
      const res = await apiClient.post('/v1/update-server', payload, { journey: 'server-update' });
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled()) {
        const index = mockServers.findIndex((s) => s['server-label'] === serverData.serverLabel);
        if (index === -1) {
          const notFoundErr = new Error('Server not found');
          notFoundErr.userMessage = `Server "${serverData.serverLabel}" not found in RunningDS (HTTP 404).`;
          notFoundErr.response = { status: 404 };
          throw notFoundErr;
        }

        const current = mockServers[index];
        const updated = {
          ...current,
          ...payload,
          'password': payload['password'] || current.password,
          'is-complete': Boolean((payload['password'] || payload['ssh-key'] || current.password || current['ssh-key']) && (payload['user-name'] || current['user-name'])),
        };
        mockServers[index] = updated;
        return { success: true };
      }
      throw err;
    }
  },

  /**
   * Delete an existing server
   * Matches spec: POST /v1/delete-server
   * Payload: { 'server-label': serverLabel }
   */
  async deleteServer(serverLabel) {
    try {
      const res = await apiClient.post('/v1/delete-server', { 'server-label': serverLabel }, { journey: 'server-deletion' });
      return res.data;
    } catch (err) {
      if (isMockFallbackEnabled()) {
        // Mock referenced check (HTTP 463)
        if (serverLabel === 'SFTP_Repo_01') {
          const refErr = new Error('Referenced server');
          refErr.userMessage = `Cannot delete server "${serverLabel}": it is referenced by FirmwareResource "V200R021C00 v2.1" (HTTP 463).`;
          refErr.response = { status: 463 };
          throw refErr;
        }
        mockServers = mockServers.filter((s) => s['server-label'] !== serverLabel);
        return { success: true };
      }
      throw err;
    }
  },
};

export default serverService;
