'use client';

import { useEffect, useState, useCallback } from 'react';
import { formatAmount } from '@/lib/currency';
import {
    CheckCircle2, AlertCircle, Wallet, LogOut, ChevronRight,
} from 'lucide-react';
import BottomNav from '@/components/shared/BottomNav';
import TransactionRow from '@/components/shared/TransactionRow';
import StatCard from '@/components/shared/StatCard';

type Period = 'month' | 'all';

interface Payment {
    id: string;
    amount: number;
    type: string;
    description: string | null;
    date: string;
}

interface LedgerEntry {
    id: string;
    type: 'inflow' | 'outflow';
    amount: number;
    description: string;
    source: string;
    date: string;
}

interface Flat {
    flatNumber: string;
    tenantName: string | null;
    balance: number;
}

interface TenantData {
    flat: Flat;
    myPayments: Payment[];
    paidThisMonth: number;
    isOwing: boolean;
    monthlyFee: number;
    totalInflow: number;
    totalOutflow: number;
    balance: number;
    ledgerEntries: LedgerEntry[];
}

export default function TenantDashboardClient() {
    const [period, setPeriod] = useState<Period>('month');
    const [data, setData] = useState<TenantData | null>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'mine' | 'estate'>('mine');

    const fetchData = useCallback(async () => {
        setLoading(true);
        const res = await fetch(`/api/tenant?period=${period}`);
        const json = await res.json();
        setData(json);
        setLoading(false);
    }, [period]);

    useEffect(() => { fetchData(); }, [fetchData]);

    async function handleLogout() {
        await fetch('/api/auth/logout', { method: 'POST' });
        window.location.href = '/login';
    }

    return (
        <main style={{ background: 'var(--color-page-bg)', minHeight: '100vh' }}>

            {/* Brand header */}
            <div style={{ background: 'var(--color-brand-bg)' }} className="px-5 pt-12 pb-8">
                <div className="flex items-start justify-between mb-6">
                    <div>
                        <p className="text-xs font-medium mb-1" style={{ color: 'var(--color-brand-muted)' }}>
                            {data?.flat.tenantName ?? `Flat ${data?.flat.flatNumber}`}
                        </p>
                        <h1 className="text-2xl font-bold" style={{ color: 'var(--color-brand-text)' }}>
                            My account
                        </h1>
                    </div>
                    <button onClick={handleLogout}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
                        style={{ background: 'rgba(255,255,255,0.12)', color: 'var(--color-brand-muted)' }}>
                        <LogOut size={12} />
                        Logout
                    </button>
                </div>

                {/* Period toggle */}
                <div className="flex rounded-xl p-1 gap-1"
                    style={{ background: 'rgba(255,255,255,0.1)' }}>
                    {(['month', 'all'] as Period[]).map((p) => (
                        <button key={p} onClick={() => setPeriod(p)}
                            className="flex-1 py-2 rounded-lg text-sm font-semibold transition-all"
                            style={{
                                background: period === p ? '#fff' : 'transparent',
                                color: period === p ? 'var(--color-brand-bg)' : 'var(--color-brand-muted)',
                            }}>
                            {p === 'month' ? 'This month' : 'All time'}
                        </button>
                    ))}
                </div>
            </div>

            <div className="max-w-lg mx-auto px-4 space-y-5 bottom-safe">

                {/* Payment status banner */}
                {!loading && data && (
                    <div className="rounded-xl p-4 flex items-center justify-between mt-4"
                        style={{
                            background: data.isOwing ? 'var(--color-warning-bg)' : 'var(--color-inflow-bg)',
                            border: '1px solid var(--color-border)',
                        }}>
                        <div className="flex items-center gap-3">
                            {data.isOwing
                                ? <AlertCircle size={22} style={{ color: 'var(--color-warning-strong)', flexShrink: 0 }} />
                                : <CheckCircle2 size={22} style={{ color: 'var(--color-inflow-strong)', flexShrink: 0 }} />
                            }
                            <div>
                                <p className="text-sm font-bold"
                                    style={{ color: data.isOwing ? 'var(--color-warning-text)' : 'var(--color-inflow-text)' }}>
                                    {data.isOwing ? 'Maintenance due' : 'Paid this month'}
                                </p>
                                <p className="text-xs mt-0.5"
                                    style={{ color: data.isOwing ? 'var(--color-warning-strong)' : 'var(--color-inflow-strong)' }}>
                                    {data.isOwing
                                        ? `${formatAmount(data.monthlyFee - data.paidThisMonth)} remaining`
                                        : `${formatAmount(data.paidThisMonth)} paid`
                                    }
                                </p>
                            </div>
                        </div>
                        {data.flat.balance > 0 && (
                            <div className="text-right">
                                <p className="text-xs" style={{ color: 'var(--color-info-strong)' }}>Credit</p>
                                <p className="text-sm font-bold" style={{ color: 'var(--color-info-strong)' }}>
                                    {formatAmount(data.flat.balance)}
                                </p>
                            </div>
                        )}
                    </div>
                )}

                {/* Estate stats */}
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wider mb-3"
                        style={{ color: 'var(--color-text-hint)' }}>
                        Estate finances
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                        <StatCard
                            label="Total inflow"
                            value={loading ? '...' : formatAmount(data?.totalInflow ?? 0)}
                            variant="inflow"
                        />
                        <StatCard
                            label="Expenses"
                            value={loading ? '...' : formatAmount(data?.totalOutflow ?? 0)}
                            variant="outflow"
                        />
                        <div className="col-span-2 surface rounded-xl p-4 flex items-center justify-between">
                            <div>
                                <p className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
                                    Estate balance
                                </p>
                                <p className="text-xl font-bold mt-1" style={{ color: 'var(--color-text-primary)' }}>
                                    {loading ? '...' : formatAmount(data?.balance ?? 0)}
                                </p>
                            </div>
                            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs"
                                style={{ background: 'var(--color-page-bg)', color: 'var(--color-text-muted)' }}>
                                <Wallet size={12} />
                                Full transparency
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex gap-1 rounded-xl p-1"
                    style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                    {[
                        { key: 'mine', label: 'My payments' },
                        { key: 'estate', label: 'Estate ledger' },
                    ].map((tab) => (
                        <button key={tab.key}
                            onClick={() => setActiveTab(tab.key as typeof activeTab)}
                            className="flex-1 py-2 rounded-lg text-sm font-medium transition-all"
                            style={{
                                background: activeTab === tab.key ? 'var(--color-brand-bg)' : 'transparent',
                                color: activeTab === tab.key ? 'var(--color-brand-text)' : 'var(--color-text-muted)',
                            }}>
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* My payments tab */}
                {activeTab === 'mine' && (
                    <div className="space-y-2 pb-2">
                        {loading ? (
                            <p className="text-sm text-center py-8" style={{ color: 'var(--color-text-hint)' }}>
                                Loading...
                            </p>
                        ) : data?.myPayments.length === 0 ? (
                            <div className="text-center py-12">
                                <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
                                    No payments recorded yet
                                </p>
                            </div>
                        ) : (
                            data?.myPayments.map((payment) => (
                                <TransactionRow
                                    key={payment.id}
                                    transaction={{
                                        id: payment.id,
                                        type: 'inflow',
                                        amount: payment.amount,
                                        description: payment.description ?? payment.type,
                                        source: payment.type,
                                        date: payment.date,
                                    }}
                                />
                            ))
                        )}
                    </div>
                )}

                {/* Estate ledger tab */}
                {activeTab === 'estate' && (
                    <div className="space-y-2 pb-2">
                        <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                            All estate income and expenses — full transparency
                        </p>
                        {loading ? (
                            <p className="text-sm text-center py-8" style={{ color: 'var(--color-text-hint)' }}>
                                Loading...
                            </p>
                        ) : data?.ledgerEntries.length === 0 ? (
                            <div className="text-center py-12">
                                <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
                                    No transactions yet
                                </p>
                            </div>
                        ) : (
                            data?.ledgerEntries.map((entry) => (
                                <TransactionRow key={entry.id} transaction={entry} />
                            ))
                        )}
                    </div>
                )}
            </div>

            <BottomNav role="tenant" active="/dashboard" />
        </main>
    );
}