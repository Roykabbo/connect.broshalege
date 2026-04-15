import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import sharp from 'sharp';
import { env } from '../../config';
import { THUMBNAIL_SIZE, PROFILE_PICTURE_SIZE } from '../constants';

class FileStorage {
  private uploadDir: string;
  private thumbnailDir: string;
  private profileDir: string;

  constructor() {
    this.uploadDir = path.resolve(env.UPLOAD_DIR);
    this.thumbnailDir = path.join(this.uploadDir, 'thumbnails');
    this.profileDir = path.join(this.uploadDir, 'profiles');
  }

  async init() {
    for (const dir of [this.uploadDir, this.thumbnailDir, this.profileDir]) {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    }
    console.log('Upload directories initialized');
  }

  generateFilename(originalName: string): string {
    const ext = path.extname(originalName).toLowerCase();
    const uniqueId = crypto.randomBytes(16).toString('hex');
    return `${uniqueId}${ext}`;
  }

  getUploadDir(): string {
    return this.uploadDir;
  }

  getProfileDir(): string {
    return this.profileDir;
  }

  getPublicUrl(filename: string, subdir?: string): string {
    const pathParts = subdir ? `/uploads/${subdir}/${filename}` : `/uploads/${filename}`;
    return pathParts;
  }

  async createThumbnail(sourcePath: string, filename: string): Promise<string> {
    const thumbnailName = `thumb_${filename.replace(path.extname(filename), '.jpeg')}`;
    const thumbnailPath = path.join(this.thumbnailDir, thumbnailName);

    await sharp(sourcePath)
      .resize(THUMBNAIL_SIZE, THUMBNAIL_SIZE, { fit: 'cover' })
      .jpeg({ quality: 80 })
      .toFile(thumbnailPath);

    return this.getPublicUrl(thumbnailName, 'thumbnails');
  }

  async processProfilePicture(sourcePath: string, filename: string): Promise<{
    storedName: string;
    publicUrl: string;
    storagePath: string;
  }> {
    const profileName = `profile_${filename.replace(path.extname(filename), '.jpeg')}`;
    const profilePath = path.join(this.profileDir, profileName);

    await sharp(sourcePath)
      .resize(PROFILE_PICTURE_SIZE, PROFILE_PICTURE_SIZE, { fit: 'cover' })
      .jpeg({ quality: 85 })
      .toFile(profilePath);

    // Remove the original temp file
    if (fs.existsSync(sourcePath)) {
      fs.unlinkSync(sourcePath);
    }

    return {
      storedName: profileName,
      publicUrl: this.getPublicUrl(profileName, 'profiles'),
      storagePath: profilePath,
    };
  }

  deleteFile(filePath: string) {
    const fullPath = path.isAbsolute(filePath) ? filePath : path.join(this.uploadDir, filePath);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  }

  deleteByPublicUrl(publicUrl: string) {
    // publicUrl looks like /uploads/filename or /uploads/profiles/filename
    const relativePath = publicUrl.replace(/^\/uploads\//, '');
    const fullPath = path.join(this.uploadDir, relativePath);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  }
}

export const fileStorage = new FileStorage();
