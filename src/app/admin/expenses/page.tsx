import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import ExpensesList from '@/components/admin/ExpensesList';

export default async function ExpensesPage() {
    const session = await getSession();
    if (session.role !== 'admin') redirect('/login');

    return <ExpensesList />;
}