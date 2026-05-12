import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import DonationsTracker from '@/components/admin/DonationsTracker';

export default async function DonationsPage() {
    const session = await getSession();
    if (session.role !== 'admin') redirect('/login');

    return <DonationsTracker />;
}