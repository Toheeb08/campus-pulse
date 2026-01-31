
// Seeding Script for CampusPulse
// Note: This script assumes a Prisma client setup

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const institutions = [
  { name: 'University of Lagos', shortName: 'UNILAG', website: 'https://unilag.edu.ng', newsPath: '/news' },
  { name: 'University of Ibadan', shortName: 'UI', website: 'https://ui.edu.ng', newsPath: '/news' },
  { name: 'Obafemi Awolowo University', shortName: 'OAU', website: 'https://oauife.edu.ng', newsPath: '/category/news' },
  { name: 'Ahmadu Bello University', shortName: 'ABU', website: 'https://abu.edu.ng', newsPath: '/news' },
  { name: 'University of Nigeria, Nsukka', shortName: 'UNN', website: 'https://unn.edu.ng', newsPath: '/news-and-announcements' },
  { name: 'University of Ilorin', shortName: 'UNILORIN', website: 'https://unilorin.edu.ng', newsPath: '/news' },
  { name: 'University of Benin', shortName: 'UNIBEN', website: 'https://uniben.edu', newsPath: '/news' },
  { name: 'Federal University of Technology Akure', shortName: 'FUTA', website: 'https://futa.edu.ng', newsPath: '/news' },
  { name: 'Lagos State University', shortName: 'LASU', website: 'https://lasu.edu.ng', newsPath: '/news' },
  { name: 'Bayero University Kano', shortName: 'BUK', website: 'https://buk.edu.ng', newsPath: '/news' }
];

async function main() {
  console.log('--- Starting CampusPulse Seeding ---');

  for (const inst of institutions) {
    const createdInst = await prisma.institution.upsert({
      where: { shortName: inst.shortName },
      update: {},
      create: {
        name: inst.name,
        shortName: inst.shortName,
        officialWebsite: inst.website,
        type: 'UNIVERSITY',
        sources: {
          create: [
            {
              url: `${inst.website}${inst.newsPath}`,
              sourceType: 'OFFICIAL'
            }
          ]
        }
      }
    });
    console.log(`Seeded: ${createdInst.name} (${createdInst.shortName})`);
  }

  console.log('--- Seeding Completed Successfully ---');
}

main()
  .catch((e) => {
    console.error(e);
    // Fix: Use type assertion for process to access the exit method which may be missing from the global Process type definition
    (process as any).exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
