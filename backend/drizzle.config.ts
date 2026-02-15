import { defineConfig } from 'drizzle-kit';
import * as dotenv from 'dotenv';
dotenv.config();

export default defineConfig({
  schema: './src/database/schema/schema.ts',
  out: './drizzle',
  dialect: 'mysql',
  dbCredentials: {
    // Aqui está a sua senha configurada: 123456
    url: process.env.DATABASE_URL || 'mysql://root:123456@localhost:3306/reveworks',
  },
});