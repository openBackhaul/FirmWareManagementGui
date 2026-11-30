// Internal seed data for RunningDS
export const REQUIRED_FIELDS = [
    { label: 'Resource Name', name: 'firmwareResourceName' },
    { label: 'Resource Version', name: 'firmwareResourceVersion' },
    { label: 'Server Label', name: 'serverLabel' },
    { label: 'Source URI / Host', name: 'sourceUri' },
    { label: 'File Name', name: 'fileName' }
];

export const INITIAL_RESOURCE = {
    firmwareResourceName: '',
    firmwareResourceVersion: '',
    serverLabel: '',
    sourceUri: '',
    fileName: ''
};

export const GET_STEP_BOOTSTRAP_CLASSES = (statusKey) => {
    switch (statusKey) {
      case "failed":
        return {
          row: "bg-danger-subtle border border-danger-subtle shadow-sm",
          badge: "bg-danger text-white",
          title: "text-danger-emphasis",
        };
      case "active":
        return {
          row: "bg-primary-subtle border border-primary-subtle shadow-sm",
          badge: "bg-primary text-white",
          title: "text-primary-emphasis",
        };
      case "completed":
        return {
          row: "bg-success-subtle border border-success-subtle",
          badge: "bg-success text-white",
          title: "text-success-emphasis",
        };
      default:
        return {
          row: "bg-light border border-secondary-subtle",
          badge: "bg-secondary text-white",
          title: "text-dark",
        };
    }
  };
// Internal seed data for RunningDS
export const INITIAL_SERVERS = [
    { label: 'prod-fw-server-01', host: 'https://fw1.internal.net', status: 'ONLINE' },
    { label: 'edge-repo-eu', host: 'https://fw-eu.internal.net', status: 'ONLINE' },
    { label: 'lab-staging-02', host: 'https://fw-lab.internal.net', status: 'ONLINE' }
];

export const INITIAL_FIRMWARE_RESOURCES = [
    {
        id: 'fw-101',
        firmwareResourceName: 'bios-uefi-core',
        firmwareResourceVersion: '2.4.0',
        serverLabel: 'prod-fw-server-01',
        sourceUri: 'https://fw1.internal.net/releases/bios',
        fileName: 'uefi-core-2.4.0.bin',
        createdAt: '2026-11-20T09:15:00Z'
    },
    {
        id: 'fw-102',
        firmwareResourceName: 'nic-intel-x710',
        firmwareResourceVersion: '1.18.2',
        serverLabel: 'edge-repo-eu',
        sourceUri: 'https://fw-eu.internal.net/deivers/nic',
        fileName: 'x710-nvm-1.18.2.img',
        createdAt: '2026-11-20T14:30:00Z'
    },
    {
        id: 'fw-103',
        firmwareResourceName: 'nic-intel-x710',
        firmwareResourceVersion: '1.18.2',
        serverLabel: 'edge-repo-eq',
        sourceUri: 'https://fw-eu.internal.net/deivers/niv',
        fileName: 'x710-nvm-1.18.2.img',
        createdAt: '2026-11-20T14:30:00Z'
    } 
];

export const ActionState = {
    Create: 'CREATE',
    Update: 'UPDATE',
}
// Iterate existing FirmwareResources; compare (serverLabel, sourceUri, fileName) (422 if documented)

export const SEQUENCE_STEPS = [
    {
        id: 1,
        title: 'Receive Request',
        actor: 'requestor → createFirmwareResource',
        desc: 'Parse payload { firmwareResourceName, firmwareResourceVersion, serverLabel, sourceUri, fileName }'
    },
    {
        id: 2,
        title: 'Check Resource Existence',
        actor: 'createFirmwareResource → RunningDS',
        desc: 'Verify if FirmwareResource (name + version) already exists in RunningDS (409 if exists)'
    },
    {
        id: 3,
        title: 'Check Server Existence',
        actor: 'createFirmwareResource → RunningDS',
        desc: 'Verify if serverLabel exists in RunningDS (404 if missing)'
    },
    {
        id: 4,
        title: 'Check Duplicate Source',
        actor: 'createFirmwareResource ↻ RunningDS',
        desc: 'Iterate existing FirmwareResources; compare (serverLabel, sourceUri, fileName) (422 if documented)'
    },
    {
        id: 5,
        title: 'Rollback & Unlock',
        actor: 'createFirmwareResource → DS & Requestor',
        desc: 'If failed: unlock & return 462. If passed: overwrite RunningDS ← CandidateDS, unlock & return 204'
    }
];

export const RESOURCE_ERRORS = {
    409: {
      status: 409,
      code: 'ERR_RESOURCE_ALREADY_EXISTS',
      buildMessage: ({ firmwareResourceName, firmwareResourceVersion }) =>
        `Conflict (409): FirmwareResource "${firmwareResourceName}" v${firmwareResourceVersion} already exists in RunningDS.`,
    },
    404: {
      status: 404,
      code: 'ERR_SERVER_NOT_FOUND',
      buildMessage: ({ serverLabel }) =>
        `Not Found (404): Server "${serverLabel}" does not exist in RunningDS.`,
    },
    422: {
      status: 422,
      code: 'ERR_DUPLICATE_SOURCE_TUPLE',
      buildMessage: ({ serverLabel, sourceUri, fileName }) =>
        `Unprocessable Entity (422): Combination of serverLabel ("${serverLabel}"), sourceUri ("${sourceUri}"), and fileName ("${fileName}") is already documented.`,
    },
    462: {
      status: 462,
      code: 'ERR_P1_VALIDATION_FAILED',
      buildMessage: ({ fileName }) =>
        `Validation Failed (462): p1ValidationManager rejected "${fileName}". CandidateDS rolled back and locks released.`,
    },
  };

 


  