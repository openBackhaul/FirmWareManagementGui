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
    "firmwareResourceName": "ERICSSON-MINILINK-6352",
    "firmwareResourceVersion": "R23B04",
    "serverLabel": "BLR-SFTP-PRIMARY-01",
    "sourceUri": "sftp://10.184.22.15:22/firmware/ericsson/minilink-6352/",
    "fileName": "ML6352_R23B04_release.bin"
  },
  {
    "firmwareResourceName": "CERAGON-IP20C-XP",
    "firmwareResourceVersion": "12.8.0.4",
    "serverLabel": "BLR-SFTP-PRIMARY-01",
    "sourceUri": "sftp://10.184.22.15:22/firmware/ceragon/ip20c/",
    "fileName": "IP20C_12.8.0.4_signed.tar.gz"
  },
  {
    "firmwareResourceName": "NOKIA-WAVENCE-UBT-T",
    "firmwareResourceVersion": "24.11.2",
    "serverLabel": "MUM-HTTPS-REPO-02",
    "sourceUri": "https://backhaul.internal",
    "fileName": "UBT_T_24.11.2_pkg.zip"
  },
  {
    "firmwareResourceName": "HUAWEI-RTN-980L",
    "firmwareResourceVersion": "V100R022C10SPC300",
    "serverLabel": "DEL-SFTP-BACKUP-03",
    "sourceUri": "sftp://10.192.40.88:22/fw/huawei/rtn980/",
    "fileName": "RTN980L_V100R022C10SPC300.cc"
  },
  {
    "firmwareResourceName": "ERICSSON-MINILINK-6693",
    "firmwareResourceVersion": "R24A01",
    "serverLabel": "CHN-STAGING-SERVER-04",
    "sourceUri": "sftp://10.176.19.12:22/staging/minilink-6693/",
    "fileName": "ML6693_R24A01_img.bin"
  }
];
