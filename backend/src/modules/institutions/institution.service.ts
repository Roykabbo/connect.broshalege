import { Prisma } from '@prisma/client';
import { prisma } from '../../shared/database/prisma';
import { NotFoundError, ConflictError, ForbiddenError } from '../../shared/errors';
import { buildPaginationMeta } from '../../shared/utils/api-response';
import { crLoungeService } from '../cr-lounge/cr-lounge.service';
import { fileStorage } from '../../shared/utils/file-storage';
import type {
  CreateInstitutionInput,
  UpdateStructureInput,
  UpdateInstitutionInput,
  SearchInstitutionsQuery,
  InstitutionMembersQuery,
} from './institution.validators';

class InstitutionService {
  async create(adminId: string, data: CreateInstitutionInput) {
    // Check if admin already has an institution
    const existing = await prisma.institution.findFirst({ where: { admin_id: adminId } });
    if (existing) {
      throw new ConflictError('You already have an institution');
    }

    const slug = await this.generateSlug(data.name);

    const institution = await prisma.institution.create({
      data: {
        name: data.name,
        slug,
        type: data.type,
        country: data.country,
        city: data.city,
        contact_email: data.contact_email,
        website: data.website,
        description: data.description,
        structure: data.structure as unknown as Prisma.JsonObject,
        admin_id: adminId,
      },
    });

    // Auto-create CR Lounge for this institution
    await crLoungeService.ensureCRLounge(institution.id);

    return institution;
  }

  async getById(id: string) {
    const institution = await prisma.institution.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            memberships: { where: { status: 'VERIFIED' } },
          },
        },
      },
    });

    if (!institution) {
      throw new NotFoundError('Institution');
    }

    const { _count, ...rest } = institution;
    return { ...rest, member_count: _count.memberships };
  }

  async search(query: SearchInstitutionsQuery) {
    const where: Prisma.InstitutionWhereInput = {};

    if (query.q) {
      where.name = { contains: query.q, mode: 'insensitive' };
    }
    if (query.type) {
      where.type = query.type;
    }

    const [institutions, total] = await Promise.all([
      prisma.institution.findMany({
        where,
        select: {
          id: true,
          name: true,
          slug: true,
          type: true,
          logo: true,
          city: true,
          country: true,
          _count: {
            select: { memberships: { where: { status: 'VERIFIED' } } },
          },
        },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        orderBy: { name: 'asc' },
      }),
      prisma.institution.count({ where }),
    ]);

    const data = institutions.map(({ _count, ...inst }) => ({
      ...inst,
      member_count: _count.memberships,
    }));

    return { data, meta: buildPaginationMeta(query.page, query.limit, total) };
  }

  async getMyInstitution(adminId: string) {
    const institution = await prisma.institution.findFirst({
      where: { admin_id: adminId },
    });

    if (!institution) {
      throw new NotFoundError('Institution');
    }

    const [memberCount, pendingCount] = await Promise.all([
      prisma.institutionMembership.count({
        where: { institution_id: institution.id, status: 'VERIFIED' },
      }),
      prisma.institutionMembership.count({
        where: { institution_id: institution.id, status: 'PENDING' },
      }),
    ]);

    return { ...institution, member_count: memberCount, pending_count: pendingCount };
  }

  async update(institutionId: string, adminId: string, data: UpdateInstitutionInput) {
    const institution = await prisma.institution.findUnique({
      where: { id: institutionId },
      select: { admin_id: true },
    });
    if (!institution) throw new NotFoundError('Institution');
    if (institution.admin_id !== adminId) throw new ForbiddenError('You are not the admin of this institution');

    return prisma.institution.update({
      where: { id: institutionId },
      data,
    });
  }

  async updateLogo(institutionId: string, adminId: string, file: Express.Multer.File) {
    const institution = await prisma.institution.findUnique({
      where: { id: institutionId },
      select: { admin_id: true, logo: true },
    });
    if (!institution) throw new NotFoundError('Institution');
    if (institution.admin_id !== adminId) throw new ForbiddenError('You are not the admin of this institution');

    const { publicUrl } = await fileStorage.processProfilePicture(file.path, file.filename);

    if (institution.logo) {
      fileStorage.deleteByPublicUrl(institution.logo);
    }

    return prisma.institution.update({
      where: { id: institutionId },
      data: { logo: publicUrl },
    });
  }

  async updateStructure(institutionId: string, adminId: string, data: UpdateStructureInput) {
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

    const updated = await prisma.institution.update({
      where: { id: institutionId },
      data: { structure: data.structure as unknown as Prisma.JsonObject },
    });

    return updated;
  }

  async getMembers(institutionId: string, requesterId: string, query: InstitutionMembersQuery) {
    // Verify requester has VERIFIED membership
    const requesterMembership = await prisma.institutionMembership.findUnique({
      where: {
        user_id_institution_id: {
          user_id: requesterId,
          institution_id: institutionId,
        },
      },
    });

    if (!requesterMembership || requesterMembership.status !== 'VERIFIED') {
      throw new ForbiddenError('You must be a verified member to view members');
    }

    const where: Prisma.InstitutionMembershipWhereInput = {
      institution_id: institutionId,
      status: 'VERIFIED',
    };

    if (query.search) {
      where.user = { full_name: { contains: query.search, mode: 'insensitive' } };
    }
    if (query.department) {
      where.department = query.department;
    }
    if (query.role) {
      where.role = query.role;
    }

    const [memberships, total] = await Promise.all([
      prisma.institutionMembership.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              full_name: true,
              profile_picture: true,
              bio: true,
              location: true,
            },
          },
        },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        orderBy: { user: { full_name: 'asc' } },
      }),
      prisma.institutionMembership.count({ where }),
    ]);

    const data = memberships.map((m) => ({
      user_id: m.user.id,
      full_name: m.user.full_name,
      profile_picture: m.user.profile_picture,
      bio: m.user.bio,
      location: m.user.location,
      role: m.role,
      department: m.department,
      program: m.program,
      batch: m.batch,
    }));

    return { data, meta: buildPaginationMeta(query.page, query.limit, total) };
  }

  private async generateSlug(name: string): Promise<string> {
    const baseSlug = name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');

    let slug = baseSlug;
    let counter = 2;

    while (await prisma.institution.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    return slug;
  }
}

export const institutionService = new InstitutionService();
