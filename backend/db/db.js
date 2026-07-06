import { neon } from '@neondatabase/serverless';
import dotenv from 'dotenv';
dotenv.config();

if (!process.env.DATABASE_URL) {
  console.warn('[db] DATABASE_URL is not set. Add your Neon connection string to .env');
}

// Tagged-template SQL client -> usage: await sql`SELECT * FROM users WHERE id = ${id}`
export const sql = neon(process.env.DATABASE_URL);
