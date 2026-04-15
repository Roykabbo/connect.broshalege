import { prisma } from '../../shared/database/prisma';
import { getIO } from '../../shared/socket/socket';
import { NotFoundError, ForbiddenError } from '../../shared/errors';
import { isUserCRInInstitution } from '../groups/group.service';

class CRLoungeService {
  async ensureCRLounge(institutionId: string) {
    return prisma.cRLounge.upsert({
      where: { institution_id: institutionId },
      create: { institution_id: institutionId },
      update: {},
    });
  }

  async getLoungeForInstitution(institutionId: string, userId: string) {
    const isCR = await isUserCRInInstitution(userId, institutionId);
    const isAdmin = await this.isAdminOfInstitution(userId, institutionId);
    if (!isCR && !isAdmin) throw new ForbiddenError('Only CRs and institution admins can access the CR Lounge');

    const lounge = await prisma.cRLounge.findUnique({
      where: { institution_id: institutionId },
      include: { institution: { select: { id: true, name: true } } },
    });
    if (!lounge) throw new NotFoundError('CR Lounge');

    const activeCRs = await prisma.groupMember.findMany({
      where: { role: 'CR', group: { institution_id: institutionId, status: 'ACTIVE' } },
      include: {
        user: { select: { id: true, full_name: true, profile_picture: true } },
        group: { select: { name: true } },
      },
    });

    return {
      id: lounge.id,
      institution: lounge.institution,
      active_crs: activeCRs.map(m => ({
        id: m.user.id,
        full_name: m.user.full_name,
        profile_picture: m.user.profile_picture,
        group_name: m.group.name,
      })),
    };
  }

  async getMessages(institutionId: string, userId: string, before?: string, limit = 50) {
    const isCR = await isUserCRInInstitution(userId, institutionId);
    const isAdmin = await this.isAdminOfInstitution(userId, institutionId);
    if (!isCR && !isAdmin) throw new ForbiddenError('Only CRs and institution admins can access the CR Lounge');

    const lounge = await prisma.cRLounge.findUnique({ where: { institution_id: institutionId } });
    if (!lounge) throw new NotFoundError('CR Lounge');

    const messages = await prisma.cRLoungeMessage.findMany({
      where: {
        lounge_id: lounge.id,
        ...(before && { created_at: { lt: new Date(before) } }),
      },
      include: {
        sender: { select: { id: true, full_name: true, profile_picture: true } },
      },
      orderBy: { created_at: 'desc' },
      take: limit,
    });

    // Add group_name to sender info
    const enriched = await Promise.all(
      messages.map(async msg => {
        const groupMember = await prisma.groupMember.findFirst({
          where: { user_id: msg.sender_id, role: 'CR', group: { institution_id: institutionId } },
          include: { group: { select: { name: true } } },
        });
        return {
          ...msg,
          sender: {
            ...msg.sender,
            group_name: groupMember?.group.name ?? null,
          },
        };
      })
    );

    return { messages: enriched.reverse(), meta: { has_more: messages.length === limit } };
  }

  async sendMessage(institutionId: string, senderId: string, content: string) {
    const isCR = await isUserCRInInstitution(senderId, institutionId);
    if (!isCR) throw new ForbiddenError('Only active CRs can send messages in the CR Lounge');

    const lounge = await prisma.cRLounge.findUnique({ where: { institution_id: institutionId } });
    if (!lounge) throw new NotFoundError('CR Lounge');

    const message = await prisma.cRLoungeMessage.create({
      data: { lounge_id: lounge.id, sender_id: senderId, content },
      include: { sender: { select: { id: true, full_name: true, profile_picture: true } } },
    });

    const groupMember = await prisma.groupMember.findFirst({
      where: { user_id: senderId, role: 'CR', group: { institution_id: institutionId } },
      include: { group: { select: { name: true } } },
    });

    const enrichedMessage = {
      ...message,
      sender: { ...message.sender, group_name: groupMember?.group.name ?? null },
    };

    try {
      const io = getIO();
      io.to(`cr_lounge:${lounge.id}`).emit('cr_lounge:message', {
        lounge_id: lounge.id,
        message: enrichedMessage,
      });
    } catch { /* non-fatal */ }

    return enrichedMessage;
  }

  private async isAdminOfInstitution(userId: string, institutionId: string) {
    const inst = await prisma.institution.findUnique({
      where: { id: institutionId },
      select: { admin_id: true },
    });
    return inst?.admin_id === userId;
  }
}

export const crLoungeService = new CRLoungeService();
