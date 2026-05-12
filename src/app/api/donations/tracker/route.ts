import { db } from '@/db';
import { donations, payments } from '@/db/schema';
import { getSession } from '@/lib/session';
import { eq, desc } from 'drizzle-orm';

export async function GET() {
    const session = await getSession();
    if (session.role !== 'admin') {
        return Response.json({ error: 'Unauthorised' }, { status: 401 });
    }

    const allDonations = await db.query.donations.findMany({
        orderBy: desc(donations.createdAt),
    });

    // For each donation, get all payments made against it
    const donationsWithPayments = await Promise.all(
        allDonations.map(async (donation) => {
            const donationPayments = await db.query.payments.findMany({
                where: eq(payments.donationId, donation.id),
            });
            return { ...donation, payments: donationPayments };
        })
    );

    return Response.json(donationsWithPayments);
}