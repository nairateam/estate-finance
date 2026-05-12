import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import PaymentForm from '@/components/admin/PaymentForm';

export default async function NewPaymentPage() {
    const session = await getSession();
    if (session.role !== 'admin') redirect('/login');

    return <PaymentForm />;
}