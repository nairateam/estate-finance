import { db } from '@/db';
import { flats } from '@/db/schema';
import { getSession } from '@/lib/session';
import { asc, eq } from 'drizzle-orm';

export async function GET() {
    const session = await getSession();
    if (session.role !== 'admin') {
        return Response.json({ error: 'Unauthorised' }, { status: 401 });
    }

    const allFlats = await db.query.flats.findMany({
        orderBy: asc(flats.flatNumber),
    });

    return Response.json(allFlats);
}

export async function PATCH(req: Request) {
    const session = await getSession();
    if (session.role !== 'admin') {
        return Response.json({ error: 'Unauthorised' }, { status: 401 });
    }

    const { id, tenantName, phone } = await req.json();

    if (!id) {
        return Response.json({ error: 'Missing flat id' }, { status: 400 });
    }

    // Check phone is not already taken by another flat
    if (phone) {
        const existing = await db.query.flats.findFirst({
            where: eq(flats.phone, phone),
        });
        if (existing && existing.id !== id) {
            return Response.json(
                { error: 'Phone number already assigned to another flat' },
                { status: 409 }
            );
        }
    }

    const [updated] = await db
        .update(flats)
        .set({
            tenantName: tenantName || null,
            phone,
        })
        .where(eq(flats.id, id))
        .returning();

    return Response.json(updated);
}