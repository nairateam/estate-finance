'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Handshake, ChevronDown, ChevronUp, Plus } from 'lucide-react';
import { formatAmount } from '@/lib/currency';
import PageHeader from '@/components/shared/PageHeader';
import BottomNav from '@/components/shared/BottomNav';

interface Flat { id: string; flatNumber: string; tenantName: string | null; }
interface Payment { id: string; flatId: string; amount: number; }
interface Donation {
    id: string; title: string; amountPerFlat: number;
    createdAt: string; payments: Payment[];
}

export default function DonationsTracker() {
    const [donations, setDonations] = useState<Donation[]>([]);
    const [flats, setFlats] = useState<Flat[]>([]);
    const [loading, setLoading] = useState(true);
    const [expandedId, setExpandedId] = useState<string | null>(null);

    useEffect(() => {
        Promise.all([
            fetch('/api/donations/tracker').then((r) => r.json()),
            fetch('/api/flats').then((r) => r.json()),
        ]).then(([d, f]) => { setDonations(d); setFlats(f); setLoading(false); });
    }, []);

    if (loading) {
        return (
            <main style={{ background: 'var(--color-page)', minHeight: '100vh' }}>
                <PageHeader title="Donations" backHref="/admin" />
                <div className="flex items-center justify-center py-20">
                    <p className="text-sm" style={{ color: 'var(--color-text-hint)' }}>Loading...</p>
                </div>
            </main>
        );
    }

    return (
        <main style={{ background: 'var(--color-page)', minHeight: '100vh' }}>
            <PageHeader
                title="Donations"
                subtitle={`${donations.length} requests`}
                backHref="/admin"
                action={
                    <a href="/admin/donations/new"
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold"
                        style={{ background: 'var(--color-brand-bg)', color: 'var(--color-brand-text)' }}>
                        <Plus size={14} /> New
                    </a>
                }
            />

            <div className="max-w-lg mx-auto px-4 py-6 space-y-3 bottom-safe">
                {donations.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                            style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                            <Handshake size={28} style={{ color: 'var(--color-text-hint)' }} />
                        </div>
                        <p className="text-base font-semibold" style={{ color: 'var(--color-text-base)' }}>
                            No donations yet
                        </p>
                        <p className="text-sm mt-1 mb-5" style={{ color: 'var(--color-text-muted)' }}>
                            Create your first donation request
                        </p>
                        <a href="/admin/donations/new"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold"
                            style={{ background: 'var(--color-brand-bg)', color: 'var(--color-brand-text)' }}>
                            <Plus size={16} /> Create donation
                        </a>
                    </div>
                ) : (
                    donations.map((donation) => {
                        const paidFlatIds = new Set(donation.payments.map((p) => p.flatId));
                        const paidCount = paidFlatIds.size;
                        const collected = donation.payments.reduce((acc, p) => acc + p.amount, 0);
                        const expected = donation.amountPerFlat * flats.length;
                        const progress = Math.round((paidCount / flats.length) * 100);
                        const isExpanded = expandedId === donation.id;

                        return (
                            <div key={donation.id} className="surface rounded-xl overflow-hidden">
                                <button onClick={() => setExpandedId(isExpanded ? null : donation.id)}
                                    className="w-full px-5 py-4 text-left">
                                    <div className="flex items-start justify-between gap-3 mb-3">
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold truncate"
                                                style={{ color: 'var(--color-text-base)' }}>
                                                {donation.title}
                                            </p>
                                            <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
                                                {formatAmount(donation.amountPerFlat)} per flat ·{' '}
                                                {new Date(donation.createdAt).toLocaleDateString('en-NG', {
                                                    day: 'numeric', month: 'short', year: 'numeric',
                                                })}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <span className="text-sm font-bold"
                                                style={{ color: 'var(--color-text-base)' }}>
                                                {paidCount}/{flats.length}
                                            </span>
                                            {isExpanded
                                                ? <ChevronUp size={16} style={{ color: 'var(--color-text-hint)' }} />
                                                : <ChevronDown size={16} style={{ color: 'var(--color-text-hint)' }} />
                                            }
                                        </div>
                                    </div>

                                    {/* Progress bar */}
                                    <div className="w-full rounded-full h-1.5 mb-1"
                                        style={{ background: 'var(--color-border)' }}>
                                        <div className="h-1.5 rounded-full transition-all"
                                            style={{
                                                width: `${progress}%`,
                                                background: progress === 100
                                                    ? 'var(--color-inflow-strong)'
                                                    : 'var(--color-brand-light)',
                                            }} />
                                    </div>
                                    <div className="flex justify-between">
                                        <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                                            {formatAmount(collected)} collected
                                        </p>
                                        <p className="text-xs" style={{ color: 'var(--color-text-hint)' }}>
                                            of {formatAmount(expected)}
                                        </p>
                                    </div>
                                </button>

                                {/* Per-flat breakdown */}
                                {isExpanded && (
                                    <div className="px-5 pb-4 pt-1"
                                        style={{ borderTop: '1px solid var(--color-border)' }}>
                                        <div className="grid grid-cols-2 gap-2 mt-3">
                                            {flats.map((flat) => {
                                                const hasPaid = paidFlatIds.has(flat.id);
                                                return (
                                                    <div key={flat.id}
                                                        className="flex items-center justify-between rounded-xl px-3 py-2.5"
                                                        style={{
                                                            background: hasPaid
                                                                ? 'var(--color-inflow-bg)'
                                                                : 'var(--color-outflow-bg)',
                                                        }}>
                                                        <div>
                                                            <p className="text-xs font-bold"
                                                                style={{ color: 'var(--color-text-base)' }}>
                                                                {flat.flatNumber}
                                                            </p>
                                                            {flat.tenantName && (
                                                                <p className="text-xs truncate max-w-[80px]"
                                                                    style={{ color: 'var(--color-text-muted)' }}>
                                                                    {flat.tenantName}
                                                                </p>
                                                            )}
                                                        </div>
                                                        <span className="text-xs font-bold"
                                                            style={{
                                                                color: hasPaid
                                                                    ? 'var(--color-inflow-strong)'
                                                                    : 'var(--color-outflow-strong)',
                                                            }}>
                                                            {hasPaid ? '✓' : '✗'}
                                                        </span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })
                )}
            </div>

            <BottomNav role="admin" active="/admin/donations" />
        </main>
    );
}