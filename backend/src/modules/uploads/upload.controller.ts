import { Request, Response, NextFunction } from 'express';
import { uploadService } from './upload.service';
import { sendSuccess } from '../../shared/utils/api-response';
import { BadRequestError } from '../../shared/errors';

class UploadController {
  async uploadSingle(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.file) {
        throw new BadRequestError('No file provided');
      }
      const record = await uploadService.createFileRecord(req.file, req.user!.sub);
      sendSuccess(res, record, 201);
    } catch (error) {
      next(error);
    }
  }

  async uploadMultiple(req: Request, res: Response, next: NextFunction) {
    try {
      const files = req.files as Express.Multer.File[];
      if (!files || files.length === 0) {
        throw new BadRequestError('No files provided');
      }
      const records = await uploadService.createMultipleFileRecords(files, req.user!.sub);
      sendSuccess(res, records, 201);
    } catch (error) {
      next(error);
    }
  }

  async deleteFile(req: Request, res: Response, next: NextFunction) {
    try {
      await uploadService.deleteFile(req.params.fileId as string, req.user!.sub);
      sendSuccess(res, null, 204);
    } catch (error) {
      next(error);
    }
  }
}

export const uploadController = new UploadController();
