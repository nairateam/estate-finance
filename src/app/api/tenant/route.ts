import { db } from '@/db';
import { ledger, payments, flats } from '@/db/schema';
import { eq, gte, sum, desc, and } from 'drizzle-orm';
import { getSession } from '@/lib/session';

export async function GET(req: Request) {
    const session = await getSession();
    if (!session.role || !session.flatId) {
        return Response.json({ error: 'Unauthorised' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const period = (searchParams.get('period') ?? 'month') as 'month' | 'all';

    const startDate =
        period === 'month'
            ? new Date(new Date().getFullYear(), new Date().getMonth(), 1)
            : new Date(0);

    const flat = await db.query.flats.findFirst({
        where: eq(flats.id, session.flatId),
    });

    if (!flat) {
        return Response.json({ error: 'Flat not found' }, { status: 404 });
    }

    const myPayments = await db.query.payments.findMany({
        where: eq(payments.flatId, session.flatId),
        orderBy: desc(payments.date),
    });

    // Estate-wide inflow for the period
    const [inflowResult] = await db
        .select({ total: sum(ledger.amount) })
        .from(ledger)
        .where(and(eq(ledger.type, 'inflow'), gte(ledger.date, startDate)));

    // Estate-wide outflow for the period
    const [outflowResult] = await db
        .select({ total: sum(ledger.amount) })
        .from(ledger)
        .where(and(eq(ledger.type, 'outflow'), gte(ledger.date, startDate)));

    // Full ledger for the period
    const ledgerEntries = await db.query.ledger.findMany({
        where: gte(ledger.date, startDate),
        orderBy: desc(ledger.date),
    });

    const currentMonthStart = new Date(
        new Date().getFullYear(),
        new Date().getMonth(),
        1
    );
    const monthlyFee = parseInt(process.env.MONTHLY_FEE!);

    const paidThisMonth = myPayments
        .filter(
            (p) =>
                p.type === 'maintenance' &&
                new Date(p.date!) >= currentMonthStart
        )
        .reduce((acc, p) => acc + p.amount, 0);

    const totalInflow = Number(inflowResult.total ?? 0);
    const totalOutflow = Number(outflowResult.total ?? 0);

    return Response.json({
        flat,
        myPayments,
        paidThisMonth,
        isOwing: paidThisMonth < monthlyFee,
        monthlyFee,
        totalInflow,
        totalOutflow,
        balance: totalInflow - totalOutflow,
        ledgerEntries,
    });
}