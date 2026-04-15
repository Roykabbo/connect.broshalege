import { Prisma } from '@prisma/client';
import { prisma } from '../../shared/database/prisma';
import { NotFoundError, ConflictError, ForbiddenError, BadRequestError } from '../../shared/errors';
import { buildPaginationMeta } from '../../shared/utils/api-response';
import { autoCreateGroupAndAddStudent, removeStudentFromGroup } from '../groups/group.service';
import { emitNotification } from '../notifications/notification.service';
import type {
  CreateMembershipInput,
  MembershipActionInput,
  InstitutionMembershipsQuery,
} from './membership.validators';

class MembershipService {
  async requestMembership(userId: string, data: CreateMembershipInput) {
    const institution = await prisma.institution.findUnique({
      where: { id: data.institution_id },
      select: { id: true, admin_id: true, name: true },
    });
    if (!institution) {
      throw new NotFoundError('Institution');
    }

    const requester = await prisma.user.findUnique({
      where: { id: userId },
      select: { full_name: true },
    });

    // Check existing membership
    const existing = await prisma.institutionMembership.findUnique({
      where: {
        user_id_institution_id: {
          user_id: userId,
          institution_id: data.institution_id,
        },
      },
    });

    if (existing) {
      if (existing.status === 'REJECTED') {
        // Allow re-request by updating back to PENDING
        const membership = await prisma.institutionMembership.update({
          where: { id: existing.id },
          data: {
            status: 'PENDING',
            role: data.role,
            batch: data.batch,
            department: data.department,
            program: data.program,
            student_id: data.student_id,
            enrollment_year: data.enrollment_year,
            graduation_year: data.graduation_year,
            rejection_reason: null,
          },
          include: {
            institution: {
              select: { id: true, name: true, slug: true, type: true, logo: true, city: true, country: true },
            },
          },
        });

        // Notify institution admin
        const notif = await prisma.notification.create({
          data: {
            user_id: institution.admin_id,
            type: 'MEMBERSHIP_REQUEST',
            title: 'New membership request',
            content: `${requester?.full_name ?? 'A student'} has requested to join ${institution.name}.`,
            related_id: membership.id,
            related_type: 'MEMBERSHIP',
          },
        });
        emitNotification(notif);

        return membership;
      }
      throw new ConflictError('Membership request already exists for this institution');
    }

    const membership = await prisma.institutionMembership.create({
      data: {
        user_id: userId,
        institution_id: data.institution_id,
        role: data.role,
        batch: data.batch,
        department: data.department,
        program: data.program,
        student_id: data.student_id,
        enrollment_year: data.enrollment_year,
        graduation_year: data.graduation_year,
      },
      include: {
        institution: {
          select: { id: true, name: true, slug: true, type: true, logo: true, city: true, country: true },
        },
      },
    });

    // Notify institution admin
    const notif = await prisma.notification.create({
      data: {
        user_id: institution.admin_id,
        type: 'MEMBERSHIP_REQUEST',
        title: 'New membership request',
        content: `${requester?.full_name ?? 'A student'} has requested to join ${institution.name}.`,
        related_id: membership.id,
        related_type: 'MEMBERSHIP',
      },
    });
    emitNotification(notif);

    return membership;
  }

  async getUserMemberships(userId: string, status?: string) {
    const where: Prisma.InstitutionMembershipWhereInput = { user_id: userId };
    if (status) {
      where.status = status as any;
    }

    const memberships = await prisma.institutionMembership.findMany({
      where,
      include: {
        institution: {
          select: { id: true, name: true, slug: true, type: true, logo: true, city: true, country: true },
        },
      },
      orderBy: { requested_at: 'desc' },
    });

    return memberships;
  }

  async getInstitutionMemberships(
    institutionId: string,
    adminId: string,
    query: InstitutionMembershipsQuery
  ) {
    const institution = await prisma.institution.findUnique({
      where: { id: institutionId },
      select: { admin_id: true },
    });
    if (!institution) {
      throw new NotFoundError('Institution');
    }
    if (institution.admin_id !== adminId) {
      throw new ForbiddenError('You are not the admin of this institution');
    }

    const where: Prisma.InstitutionMembershipWhereInput = {
      institution_id: institutionId,
      status: query.status as any,
    };
    if (query.batch) {
      where.batch = query.batch;
    }
    if (query.department) {
      where.department = { contains: query.department, mode: 'insensitive' };
    }

    const [memberships, total] = await Promise.all([
      prisma.institutionMembership.findMany({
        where,
        include: {
          user: {
            select: { id: true, full_name: true, profile_picture: true, email: true },
          },
        },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        orderBy: { requested_at: 'desc' },
      }),
      prisma.institutionMembership.count({ where }),
    ]);

    return { data: memberships, meta: buildPaginationMeta(query.page, query.limit, total) };
  }

  async updateMembership(membershipId: string, adminId: string, action: MembershipActionInput) {
    const membership = await prisma.institutionMembership.findUnique({
      where: { id: membershipId },
      include: {
        institution: { select: { admin_id: true, name: true } },
      },
    });

    if (!membership) {
      throw new NotFoundError('Membership');
    }
    if (membership.institution.admin_id !== adminId) {
      throw new ForbiddenError('You are not the admin of this institution');
    }
    if (membership.status !== 'PENDING') {
      throw new BadRequestError('Only pending memberships can be updated');
    }

    if (action.action === 'APPROVE') {
      const updated = await prisma.institutionMembership.update({
        where: { id: membershipId },
        data: {
          status: 'VERIFIED',
          verified_at: new Date(),
          verified_by: adminId,
        },
      });

      // Auto-create group and add student if they have department + batch
      if (membership.department && membership.batch) {
        await autoCreateGroupAndAddStudent(
          membership.user_id,
          membership.institution_id,
          membership.department,
          membership.batch
        );
      }

      // Notify student
      const notif = await prisma.notification.create({
        data: {
          user_id: membership.user_id,
          type: 'MEMBERSHIP_APPROVED',
          title: 'Membership approved!',
          content: `Your membership request to ${membership.institution.name} has been approved. Welcome!`,
          related_id: membershipId,
          related_type: 'MEMBERSHIP',
        },
      });
      emitNotification(notif);

      return updated;
    } else {
      const updated = await prisma.institutionMembership.update({
        where: { id: membershipId },
        data: {
          status: 'REJECTED',
          rejection_reason: action.rejection_reason,
        },
      });

      // Notify student
      const notif = await prisma.notification.create({
        data: {
          user_id: membership.user_id,
          type: 'MEMBERSHIP_REJECTED',
          title: 'Membership request rejected',
          content: action.rejection_reason
            ? `Your request to join ${membership.institution.name} was rejected: ${action.rejection_reason}`
            : `Your membership request to ${membership.institution.name} was not approved.`,
          related_id: membershipId,
          related_type: 'MEMBERSHIP',
        },
      });
      emitNotification(notif);

      return updated;
    }
  }

  async removeMember(membershipId: string, adminId: string) {
    const membership = await prisma.institutionMembership.findUnique({
      where: { id: membershipId },
      include: {
        institution: { select: { admin_id: true } },
      },
    });

    if (!membership) {
      throw new NotFoundError('Membership');
    }
    if (membership.institution.admin_id !== adminId) {
      throw new ForbiddenError('You are not the admin of this institution');
    }

    await prisma.institutionMembership.delete({
      where: { id: membershipId },
    });

    // Remove from group
    await removeStudentFromGroup(membership.user_id, membership.institution_id);
  }
}

export const membershipService = new MembershipService();
