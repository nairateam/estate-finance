import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import PaymentsList from '@/components/admin/PaymentsList';

export default async function PaymentsPage() {
    const session = await getSession();
    if (session.role !== 'admin') redirect('/login');

    return <PaymentsList />;
}