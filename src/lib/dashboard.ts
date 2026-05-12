import { db } from '@/db';
import { ledger, payments, flats } from '@/db/schema';
import { eq, gte, sum, desc, and } from 'drizzle-orm';

export async function getDashboardData(period: 'month' | 'all') {
    const startDate =
        period === 'month'
            ? new Date(new Date().getFullYear(), new Date().getMonth(), 1)
            : new Date(0);

    const currentMonthStart = new Date(
        new Date().getFullYear(),
        new Date().getMonth(),
        1
    );

    // Total inflow
    const [inflowResult] = await db
        .select({ total: sum(ledger.amount) })
        .from(ledger)
        .where(and(eq(ledger.type, 'inflow'), gte(ledger.date, startDate)));

    // Total outflow
    const [outflowResult] = await db
        .select({ total: sum(ledger.amount) })
        .from(ledger)
        .where(and(eq(ledger.type, 'outflow'), gte(ledger.date, startDate)));

    // All ledger entries for the period
    const ledgerEntries = await db.query.ledger.findMany({
        where: gte(ledger.date, startDate),
        orderBy: desc(ledger.date),
    });

    // All flats
    const allFlats = await db.query.flats.findMany({
        orderBy: flats.flatNumber,
    });

    // Payments this month to determine paid/owing
    const monthlyPayments = await db.query.payments.findMany({
        where: gte(payments.date, currentMonthStart),
    });

    const monthlyFee = parseInt(process.env.MONTHLY_FEE!);

    const flatsWithStatus = allFlats.map((flat) => {
        const paid = monthlyPayments
            .filter((p) => p.flatId === flat.id && p.type === 'maintenance')
            .reduce((acc, p) => acc + p.amount, 0);

        return {
            ...flat,
            paidThisMonth: paid,
            isOwing: paid < monthlyFee,
        };
    });

    const totalInflow = Number(inflowResult.total ?? 0);
    const totalOutflow = Number(outflowResult.total ?? 0);

    return {
        totalInflow,
        totalOutflow,
        balance: totalInflow - totalOutflow,
        ledgerEntries,
        flats: flatsWithStatus,
        owingCount: flatsWithStatus.filter((f) => f.isOwing).length,
        paidCount: flatsWithStatus.filter((f) => !f.isOwing).length,
    };
}