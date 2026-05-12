import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import FlatsManager from '@/components/admin/FlatsManager';

export default async function FlatsPage() {
    const session = await getSession();
    if (session.role !== 'admin') redirect('/login');

    return <FlatsManager />;
}