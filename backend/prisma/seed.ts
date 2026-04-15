import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const hashedPassword = await bcrypt.hash('Test123!', 10);

  // Create admin user
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@broshalege.com' },
    update: {},
    create: {
      email: 'admin@broshalege.com',
      password_hash: hashedPassword,
      full_name: 'Admin User',
      account_type: 'ADMIN',
      is_email_verified: true,
      email_verified_at: new Date(),
    },
  });
  console.log('Created admin user:', adminUser.email);

  // Create institution account
  const institutionUser = await prisma.user.upsert({
    where: { email: 'institution@test.com' },
    update: {},
    create: {
      email: 'institution@test.com',
      password_hash: hashedPassword,
      full_name: 'Test University Admin',
      account_type: 'INSTITUTION',
      is_email_verified: true,
      email_verified_at: new Date(),
    },
  });
  console.log('Created institution user:', institutionUser.email);

  // Create student user
  const studentUser = await prisma.user.upsert({
    where: { email: 'student@test.com' },
    update: {},
    create: {
      email: 'student@test.com',
      password_hash: hashedPassword,
      full_name: 'Test Student',
      bio: 'Computer science student passionate about building things.',
      account_type: 'STUDENT',
      is_email_verified: true,
      email_verified_at: new Date(),
    },
  });
  console.log('Created student user:', studentUser.email);

  // Create test institution
  const institution = await prisma.institution.upsert({
    where: { slug: 'test-university' },
    update: {},
    create: {
      name: 'Test University',
      slug: 'test-university',
      type: 'UNIVERSITY',
      country: 'Bangladesh',
      city: 'Dhaka',
      contact_email: 'info@testuni.edu',
      website: 'https://testuni.edu',
      description: 'A leading university for technology and innovation.',
      admin_id: institutionUser.id,
      is_verified: true,
      structure: {
        faculties: [
          {
            name: 'Engineering',
            departments: ['Computer Science', 'Electrical Engineering', 'Mechanical Engineering'],
          },
          {
            name: 'Business',
            departments: ['Management', 'Finance', 'Marketing'],
          },
        ],
      },
    },
  });
  console.log('Created institution:', institution.name);

  // Create membership for student
  await prisma.institutionMembership.upsert({
    where: {
      user_id_institution_id: {
        user_id: studentUser.id,
        institution_id: institution.id,
      },
    },
    update: {},
    create: {
      user_id: studentUser.id,
      institution_id: institution.id,
      status: 'VERIFIED',
      role: 'STUDENT',
      batch: 'Fall 2026',
      department: 'Computer Science',
      program: 'Bachelor of Science',
      enrollment_year: 2026,
      graduation_year: 2030,
      verified_at: new Date(),
      verified_by: institutionUser.id,
    },
  });
  console.log('Created student membership');

  // Create sample post
  await prisma.post.create({
    data: {
      author_id: institutionUser.id,
      institution_id: institution.id,
      content:
        'Welcome to BroShaLege! This is your institutional social network. Connect with fellow students, share knowledge, and grow together.',
      visibility: 'INSTITUTION',
      is_announcement: true,
      published_at: new Date(),
    },
  });
  console.log('Created sample announcement post');

  // Create another sample post
  await prisma.post.create({
    data: {
      author_id: studentUser.id,
      institution_id: institution.id,
      content:
        'Excited to join BroShaLege! Looking forward to connecting with everyone at Test University.',
      visibility: 'INSTITUTION',
      published_at: new Date(),
    },
  });
  console.log('Created sample student post');

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
