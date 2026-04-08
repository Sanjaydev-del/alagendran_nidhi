const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database with branches, users, and mock customers...');
  
  const password = await bcrypt.hash('password123', 10);

  // Create a Main Branch
  const mainBranch = await prisma.branch.upsert({
    where: { branch_name: 'Main HQ' },
    update: {},
    create: {
      branch_name: 'Main HQ',
    },
  });

  // Create an Alternate Branch
  const altBranch = await prisma.branch.upsert({
    where: { branch_name: 'Downtown Branch' },
    update: {},
    create: {
      branch_name: 'Downtown Branch',
    },
  });

  // Super Admin
  await prisma.user.upsert({
    where: { user_id: 'SADM001' },
    update: {},
    create: {
      user_id: 'SADM001',
      email: 'super@admin.com',
      password,
      name: 'Super Admin',
      role: 'SUPER_ADMIN',
    },
  });

  // Admin
  await prisma.user.upsert({
    where: { user_id: 'ADM001' },
    update: {},
    create: {
      user_id: 'ADM001',
      email: 'admin@alagandra.com',
      password,
      name: 'Branch Admin',
      role: 'ADMIN',
      branch_id: mainBranch.id
    },
  });

  // Normal User
  await prisma.user.upsert({
    where: { user_id: 'USR001' },
    update: {},
    create: {
      user_id: 'USR001',
      email: 'user@alagandra.com',
      password,
      name: 'Regular User',
      role: 'USER',
      branch_id: mainBranch.id
    },
  });

  // Mock Customer
  const cust = await prisma.customer.upsert({
    where: { id: 'CUST-TEST-001' },
    update: {},
    create: {
      id: 'CUST-TEST-001',
      name: 'John Doe',
      address: '123 Fake Street, Cityville',
      photo: 'https://i.pravatar.cc/150?u=1',
      branch_id: mainBranch.id
    }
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
