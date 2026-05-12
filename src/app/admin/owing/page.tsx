import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import OwingList from '@/components/admin/OwingList';

export default async function OwingPage() {
    const session = await getSession();
    if (session.role !== 'admin') redirect('/login');
    return <OwingList />;
}