import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import TenantDashboardClient from '@/components/tenant/TenantDashboardClient';

export default async function DashboardPage() {
    const session = await getSession();
    if (!session.role) redirect('/login');
    if (session.role === 'admin') redirect('/admin');

    return <TenantDashboardClient />;
}