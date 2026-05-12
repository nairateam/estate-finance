import { Pool } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import * as dotenv from 'dotenv';
import * as schema from './schema';

dotenv.config({ path: '.env.local' });

const pool = new Pool({ connectionString: process.env.DATABASE_URL! });
const db = drizzle(pool, { schema });

const FLATS = [
    { flatNumber: 'A1', phone: '08011111101', tenantName: null },
    { flatNumber: 'A2', phone: '08011111102', tenantName: null },
    { flatNumber: 'A3', phone: '08011111103', tenantName: null },
    { flatNumber: 'A4', phone: '08011111104', tenantName: null },
    { flatNumber: 'A5', phone: '08011111105', tenantName: null },
    { flatNumber: 'A6', phone: '08011111106', tenantName: null },
    { flatNumber: 'A7', phone: '08011111107', tenantName: null },
    { flatNumber: 'B1', phone: '08011111108', tenantName: null },
    { flatNumber: 'B2', phone: '08011111109', tenantName: null },
    { flatNumber: 'B3', phone: '08011111110', tenantName: null },
    { flatNumber: 'B4', phone: '08011111111', tenantName: null },
    { flatNumber: 'B5', phone: '08011111112', tenantName: null },
    { flatNumber: 'B6', phone: '08011111113', tenantName: null },
    { flatNumber: 'B7', phone: '08011111114', tenantName: null },
    { flatNumber: 'C1', phone: '08011111115', tenantName: null },
    { flatNumber: 'C2', phone: '08011111116', tenantName: null },
    { flatNumber: 'C3', phone: '08011111117', tenantName: null },
    { flatNumber: 'C4', phone: '08011111118', tenantName: null },
    { flatNumber: 'C5', phone: '08011111119', tenantName: null },
    { flatNumber: 'C6', phone: '08011111120', tenantName: null },
    { flatNumber: 'C7', phone: '08011111121', tenantName: null },
    { flatNumber: 'D1', phone: '08011111122', tenantName: null },
    { flatNumber: 'D2', phone: '08011111123', tenantName: null },
    { flatNumber: 'D3', phone: '08011111124', tenantName: null },
    { flatNumber: 'D4', phone: '08011111125', tenantName: null },
    { flatNumber: 'D5', phone: '08011111126', tenantName: null },
    { flatNumber: 'D6', phone: '08011111127', tenantName: null },
    { flatNumber: 'D7', phone: '08011111128', tenantName: null },
];

async function seed() {
    console.log('Seeding 28 flats...');
    await db.insert(schema.flats).values(FLATS).onConflictDoNothing();
    console.log('Done! 28 flats seeded successfully.');
    await pool.end();
    process.exit(0);
}

seed().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
});