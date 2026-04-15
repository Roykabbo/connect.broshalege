import { prisma } from '../../shared/database/prisma';
import { NotFoundError, ForbiddenError, BadRequestError } from '../../shared/errors';
import { buildPaginationMeta } from '../../shared/utils/api-response';

export async function autoCreateGroupAndAddStudent(
  userId: string,
  institutionId: string,
  department: string,
  batch: string
) {
  const groupName = `${department} — ${batch}`;

  const group = await prisma.group.upsert({
    where: {
      institution_id_department_batch: { institution_id: institutionId, department, batch },
    },
    create: { institution_id: institutionId, department, batch, name: groupName, status: 'ACTIVE' },
    update: {},
  });

  await prisma.groupMember.upsert({
    where: { group_id_user_id: { group_id: group.id, user_id: userId } },
    create: { group_id: group.id, user_id: userId, role: 'MEMBER' },
    update: {},
  });

  return group;
}

export async function removeStudentFromGroup(userId: string, institutionId: string) {
  const membership = await prisma.groupMember.findFirst({
    where: { user_id: userId, group: { institution_id: institutionId } },
  });
  if (membership) {
    await prisma.groupMember.delete({ where: { id: membership.id } });
    // If this user was CR, clear the CR slot on the group
    await prisma.group.updateMany({
      where: { cr_user_id: userId, institution_id: institutionId },
      data: { cr_user_id: null },
    });
  }
}

export async function getInstitutionGroups(
  institutionId: string,
  status = 'ACTIVE',
  department?: string
) {
  return prisma.group.findMany({
    where: {
      institution_id: institutionId,
      status: status as 'ACTIVE' | 'ARCHIVED',
      ...(department && { department: { contains: department, mode: 'insensitive' } }),
    },
    include: {
      cr_user: { select: { id: true, full_name: true, profile_picture: true } },
      _count: { select: { members: true } },
    },
    orderBy: [{ department: 'asc' }, { batch: 'asc' }],
  });
}

export async function getGroupById(groupId: string) {
  return prisma.group.findUnique({
    where: { id: groupId },
    include: {
      institution: { select: { id: true, name: true, logo: true } },
      cr_user: { select: { id: true, full_name: true, profile_picture: true } },
      _count: { select: { members: true } },
    },
  });
}

export async function getGroupMembers(groupId: string, page = 1, limit = 50, role?: string) {
  const where: any = { group_id: groupId };
  if (role) where.role = role;

  const [members, total] = await Promise.all([
    prisma.groupMember.findMany({
      where,
      include: { user: { select: { id: true, full_name: true, profile_picture: true } } },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { joined_at: 'asc' },
    }),
    prisma.groupMember.count({ where }),
  ]);

  return { members, meta: buildPaginationMeta(page, limit, total) };
}

export async function assignCR(groupId: string, newCrUserId: string) {
  return prisma.$transaction(async (tx) => {
    const membership = await tx.groupMember.findUnique({
      where: { group_id_user_id: { group_id: groupId, user_id: newCrUserId } },
    });
    if (!membership) throw new BadRequestError('User is not a member of this group');

    const currentGroup = await tx.group.findUnique({
      where: { id: groupId },
      include: { cr_user: { select: { id: true, full_name: true } } },
    });

    // Demote current CR to MEMBER
    await tx.groupMember.updateMany({
      where: { group_id: groupId, role: 'CR' },
      data: { role: 'MEMBER' },
    });

    // Elevate new CR
    await tx.groupMember.update({
      where: { group_id_user_id: { group_id: groupId, user_id: newCrUserId } },
      data: { role: 'CR' },
    });

    const updatedGroup = await tx.group.update({
      where: { id: groupId },
      data: { cr_user_id: newCrUserId },
      include: { cr_user: { select: { id: true, full_name: true } } },
    });

    await tx.notification.create({
      data: {
        user_id: newCrUserId,
        type: 'CR_ASSIGNED',
        title: 'You are now a Class Representative',
        content: `You have been assigned as CR for ${updatedGroup.name}.`,
        related_id: groupId,
        related_type: 'GROUP',
      },
    });

    return { group: updatedGroup, previous_cr: currentGroup?.cr_user };
  });
}

export async function removeCR(groupId: string) {
  return prisma.$transaction(async (tx) => {
    await tx.groupMember.updateMany({
      where: { group_id: groupId, role: 'CR' },
      data: { role: 'MEMBER' },
    });
    return tx.group.update({
      where: { id: groupId },
      data: { cr_user_id: null },
    });
  });
}

export async function archiveGroup(groupId: string) {
  return prisma.group.update({
    where: { id: groupId },
    data: { status: 'ARCHIVED' },
  });
}

export async function isUserCRInInstitution(userId: string, institutionId: string) {
  const crMember = await prisma.groupMember.findFirst({
    where: { user_id: userId, role: 'CR', group: { institution_id: institutionId } },
  });
  return !!crMember;
}

export async function getUserGroup(userId: string, institutionId: string) {
  return prisma.groupMember.findFirst({
    where: { user_id: userId, group: { institution_id: institutionId } },
    include: {
      group: {
        include: {
          cr_user: { select: { id: true, full_name: true, profile_picture: true } },
        },
      },
    },
  });
}

export async function verifyGroupAccess(
  userId: string,
  groupId: string
): Promise<{ isMember: boolean; isCR: boolean; isAdmin: boolean; institutionId: string }> {
  const group = await prisma.group.findUnique({
    where: { id: groupId },
    include: { institution: { select: { admin_id: true } } },
  });
  if (!group) throw new NotFoundError('Group');

  const isAdmin = group.institution.admin_id === userId;
  const member = await prisma.groupMember.findUnique({
    where: { group_id_user_id: { group_id: groupId, user_id: userId } },
  });

  // CRs of other groups in same institution can also view
  const isCRInInstitution = await isUserCRInInstitution(userId, group.institution_id);

  return {
    isMember: !!member || isCRInInstitution || isAdmin,
    isCR: member?.role === 'CR' || false,
    isAdmin,
    institutionId: group.institution_id,
  };
}
