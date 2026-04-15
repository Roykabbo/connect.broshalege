import { Request, Response, NextFunction } from 'express';
import * as groupService from './group.service';
import { sendSuccess } from '../../shared/utils/api-response';
import { NotFoundError, ForbiddenError, BadRequestError } from '../../shared/errors';
import type { GroupsQuery, GroupMembersQuery, AssignCRInput } from './group.validators';

export const getInstitutionGroups = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { institutionId } = req.params as { institutionId: string };
    const { status, department } = req.query as unknown as GroupsQuery;
    const groups = await groupService.getInstitutionGroups(institutionId, status, department);
    const data = groups.map(g => ({ ...g, member_count: g._count.members, _count: undefined }));
    sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
};

export const getMyGroup = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.sub;
    const { institution_id } = req.query as { institution_id?: string };
    if (!institution_id) throw new BadRequestError('institution_id query param required');
    const groupMember = await groupService.getUserGroup(userId, institution_id);
    if (!groupMember) {
      sendSuccess(res, null);
      return;
    }
    const group = await groupService.getGroupById(groupMember.group_id);
    if (!group) {
      sendSuccess(res, null);
      return;
    }
    sendSuccess(res, { ...group, member_count: group._count.members, _count: undefined, my_role: groupMember.role });
  } catch (err) {
    next(err);
  }
};

export const getGroup = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { groupId } = req.params as { groupId: string };
    const userId = req.user!.sub;
    const access = await groupService.verifyGroupAccess(userId, groupId);
    if (!access.isMember) throw new ForbiddenError('Access denied');
    const group = await groupService.getGroupById(groupId);
    if (!group) throw new NotFoundError('Group');
    sendSuccess(res, { ...group, member_count: group._count.members, _count: undefined });
  } catch (err) {
    next(err);
  }
};

export const getGroupMembers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { groupId } = req.params as { groupId: string };
    const userId = req.user!.sub;
    const access = await groupService.verifyGroupAccess(userId, groupId);
    if (!access.isMember) throw new ForbiddenError('Access denied');
    const { page, limit, role } = req.query as unknown as GroupMembersQuery;
    const result = await groupService.getGroupMembers(groupId, page, limit, role);
    sendSuccess(res, result.members, 200, result.meta);
  } catch (err) {
    next(err);
  }
};

export const assignCR = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { groupId } = req.params as { groupId: string };
    const { user_id } = req.body as AssignCRInput;
    const result = await groupService.assignCR(groupId, user_id);
    sendSuccess(res, {
      group_id: groupId,
      new_cr: result.group.cr_user,
      previous_cr: result.previous_cr,
      message: `CR assigned. ${result.group.cr_user?.full_name} has been notified.`,
    });
  } catch (err) {
    next(err);
  }
};

export const removeCR = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { groupId } = req.params as { groupId: string };
    await groupService.removeCR(groupId);
    sendSuccess(res, { group_id: groupId, message: 'CR role removed.' });
  } catch (err) {
    next(err);
  }
};

export const archiveGroup = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { groupId } = req.params as { groupId: string };
    await groupService.archiveGroup(groupId);
    sendSuccess(res, {
      group_id: groupId,
      status: 'ARCHIVED',
      message: 'Group archived. Historical calendar and posts remain accessible read-only.',
    });
  } catch (err) {
    next(err);
  }
};
