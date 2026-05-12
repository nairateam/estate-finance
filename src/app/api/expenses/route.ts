import { db } from '@/db';
import { expenses, ledger } from '@/db/schema';
import { getSession } from '@/lib/session';
import { uploadReceipt } from '@/lib/cloudinary';
import { desc } from 'drizzle-orm';

export async function POST(req: Request) {
    const session = await getSession();
    if (session.role !== 'admin') {
        return Response.json({ error: 'Unauthorised' }, { status: 401 });
    }

    const formData = await req.formData();
    const title = formData.get('title') as string;
    const amount = parseFloat(formData.get('amount') as string);
    const category = formData.get('category') as string | null;
    const receiptFile = formData.get('receipt') as File | null;

    if (!title || !amount) {
        return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    let receiptUrl: string | undefined;
    if (receiptFile && receiptFile.size > 0) {
        receiptUrl = await uploadReceipt(receiptFile);
    }

    const amountInKobo = Math.round(amount * 100);

    await db.transaction(async (tx) => {
        const [expense] = await tx
            .insert(expenses)
            .values({
                title,
                amount: amountInKobo,
                category: category || null,
                receiptUrl: receiptUrl ?? null,
            })
            .returning();

        await tx.insert(ledger).values({
            type: 'outflow',
            amount: amountInKobo,
            description: title,
            referenceId: expense.id,
            source: 'expense',
        });
    });

    return Response.json({ success: true });
}

export async function GET() {
    const session = await getSession();
    if (!session.role) {
        return Response.json({ error: 'Unauthorised' }, { status: 401 });
    }

    const allExpenses = await db.query.expenses.findMany({
        orderBy: desc(expenses.date),
    });

    return Response.json(allExpenses);
}