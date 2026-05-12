import { getSession } from '@/lib/session';
import { getDashboardData } from '@/lib/dashboard';

export async function GET(req: Request) {
    const session = await getSession();
    if (session.role !== 'admin') {
        return Response.json({ error: 'Unauthorised' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const period = (searchParams.get('period') ?? 'month') as 'month' | 'all';

    const data = await getDashboardData(period);
    return Response.json(data);
}