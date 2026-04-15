import multer from 'multer';
import path from 'path';
import crypto from 'crypto';
import { env } from '../config';
import {
  MAX_FILE_SIZE,
  PROFILE_PICTURE_MAX_SIZE,
  ALLOWED_FILE_TYPES,
  ALLOWED_IMAGE_TYPES,
} from '../shared/constants';
import { BadRequestError } from '../shared/errors';

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, path.resolve(env.UPLOAD_DIR));
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueId = crypto.randomBytes(16).toString('hex');
    cb(null, `${uniqueId}${ext}`);
  },
});

function fileFilter(_req: Express.Request, file: Express.Multer.File, cb: multer.FileFilterCallback) {
  if (!ALLOWED_FILE_TYPES.includes(file.mimetype)) {
    cb(new BadRequestError(`File type ${file.mimetype} is not allowed`));
    return;
  }
  cb(null, true);
}

function imageFilter(_req: Express.Request, file: Express.Multer.File, cb: multer.FileFilterCallback) {
  if (!ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
    cb(new BadRequestError('Only image files (JPEG, PNG, GIF, WebP) are allowed'));
    return;
  }
  cb(null, true);
}

export const uploadFiles = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE },
});

export const uploadProfilePicture = multer({
  storage,
  fileFilter: imageFilter,
  limits: { fileSize: PROFILE_PICTURE_MAX_SIZE },
});
