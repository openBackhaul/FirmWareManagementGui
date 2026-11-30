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

export const STEP_THEMES = {
    idle: {
      bg: '#f8fafc',
      border: '#e2e8f0',
      badgeBg: '#e2e8f0',
      badgeColor: '#475569',
      titleColor: '#334155',
      shadow: 'none',
    },
    failed: {
      bg: '#fef2f2',
      border: '#fca5a5',
      badgeBg: '#dc2626',
      badgeColor: '#ffffff',
      titleColor: '#991b1b',
      shadow: '0 1px 2px rgba(220, 38, 38, 0.08)',
    },
    active: {
      bg: '#eef2ff',
      border: '#818cf8',
      badgeBg: '#4f46e5',
      badgeColor: '#ffffff',
      titleColor: '#1e1b4b',
      shadow: '0 0 0 2px rgba(99, 102, 241, 0.2)',
    },
    completed: {
      bg: '#f0fdf4',
      border: '#bbf7d0',
      badgeBg: '#16a34a',
      badgeColor: '#ffffff',
      titleColor: '#14532d',
      shadow: 'none',
    },
  };
  

export const PRESET_SCENARIOS = [
    { key: '204_happy', badge: '204 SUCCESS', title: 'Happy Path', tone: 'emerald' },
    { key: '409_conflict', badge: '409 ERR_1', title: 'FW Exists', tone: 'amber' },
    { key: '404_server_missing', badge: '404 ERR_2', title: 'No Server', tone: 'orange' },
    { key: '422_duplicate_source', badge: '422 ERR_3', title: 'Dup Source', tone: 'purple' },
    { key: '462_validation_fail', badge: '462 ERR_4', title: 'Val Failed', tone: 'rose' },
    { key: 'corner_normalization', badge: 'CORNER #1', title: 'Case / Slash', tone: 'slate' },
    { key: 'corner_empty', badge: 'CORNER #2', title: 'Empty / Bad URI', tone: 'slate' },
    { key: 'corner_crash', badge: 'CORNER #3', title: 'Crash Recovery', tone: 'slate' }
];


export const PRESET_CARD_STYLES = {
    emerald: 'border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/60 dark:bg-emerald-950/30 hover:bg-emerald-100/80 dark:hover:bg-emerald-900/40',
    amber: 'border-amber-200 dark:border-amber-800/60 bg-amber-50/60 dark:bg-amber-950/30 hover:bg-amber-100/80 dark:hover:bg-amber-900/40',
    orange: 'border-orange-200 dark:border-orange-800/60 bg-orange-50/60 dark:bg-orange-950/30 hover:bg-orange-100/80 dark:hover:bg-orange-900/40',
    purple: 'border-purple-200 dark:border-purple-800/60 bg-purple-50/60 dark:bg-purple-950/30 hover:bg-purple-100/80 dark:hover:bg-purple-900/40',
    rose: 'border-rose-200 dark:border-rose-800/60 bg-rose-50/60 dark:bg-rose-950/30 hover:bg-rose-100/80 dark:hover:bg-rose-900/40',
    slate: 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800'
};


export const PRESET_BADGE_STYLES = {
    emerald: 'text-emerald-700 dark:text-emerald-400',
    amber: 'text-amber-700 dark:text-amber-400',
    orange: 'text-orange-700 dark:text-orange-400',
    purple: 'text-purple-700 dark:text-purple-400',
    rose: 'text-rose-700 dark:text-rose-400',
    slate: 'text-indigo-600 dark:text-indigo-400'
};


export const CARD_PALETTES = [
    { badgeBg: '#dbeafe', badgeText: '#1d4ed8', border: '#93c5fd', selectedBg: '#eff6ff' }, // Blue
    { badgeBg: '#dcfce7', badgeText: '#15803d', border: '#86efac', selectedBg: '#f0fdf4' }, // Emerald
    { badgeBg: '#f3e8ff', badgeText: '#7e22ce', border: '#d8b4fe', selectedBg: '#faf5ff' }, // Purple
    { badgeBg: '#fef3c7', badgeText: '#b45309', border: '#fcd34d', selectedBg: '#fffbeb' }, // Amber
    { badgeBg: '#ffe4e6', badgeText: '#be123c', border: '#fda4af', selectedBg: '#fff1f2' }, // Rose
    { badgeBg: '#ccfbf1', badgeText: '#0f766e', border: '#5eead4', selectedBg: '#f0fdfa' }, // Teal
    { badgeBg: '#ffedd5', badgeText: '#c2410c', border: '#fdba74', selectedBg: '#fff7ed' }, // Orange
    { badgeBg: '#e0e7ff', badgeText: '#4338ca', border: '#a5b4fc', selectedBg: '#eef2ff' }, // Indigo
  ];
  
  