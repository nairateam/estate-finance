import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import DonationForm from '@/components/admin/DonationForm';

export default async function NewDonationPage() {
    const session = await getSession();
    if (session.role !== 'admin') redirect('/login');

    return <DonationForm />;
}