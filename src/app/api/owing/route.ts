import { db } from '@/db';
import { payments, flats } from '@/db/schema';
import { eq, gte } from 'drizzle-orm';
import { getSession } from '@/lib/session';

export async function GET(req: Request) {
    const session = await getSession();
    if (session.role !== 'admin') {
        return Response.json({ error: 'Unauthorised' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const period = searchParams.get('period') as 'month' | 'all' ?? 'month';

    const allFlats = await db.query.flats.findMany({
        orderBy: (flats, { asc }) => [asc(flats.flatNumber)],
    });

    const monthlyFee = parseInt(process.env.MONTHLY_FEE!);

    if (period === 'month') {
        // Current month only
        const currentMonthStart = new Date(
            new Date().getFullYear(),
            new Date().getMonth(),
            1
        );

        const monthPayments = await db.query.payments.findMany({
            where: gte(payments.date, currentMonthStart),
        });

        const owing = allFlats
            .map((flat) => {
                const paid = monthPayments
                    .filter((p) => p.flatId === flat.id && p.type === 'maintenance')
                    .reduce((acc, p) => acc + p.amount, 0);
                const outstanding = monthlyFee - paid;
                return { ...flat, paid, outstanding, months: 1 };
            })
            .filter((f) => f.outstanding > 0);

        return Response.json(owing);
    }

    // All time — sum of outstanding across every month since first payment
    // Find earliest payment to determine how many months to calculate
    const allPayments = await db.query.payments.findMany({
        where: eq(payments.type, 'maintenance'),
        orderBy: (payments, { asc }) => [asc(payments.date)],
    });

    if (allPayments.length === 0) {
        return Response.json([]);
    }

    const firstPaymentDate = new Date(allPayments[0].date!);
    const firstMonth = new Date(
        firstPaymentDate.getFullYear(),
        firstPaymentDate.getMonth(),
        1
    );
    const now = new Date();
    const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Build list of all months from first payment to now
    const months: Date[] = [];
    const cursor = new Date(firstMonth);
    while (cursor <= currentMonth) {
        months.push(new Date(cursor));
        cursor.setMonth(cursor.getMonth() + 1);
    }

    const owing = allFlats
        .map((flat) => {
            const flatPayments = allPayments.filter((p) => p.flatId === flat.id);
            let totalOwed = 0;
            let monthsOwing = 0;

            months.forEach((monthStart) => {
                const monthEnd = new Date(
                    monthStart.getFullYear(),
                    monthStart.getMonth() + 1,
                    1
                );
                const paidThisMonth = flatPayments
                    .filter((p) => {
                        const d = new Date(p.date!);
                        return d >= monthStart && d < monthEnd;
                    })
                    .reduce((acc, p) => acc + p.amount, 0);

                const shortfall = monthlyFee - paidThisMonth;
                if (shortfall > 0) {
                    totalOwed += shortfall;
                    monthsOwing++;
                }
            });

            return {
                ...flat,
                outstanding: totalOwed,
                months: monthsOwing,
                paid: flatPayments.reduce((acc, p) => acc + p.amount, 0),
            };
        })
        .filter((f) => f.outstanding > 0)
        .sort((a, b) => b.outstanding - a.outstanding);

    return Response.json(owing);
}