import { db } from '@/db';
import { flats } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { getSession } from '@/lib/session';

export async function POST(req: Request) {
    const { phone } = await req.json();

    // Check if admin
    if (phone === process.env.ADMIN_PHONE) {
        const session = await getSession();
        session.phone = phone;
        session.role = 'admin';
        await session.save();
        return Response.json({ role: 'admin' });
    }

    // Check if tenant
    const flat = await db.query.flats.findFirst({
        where: eq(flats.phone, phone),
    });

    if (!flat) {
        return Response.json({ error: 'Phone not registered' }, { status: 404 });
    }

    const session = await getSession();
    session.flatId = flat.id;
    session.phone = phone;
    session.role = 'tenant';
    await session.save();

    return Response.json({ role: 'tenant', flatNumber: flat.flatNumber });
}