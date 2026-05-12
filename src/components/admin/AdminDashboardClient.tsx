'use client';

import { useEffect, useState, useCallback } from 'react';
import { formatAmount } from '@/lib/currency';
import {
    CreditCard, Receipt, Handshake, Building2,
    ArrowUpRight, TrendingDown, Wallet,
    AlertCircle, CheckCircle, ChevronRight,
    LogOut, LayoutGrid, List,
} from 'lucide-react';
import Link from 'next/link';
import BottomNav from '@/components/shared/BottomNav';
import TransactionRow from '@/components/shared/TransactionRow';
import StatCard from '@/components/shared/StatCard';

type Period = 'month' | 'all';

interface FlatStatus {
    id: string;
    flatNumber: string;
    tenantName: string | null;
    balance: number;
    paidThisMonth: number;
    isOwing: boolean;
}

interface LedgerEntry {
    id: string;
    type: 'inflow' | 'outflow';
    amount: number;
    description: string;
    source: string;
    date: string;
    receiptUrl?: string | null;
    category?: string | null;
}

interface DashboardData {
    totalInflow: number;
    totalOutflow: number;
    balance: number;
    owingCount: number;
    paidCount: number;
    flats: FlatStatus[];
    ledgerEntries: LedgerEntry[];
}

const ACTIONS = [
    { label: 'Record payment', href: '/admin/payments/new', icon: <CreditCard size={18} />, color: 'var(--color-inflow-bg)', iconColor: 'var(--color-inflow-strong)' },
    { label: 'Log expense', href: '/admin/expenses/new', icon: <Receipt size={18} />, color: 'var(--color-warning-bg)', iconColor: 'var(--color-warning-strong)' },
    { label: 'New donation', href: '/admin/donations/new', icon: <Handshake size={18} />, color: '#EEEDFE', iconColor: '#534AB7' },
    { label: 'Manage flats', href: '/admin/flats', icon: <Building2 size={18} />, color: 'var(--color-info-bg)', iconColor: 'var(--color-info-strong)' },
];

export default function AdminDashboardClient() {
    const [period, setPeriod] = useState<Period>('month');
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'transactions' | 'flats'>('transactions');

    const fetchData = useCallback(async () => {
        setLoading(true);
        const res = await fetch(`/api/dashboard?period=${period}`);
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
                            Admin · Estate Finance
                        </p>
                        <h1 className="text-2xl font-bold" style={{ color: 'var(--color-brand-text)' }}>
                            Overview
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

            <div className="max-w-lg mx-auto px-4 space-y-5 bottom-safe" style={{ marginTop: '-1px' }}>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3 pt-4">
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
                        <div className="flex gap-2">
                            <Link href="/admin/owing?period=month"
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold"
                                style={{ background: 'var(--color-inflow-bg)', color: 'var(--color-inflow-text)' }}>
                                <CheckCircle size={12} />
                                {loading ? '...' : data?.paidCount} paid
                            </Link>
                            <Link href="/admin/owing?period=month"
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold"
                                style={{ background: 'var(--color-warning-bg)', color: 'var(--color-warning-text)' }}>
                                <AlertCircle size={12} />
                                {loading ? '...' : data?.owingCount} owing
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Quick actions */}
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wider mb-3"
                        style={{ color: 'var(--color-text-hint)' }}>
                        Quick actions
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                        {ACTIONS.map((action) => (
                            <Link key={action.label} href={action.href}
                                className="surface rounded-xl p-4 flex items-center gap-3 active:opacity-70 transition-opacity">
                                <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                                    style={{ background: action.color }}>
                                    <span style={{ color: action.iconColor }}>{action.icon}</span>
                                </div>
                                <span className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>
                                    {action.label}
                                </span>
                            </Link>
                        ))}
                    </div>
                </div>

                {/* All-time owing shortcut */}
                <Link href="/admin/owing?period=all"
                    className="surface rounded-xl px-4 py-4 flex items-center justify-between"
                    style={{ borderLeft: '3px solid var(--color-outflow-strong)' }}>
                    <div className="flex items-center gap-3">
                        <AlertCircle size={18} style={{ color: 'var(--color-outflow-strong)' }} />
                        <div>
                            <p className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                                All-time owing
                            </p>
                            <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
                                Cumulative outstanding balances
                            </p>
                        </div>
                    </div>
                    <ChevronRight size={16} style={{ color: 'var(--color-text-hint)' }} />
                </Link>

                {/* Tabs */}
                <div className="flex gap-1 rounded-xl p-1"
                    style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                    {[
                        { key: 'transactions', label: 'Transactions', icon: <List size={14} /> },
                        { key: 'flats', label: 'Flat status', icon: <LayoutGrid size={14} /> },
                    ].map((tab) => (
                        <button key={tab.key}
                            onClick={() => setActiveTab(tab.key as typeof activeTab)}
                            className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all"
                            style={{
                                background: activeTab === tab.key ? 'var(--color-brand-bg)' : 'transparent',
                                color: activeTab === tab.key ? 'var(--color-brand-text)' : 'var(--color-text-muted)',
                            }}>
                            {tab.icon}
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Transactions tab */}
                {activeTab === 'transactions' && (
                    <div className="space-y-2 pb-2">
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

                {/* Flats tab */}
                {activeTab === 'flats' && (
                    <div className="space-y-2 pb-2">
                        <div className="flex items-center justify-between">
                            <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                                {new Date().toLocaleString('en-NG', { month: 'long', year: 'numeric' })}
                            </p>
                            <Link href="/admin/owing"
                                className="text-xs font-medium flex items-center gap-1"
                                style={{ color: 'var(--color-brand-bg-light)' }}>
                                View owing <ChevronRight size={12} />
                            </Link>
                        </div>
                        {loading ? (
                            <p className="text-sm text-center py-8" style={{ color: 'var(--color-text-hint)' }}>
                                Loading...
                            </p>
                        ) : (
                            <div className="grid grid-cols-2 gap-2">
                                {data?.flats.map((flat) => (
                                    <div key={flat.id} className="rounded-xl px-4 py-3"
                                        style={{
                                            background: flat.isOwing
                                                ? 'var(--color-warning-bg)'
                                                : 'var(--color-inflow-bg)',
                                            border: '1px solid var(--color-border)',
                                        }}>
                                        <div className="flex items-center justify-between">
                                            <p className="text-sm font-bold"
                                                style={{ color: 'var(--color-text-primary)' }}>
                                                {flat.flatNumber}
                                            </p>
                                            <span className="text-xs font-semibold"
                                                style={{
                                                    color: flat.isOwing
                                                        ? 'var(--color-warning-strong)'
                                                        : 'var(--color-inflow-strong)',
                                                }}>
                                                {flat.isOwing ? 'Owing' : 'Paid'}
                                            </span>
                                        </div>
                                        {flat.tenantName && (
                                            <p className="text-xs mt-0.5 truncate"
                                                style={{ color: 'var(--color-text-muted)' }}>
                                                {flat.tenantName}
                                            </p>
                                        )}
                                        {flat.balance > 0 && (
                                            <p className="text-xs mt-1"
                                                style={{ color: 'var(--color-info-strong)' }}>
                                                +{formatAmount(flat.balance)} credit
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            <BottomNav role="admin" active="/admin" />
        </main>
    );
}