import { Request, Response, NextFunction } from 'express';
import { membershipService } from './membership.service';
import { sendSuccess } from '../../shared/utils/api-response';

class MembershipController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const membership = await membershipService.requestMembership(req.user!.sub, req.body);
      sendSuccess(res, membership, 201);
    } catch (error) {
      next(error);
    }
  }

  async getUserMemberships(req: Request, res: Response, next: NextFunction) {
    try {
      const status = (req.query as any).status;
      const memberships = await membershipService.getUserMemberships(req.user!.sub, status);
      sendSuccess(res, memberships);
    } catch (error) {
      next(error);
    }
  }

  async getInstitutionMemberships(req: Request, res: Response, next: NextFunction) {
    try {
      const { data, meta } = await membershipService.getInstitutionMemberships(
        req.params.institutionId as string,
        req.user!.sub,
        req.query as any
      );
      sendSuccess(res, data, 200, meta);
    } catch (error) {
      next(error);
    }
  }

  async updateMembership(req: Request, res: Response, next: NextFunction) {
    try {
      const membership = await membershipService.updateMembership(
        req.params.membershipId as string,
        req.user!.sub,
        req.body
      );
      sendSuccess(res, membership);
    } catch (error) {
      next(error);
    }
  }
  async removeMember(req: Request, res: Response, next: NextFunction) {
    try {
      await membershipService.removeMember(
        req.params.membershipId as string,
        req.user!.sub
      );
      sendSuccess(res, null, 204);
    } catch (error) {
      next(error);
    }
  }
}

export const membershipController = new MembershipController();
