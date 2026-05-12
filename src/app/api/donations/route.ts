import { db } from '@/db';
import { donations } from '@/db/schema';
import { getSession } from '@/lib/session';
import { desc } from 'drizzle-orm';

export async function GET() {
    const session = await getSession();
    if (!session.role) {
        return Response.json({ error: 'Unauthorised' }, { status: 401 });
    }

    const allDonations = await db.query.donations.findMany({
        orderBy: desc(donations.createdAt),
    });

    return Response.json(allDonations);
}

export async function POST(req: Request) {
    const session = await getSession();
    if (session.role !== 'admin') {
        return Response.json({ error: 'Unauthorised' }, { status: 401 });
    }

    const { title, amountPerFlat } = await req.json();

    if (!title || !amountPerFlat) {
        return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const [donation] = await db
        .insert(donations)
        .values({ title, amountPerFlat: Math.round(amountPerFlat * 100) })
        .returning();

    return Response.json(donation);
}