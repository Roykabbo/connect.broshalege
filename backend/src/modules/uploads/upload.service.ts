import { prisma } from '../../shared/database/prisma';
import { NotFoundError, ForbiddenError } from '../../shared/errors';
import { fileStorage } from '../../shared/utils/file-storage';
import { ALLOWED_IMAGE_TYPES } from '../../shared/constants';

class UploadService {
  async createFileRecord(file: Express.Multer.File, uploaderId: string) {
    const isImage = ALLOWED_IMAGE_TYPES.includes(file.mimetype);
    let thumbnailUrl: string | null = null;

    if (isImage) {
      thumbnailUrl = await fileStorage.createThumbnail(file.path, file.filename);
    }

    const publicUrl = fileStorage.getPublicUrl(file.filename);

    const record = await prisma.file.create({
      data: {
        uploader_id: uploaderId,
        original_name: file.originalname,
        stored_name: file.filename,
        file_type: isImage ? 'IMAGE' : 'DOCUMENT',
        file_size: file.size,
        mime_type: file.mimetype,
        storage_path: file.path,
        public_url: publicUrl,
        thumbnail_url: thumbnailUrl,
        status: 'READY',
      },
    });

    return record;
  }

  async createMultipleFileRecords(files: Express.Multer.File[], uploaderId: string) {
    const records = await Promise.all(
      files.map((file) => this.createFileRecord(file, uploaderId))
    );
    return records;
  }

  async deleteFile(fileId: string, requesterId: string) {
    const file = await prisma.file.findUnique({ where: { id: fileId } });

    if (!file) {
      throw new NotFoundError('File');
    }

    if (file.uploader_id !== requesterId) {
      throw new ForbiddenError('You can only delete your own files');
    }

    // Delete from disk
    fileStorage.deleteByPublicUrl(file.public_url);
    if (file.thumbnail_url) {
      fileStorage.deleteByPublicUrl(file.thumbnail_url);
    }

    // Delete from DB
    await prisma.file.delete({ where: { id: fileId } });
  }
}

export const uploadService = new UploadService();
