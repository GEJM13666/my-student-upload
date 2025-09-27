import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');

  // Create 5 students
  await prisma.student.createMany({
    data: [
      { id: '650000001', name: 'สมชาย ใจดี' },
      { id: '650000002', name: 'สมหญิง จริงใจ' },
      { id: '650000003', name: 'มานะ อดทน' },
      { id: '650000004', name: 'ปิติ ยินดี' },
      { id: '650000005', name: 'ชูใจ กล้าหาญ' },
    ],
    skipDuplicates: true, // Skip if student already exists
  });

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
