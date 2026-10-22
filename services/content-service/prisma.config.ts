import { defineConfig } from 'prisma/config';

// Load .env for Prisma CLI commands (Nest loads it separately at runtime).
try {
  process.loadEnvFile();
} catch {
  // no .env file: rely on the real environment (CI, containers)
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations', seed: 'tsx prisma/seed.ts' },
  datasource: { url: process.env['DATABASE_URL'] ?? '' },
});
