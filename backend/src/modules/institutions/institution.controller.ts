import { Request, Response, NextFunction } from 'express';
import { institutionService } from './institution.service';
import { sendSuccess } from '../../shared/utils/api-response';

class InstitutionController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const institution = await institutionService.create(req.user!.sub, req.body);
      sendSuccess(res, institution, 201);
    } catch (error) {
      next(error);
    }
  }

  async getMyInstitution(req: Request, res: Response, next: NextFunction) {
    try {
      const institution = await institutionService.getMyInstitution(req.user!.sub);
      sendSuccess(res, institution);
    } catch (error) {
      next(error);
    }
  }

  async search(req: Request, res: Response, next: NextFunction) {
    try {
      const { data, meta } = await institutionService.search(req.query as any);
      sendSuccess(res, data, 200, meta);
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const institution = await institutionService.getById(req.params.institutionId as string);
      sendSuccess(res, institution);
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const institution = await institutionService.update(
        req.params.institutionId as string,
        req.user!.sub,
        req.body
      );
      sendSuccess(res, institution);
    } catch (error) {
      next(error);
    }
  }

  async updateLogo(req: Request, res: Response, next: NextFunction) {
    try {
      const institution = await institutionService.updateLogo(
        req.params.institutionId as string,
        req.user!.sub,
        req.file!
      );
      sendSuccess(res, institution);
    } catch (error) {
      next(error);
    }
  }

  async updateStructure(req: Request, res: Response, next: NextFunction) {
    try {
      const institution = await institutionService.updateStructure(
        req.params.institutionId as string,
        req.user!.sub,
        req.body
      );
      sendSuccess(res, institution);
    } catch (error) {
      next(error);
    }
  }
  async getMembers(req: Request, res: Response, next: NextFunction) {
    try {
      const { data, meta } = await institutionService.getMembers(
        req.params.institutionId as string,
        req.user!.sub,
        req.query as any
      );
      sendSuccess(res, data, 200, meta);
    } catch (error) {
      next(error);
    }
  }
}

export const institutionController = new InstitutionController();
