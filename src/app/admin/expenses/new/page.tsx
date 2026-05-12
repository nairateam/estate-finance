import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import ExpenseForm from '@/components/admin/ExpenseForm';

export default async function NewExpensePage() {
    const session = await getSession();
    if (session.role !== 'admin') redirect('/login');

    return <ExpenseForm />;
}