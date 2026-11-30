export const RESOURCE = Object.freeze({
    CREATE_MODAL_TITLE: 'Create Firmware Resource',
    CREATE_MODAL_ICON: 'bi bi-server me-2',
    CREATE_MODAL_BUTTON_LABEL: 'Validate & Register Resource',
    CREATE_MODAL_BUTTON_ICON: 'bi bi-shield-check me-1'
},{
    UPDATE_MODAL_TITLE: 'Update Firmware Resource',
    UPDATE_MODAL_ICON: 'bi bi-server me-2',
    CREATE_MODAL_BUTTON_LABEL: 'Validate & Update Resource',
    CREATE_MODAL_BUTTON_ICON: 'bi bi-shield-check me-1'
},{
    DELETE_MODAL_TITLE: 'Delete Firmware Resource',
    DELETE_MODAL_ICON: 'bi bi-server me-2',
    CREATE_MODAL_BUTTON_LABEL: 'Validate & Delete Resource',
    CREATE_MODAL_BUTTON_ICON: 'bi bi-shield-check me-1'
},{
    ALLOWED_EXTENSIONS: /\.(bin|tar\.gz|tgz|zip|cc|img|pkg|iso)$/i,
    SAFE_FILENAME_REGEX: /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/,
    SAFE_LABEL_REGEX: /^[a-zA-Z0-9][a-zA-Z0-9_-]{1,63}$/,
    ALLOWED_PROTOCOLS: ['sftp:', 'https:', 'http:', 'ftp:', 'scp:']
});