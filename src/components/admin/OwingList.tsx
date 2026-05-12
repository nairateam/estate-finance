'use client';

import { useEffect, useState, useCallback } from 'react';
import { AlertCircle, Clock, ChevronRight } from 'lucide-react';
import { formatAmount } from '@/lib/currency';
import PageHeader from '@/components/shared/PageHeader';

type Period = 'month' | 'all';

interface OwingFlat {
    id: string;
    flatNumber: string;
    tenantName: string | null;
    phone: string;
    outstanding: number;
    months: number;
    paid: number;
}

export default function OwingList() {
    const [period, setPeriod] = useState<Period>('month');
    const [data, setData] = useState<OwingFlat[]>([]);
    const [loading, setLoading] = useState(true);

    const fetch_ = useCallback(async () => {
        setLoading(true);
        const res = await fetch(`/api/owing?period=${period}`);
        const json = await res.json();
        setData(json);
        setLoading(false);
    }, [period]);

    useEffect(() => { fetch_(); }, [fetch_]);

    const totalOutstanding = data.reduce((acc, f) => acc + f.outstanding, 0);

    return (
        <main style={{ background: 'var(--color-page-bg)', minHeight: '100vh' }}>
            <PageHeader
                title="Owing flats"
                subtitle={`${data.length} flats · ${formatAmount(totalOutstanding)} total outstanding`}
                backHref="/admin"
            />

            <div className="max-w-lg mx-auto px-4 py-4 space-y-4 bottom-safe">
                {/* Period toggle */}
                <div className="flex rounded-xl p-1 gap-1"
                    style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                    {(['month', 'all'] as Period[]).map((p) => (
                        <button
                            key={p}
                            onClick={() => setPeriod(p)}
                            className="flex-1 py-2 rounded-lg text-sm font-medium transition-colors"
                            style={{
                                background: period === p ? 'var(--color-brand-bg)' : 'transparent',
                                color: period === p ? 'var(--color-brand-text)' : 'var(--color-text-muted)',
                            }}
                        >
                            {p === 'month' ? 'This month' : 'All time'}
                        </button>
                    ))}
                </div>

                {/* Summary banner */}
                {!loading && data.length > 0 && (
                    <div className="rounded-xl p-4 flex items-center gap-3"
                        style={{ background: 'var(--color-warning-bg)', border: '1px solid var(--color-border)' }}>
                        <AlertCircle size={20} style={{ color: 'var(--color-warning-strong)', flexShrink: 0 }} />
                        <div>
                            <p className="text-sm font-semibold" style={{ color: 'var(--color-warning-text)' }}>
                                {data.length} {data.length === 1 ? 'flat owes' : 'flats owe'} a total of{' '}
                                {formatAmount(totalOutstanding)}
                            </p>
                            <p className="text-xs mt-0.5" style={{ color: 'var(--color-warning-strong)' }}>
                                {period === 'month' ? 'For the current month' : 'Cumulative outstanding balance'}
                            </p>
                        </div>
                    </div>
                )}

                {loading ? (
                    <div className="space-y-3">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="surface rounded-xl h-20 animate-pulse"
                                style={{ background: 'var(--color-border)' }} />
                        ))}
                    </div>
                ) : data.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                            style={{ background: 'var(--color-inflow-bg)' }}>
                            <AlertCircle size={28} style={{ color: 'var(--color-inflow-strong)' }} />
                        </div>
                        <p className="text-base font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                            All clear!
                        </p>
                        <p className="text-sm mt-1" style={{ color: 'var(--color-text-muted)' }}>
                            No flats are owing {period === 'month' ? 'this month' : 'at all'}
                        </p>
                    </div>
                ) : (
                    <div className="space-y-2">
                        {data.map((flat, index) => (
                            <div key={flat.id} className="surface rounded-xl px-4 py-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        {/* Rank badge for all-time */}
                                        {period === 'all' && (
                                            <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold"
                                                style={{
                                                    background: index === 0
                                                        ? 'var(--color-outflow-bg)'
                                                        : 'var(--color-page-bg)',
                                                    color: index === 0
                                                        ? 'var(--color-outflow-strong)'
                                                        : 'var(--color-text-muted)',
                                                }}>
                                                {index + 1}
                                            </div>
                                        )}
                                        <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                                            style={{ background: 'var(--color-warning-bg)' }}>
                                            <span className="text-xs font-bold"
                                                style={{ color: 'var(--color-warning-text)' }}>
                                                {flat.flatNumber}
                                            </span>
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold"
                                                style={{ color: 'var(--color-text-primary)' }}>
                                                {flat.tenantName ?? `Flat ${flat.flatNumber}`}
                                            </p>
                                            <div className="flex items-center gap-1 mt-0.5">
                                                <Clock size={10} style={{ color: 'var(--color-text-hint)' }} />
                                                <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                                                    {period === 'month'
                                                        ? `Paid ${formatAmount(flat.paid)} of ${formatAmount(parseInt(process.env.NEXT_PUBLIC_MONTHLY_FEE!) / 100 * 100)}`
                                                        : `${flat.months} ${flat.months === 1 ? 'month' : 'months'} owing`
                                                    }
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-bold"
                                            style={{ color: 'var(--color-outflow-strong)' }}>
                                            {formatAmount(flat.outstanding)}
                                        </p>
                                        <p className="text-xs mt-0.5"
                                            style={{ color: 'var(--color-text-hint)' }}>
                                            outstanding
                                        </p>
                                    </div>
                                </div>

                                {/* Progress bar for monthly view */}
                                {period === 'month' && (
                                    <div className="mt-3">
                                        <div className="w-full rounded-full h-1.5"
                                            style={{ background: 'var(--color-page-bg)' }}>
                                            <div
                                                className="h-1.5 rounded-full transition-all"
                                                style={{
                                                    width: `${Math.min((flat.paid / (parseInt(process.env.NEXT_PUBLIC_MONTHLY_FEE!) / 100 * 100)) * 100, 100)}%`,
                                                    background: 'var(--color-warning-strong)',
                                                }}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}