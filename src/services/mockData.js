/**
 * Mock datasets matching backend OpenAPI specifications (TELSDN-7227, TELSDN-7228)
 * Server schema: { server-label, user-name, password, ssh-key }
 */
export const initialMockServers = [
  {
    'server-label': 'SFTP_Repo_01',
    'user-name': 'fw_admin',
    'password': '',
    'ssh-key': 'ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQC3... (OpenSSH Key)',
    'is-complete': true,
  },
  {
    'server-label': 'SFTP_Primary_DE',
    'user-name': 'deployer',
    'password': 'SecurePassword2026!',
    'ssh-key': '',
    'is-complete': true,
  },
  {
    'server-label': 'SFTP_Backup_02',
    'user-name': 'admin_backup',
    'password': '',
    'ssh-key': '',
    'is-complete': false,
  },
];

export const initialMockFirmwareResources = [
  {
    'firmware-resource-name': 'V200R021C00',
    'firmware-resource-version': 'v2.1',
    'server-label': 'SFTP_Repo_01',
    'source-uri': 'sftp://10.244.18.25/firmware',
    'file-name': 'rtn950-v210.bin',
  },
  {
    'firmware-resource-name': 'V200R019C10',
    'firmware-resource-version': 'v1.9',
    'server-label': 'SFTP_Primary_DE',
    'source-uri': 'sftp://10.244.30.22/packages',
    'file-name': 'rtn950-v190.bin',
  },
  {
    'firmware-resource-name': 'ML8600_SYS',
    'firmware-resource-version': 'R14B',
    'server-label': 'SFTP_Primary_DE',
    'source-uri': 'sftp://10.244.30.22/packages',
    'file-name': 'ml8600_r14b.pkg',
  },
  {
    'firmware-resource-name': 'ALC_CORE',
    'firmware-resource-version': 'v4.8.2',
    'server-label': 'SFTP_Primary_DE',
    'source-uri': 'sftp://10.244.30.22/packages',
    'file-name': 'alc_482.img',
  },
];
