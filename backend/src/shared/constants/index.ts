export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;
export const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
export const PROFILE_PICTURE_MAX_SIZE = 5 * 1024 * 1024; // 5MB
export const MAX_ATTACHMENTS = 10;
export const BCRYPT_SALT_ROUNDS = 10;
export const MAX_FAILED_LOGIN_ATTEMPTS = 5;
export const ACCOUNT_LOCK_DURATION_MS = 30 * 60 * 1000; // 30 minutes
export const PRESIGNED_URL_EXPIRY = 300; // 5 minutes

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
export const ALLOWED_DOCUMENT_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/plain',
];
export const ALLOWED_FILE_TYPES = [...ALLOWED_IMAGE_TYPES, ...ALLOWED_DOCUMENT_TYPES];

export const PROFILE_PICTURE_SIZE = 400;
export const THUMBNAIL_SIZE = 300;
