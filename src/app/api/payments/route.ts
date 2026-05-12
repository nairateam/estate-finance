import { db } from '@/db';
import { payments, ledger, flats } from '@/db/schema';
import { eq, sql } from 'drizzle-orm';
import { getSession } from '@/lib/session';

export async function POST(req: Request) {
    const session = await getSession();
    if (session.role !== 'admin') {
        return Response.json({ error: 'Unauthorised' }, { status: 401 });
    }

    try {
        const body = await req.json();
        console.log('Payment body received:', body);

        const { flatId, amount, type, donationId, description } = body;

        if (!flatId || !amount || !type) {
            return Response.json(
                { error: `Missing required fields: ${!flatId ? 'flatId ' : ''}${!amount ? 'amount ' : ''}${!type ? 'type' : ''}` },
                { status: 400 }
            );
        }

        const amountInKobo = Math.round(parseFloat(amount) * 100);
        const monthlyFee = parseInt(process.env.MONTHLY_FEE!);

        console.log('Amount in kobo:', amountInKobo);
        console.log('Monthly fee:', monthlyFee);

        const flat = await db.query.flats.findFirst({
            where: eq(flats.id, flatId),
        });

        if (!flat) {
            return Response.json({ error: 'Flat not found' }, { status: 404 });
        }

        await db.transaction(async (tx) => {
            const [payment] = await tx
                .insert(payments)
                .values({
                    flatId,
                    amount: amountInKobo,
                    type,
                    donationId: donationId ?? null,
                    description: description ?? null,
                })
                .returning();

            await tx.insert(ledger).values({
                type: 'inflow',
                amount: amountInKobo,
                description:
                    description ??
                    `${type === 'maintenance' ? 'Maintenance' : 'Donation'} payment — Flat ${flat.flatNumber}`,
                referenceId: payment.id,
                source: 'payment',
            });

            if (type === 'maintenance' && amountInKobo > monthlyFee) {
                await tx
                    .update(flats)
                    .set({ balance: sql`balance + ${amountInKobo - monthlyFee}` })
                    .where(eq(flats.id, flatId));
            }
        });

        return Response.json({ success: true });
    } catch (err) {
        console.error('Payment error:', err);
        return Response.json(
            { error: err instanceof Error ? err.message : 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function GET() {
    const session = await getSession();
    if (session.role !== 'admin') {
        return Response.json({ error: 'Unauthorised' }, { status: 401 });
    }

    try {
        const allPayments = await db.query.payments.findMany({
            with: { flat: true },
            orderBy: (payments, { desc }) => [desc(payments.date)],
        });

        return Response.json(allPayments);
    } catch (err) {
        console.error('Get payments error:', err);
        return Response.json(
            { error: err instanceof Error ? err.message : 'Internal server error' },
            { status: 500 }
        );
    }
}