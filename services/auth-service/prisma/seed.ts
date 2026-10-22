// Creates the fixed test accounts (one per role). Development only.
// Run: pnpm --filter @hmgs/auth-service prisma:seed
import { PrismaPg } from '@prisma/adapter-pg';
import { hashPassword } from '../src/auth/passwords.js';
import { PrismaClient, type Role } from '../src/generated/prisma/client.js';

try {
  process.loadEnvFile();
} catch {
  // rely on the real environment
}

if (process.env['NODE_ENV'] === 'production') {
  throw new Error('Refusing to seed test accounts in production.');
}

const connectionString = process.env['DATABASE_URL'];
const password = process.env['SEED_PASSWORD'];
if (!connectionString || !password) {
  throw new Error('DATABASE_URL and SEED_PASSWORD must be set (see .env.example).');
}

const accounts: { email: string; displayName: string; role: Role }[] = [
  { email: 'ogrenci@hmgs.local', displayName: 'Elif Öğrenci', role: 'student' },
  { email: 'editor@hmgs.local', displayName: 'Av. Mert Kaya', role: 'editor' },
  { email: 'admin@hmgs.local', displayName: 'Admin', role: 'admin' },
];

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

try {
  const passwordHash = await hashPassword(password);
  for (const account of accounts) {
    await prisma.user.upsert({
      where: { email: account.email },
      update: { displayName: account.displayName, role: account.role, passwordHash },
      create: { ...account, passwordHash },
    });
    console.log(`✓ ${account.role.padEnd(7)} ${account.email}`);
  }
} finally {
  await prisma.$disconnect();
}
