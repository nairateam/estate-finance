'use client';

import { useEffect, useState } from 'react';
import { Search, Plus, CreditCard } from 'lucide-react';
import { formatAmount } from '@/lib/currency';
import PageHeader from '@/components/shared/PageHeader';
import BottomNav from '@/components/shared/BottomNav';

interface Payment {
    id: string; amount: number; type: string;
    description: string | null; date: string;
    flat: { flatNumber: string; tenantName: string | null; };
}

export default function PaymentsList() {
    const [payments, setPayments] = useState<Payment[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState('');

    useEffect(() => {
        fetch('/api/payments').then((r) => r.json()).then((data) => {
            setPayments(data); setLoading(false);
        });
    }, []);

    const filtered = payments.filter((p) => {
        const matchSearch =
            p.flat.flatNumber.toLowerCase().includes(search.toLowerCase()) ||
            p.flat.tenantName?.toLowerCase().includes(search.toLowerCase()) ||
            p.description?.toLowerCase().includes(search.toLowerCase());
        return matchSearch && (typeFilter ? p.type === typeFilter : true);
    });

    const total = filtered.reduce((acc, p) => acc + p.amount, 0);

    return (
        <main style={{ background: 'var(--color-page)', minHeight: '100vh' }}>
            <PageHeader
                title="Payments"
                subtitle={`${filtered.length} records · ${formatAmount(total)}`}
                action={
                    <a href="/admin/payments/new"
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold"
                        style={{ background: 'var(--color-brand-bg)', color: 'var(--color-brand-text)' }}>
                        <Plus size={14} /> New
                    </a>
                }
            />

            <div className="max-w-lg mx-auto px-4 py-4 space-y-4 bottom-safe">
                <div className="relative">
                    <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2"
                        style={{ color: 'var(--color-text-hint)' }} />
                    <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by flat, name or note..."
                        className="w-full pl-10 pr-4 py-3.5 rounded-xl text-sm outline-none"
                        style={{
                            background: 'var(--color-surface)',
                            border: '1px solid var(--color-border)',
                            color: 'var(--color-text-base)',
                        }} />
                </div>

                <div className="flex gap-2">
                    {['', 'maintenance', 'donation'].map((t) => (
                        <button key={t} onClick={() => setTypeFilter(t)}
                            className="px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-colors"
                            style={{
                                background: typeFilter === t ? 'var(--color-brand-bg)' : 'var(--color-surface)',
                                color: typeFilter === t ? 'var(--color-brand-text)' : 'var(--color-text-muted)',
                                border: '1px solid var(--color-border)',
                            }}>
                            {t === '' ? 'All' : t}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <div className="space-y-3">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="h-20 rounded-xl animate-pulse"
                                style={{ background: 'var(--color-border)' }} />
                        ))}
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="text-center py-16">
                        <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3"
                            style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                            <CreditCard size={24} style={{ color: 'var(--color-text-hint)' }} />
                        </div>
                        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>No payments found</p>
                    </div>
                ) : (
                    <div className="space-y-2">
                        {filtered.map((payment) => (
                            <div key={payment.id} className="surface rounded-xl px-4 py-4 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                                        style={{ background: 'var(--color-inflow-bg)' }}>
                                        <span className="text-xs font-bold"
                                            style={{ color: 'var(--color-inflow-strong)' }}>
                                            {payment.flat.flatNumber}
                                        </span>
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold"
                                            style={{ color: 'var(--color-text-base)' }}>
                                            {payment.flat.tenantName ?? `Flat ${payment.flat.flatNumber}`}
                                        </p>
                                        <div className="flex items-center gap-2 mt-0.5">
                                            <span className="text-xs px-2 py-0.5 rounded-full font-medium capitalize"
                                                style={{
                                                    background: payment.type === 'maintenance'
                                                        ? 'var(--color-info-bg)'
                                                        : '#EEEDFE',
                                                    color: payment.type === 'maintenance'
                                                        ? 'var(--color-info-strong)'
                                                        : '#534AB7',
                                                }}>
                                                {payment.type}
                                            </span>
                                            <span className="text-xs" style={{ color: 'var(--color-text-hint)' }}>
                                                {new Date(payment.date).toLocaleDateString('en-NG', {
                                                    day: 'numeric', month: 'short', year: 'numeric',
                                                })}
                                            </span>
                                        </div>
                                        {payment.description && (
                                            <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
                                                {payment.description}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <p className="text-sm font-bold shrink-0"
                                    style={{ color: 'var(--color-inflow-strong)' }}>
                                    +{formatAmount(payment.amount)}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <BottomNav role="admin" active="/admin/payments" />
        </main>
    );
}