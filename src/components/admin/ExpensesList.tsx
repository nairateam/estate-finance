'use client';

import { useEffect, useState } from 'react';
import { Search, Plus, Receipt } from 'lucide-react';
import { formatAmount } from '@/lib/currency';
import PageHeader from '@/components/shared/PageHeader';
import BottomNav from '@/components/shared/BottomNav';

interface Expense {
    id: string; title: string; amount: number;
    category: string | null; receiptUrl: string | null; date: string;
}

const CATEGORY_COLORS: Record<string, { bg: string; text: string }> = {
    Security: { bg: 'var(--color-info-bg)', text: 'var(--color-info-strong)' },
    Cleaning: { bg: 'var(--color-inflow-bg)', text: 'var(--color-inflow-strong)' },
    Electricity: { bg: 'var(--color-warning-bg)', text: 'var(--color-warning-strong)' },
    Water: { bg: 'var(--color-info-bg)', text: 'var(--color-info-text)' },
    Maintenance: { bg: 'var(--color-warning-bg)', text: 'var(--color-warning-text)' },
    Generator: { bg: 'var(--color-outflow-bg)', text: 'var(--color-outflow-strong)' },
    Repairs: { bg: '#EEEDFE', text: '#534AB7' },
    Other: { bg: 'var(--color-page)', text: 'var(--color-text-muted)' },
};

export default function ExpensesList() {
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');

    useEffect(() => {
        fetch('/api/expenses').then((r) => r.json()).then((data) => {
            setExpenses(data); setLoading(false);
        });
    }, []);

    const categories = Array.from(new Set(expenses.map((e) => e.category).filter(Boolean))) as string[];
    const filtered = expenses.filter((e) => {
        const matchSearch = e.title.toLowerCase().includes(search.toLowerCase()) ||
            e.category?.toLowerCase().includes(search.toLowerCase());
        const matchCat = categoryFilter ? e.category === categoryFilter : true;
        return matchSearch && matchCat;
    });
    const total = filtered.reduce((acc, e) => acc + e.amount, 0);

    return (
        <main style={{ background: 'var(--color-page)', minHeight: '100vh' }}>
            <PageHeader
                title="Expenses"
                subtitle={`${filtered.length} records · ${formatAmount(total)}`}
                action={
                    <a href="/admin/expenses/new"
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
                        placeholder="Search expenses..."
                        className="w-full pl-10 pr-4 py-3.5 rounded-xl text-sm outline-none"
                        style={{
                            background: 'var(--color-surface)',
                            border: '1px solid var(--color-border)',
                            color: 'var(--color-text-base)',
                        }} />
                </div>

                {categories.length > 0 && (
                    <div className="flex gap-2 flex-wrap">
                        {['', ...categories].map((cat) => (
                            <button key={cat} onClick={() => setCategoryFilter(cat)}
                                className="px-3 py-1.5 rounded-full text-xs font-medium transition-colors"
                                style={{
                                    background: categoryFilter === cat ? 'var(--color-brand-bg)' : 'var(--color-surface)',
                                    color: categoryFilter === cat ? 'var(--color-brand-text)' : 'var(--color-text-muted)',
                                    border: '1px solid var(--color-border)',
                                }}>
                                {cat === '' ? 'All' : cat}
                            </button>
                        ))}
                    </div>
                )}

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
                            <Receipt size={24} style={{ color: 'var(--color-text-hint)' }} />
                        </div>
                        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>No expenses found</p>
                    </div>
                ) : (
                    <div className="space-y-2">
                        {filtered.map((expense) => {
                            const catStyle = expense.category
                                ? CATEGORY_COLORS[expense.category] ?? CATEGORY_COLORS.Other
                                : null;
                            return (
                                <div key={expense.id} className="surface rounded-xl px-4 py-4">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <p className="text-sm font-semibold"
                                                    style={{ color: 'var(--color-text-base)' }}>
                                                    {expense.title}
                                                </p>
                                                {catStyle && expense.category && (
                                                    <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                                                        style={{ background: catStyle.bg, color: catStyle.text }}>
                                                        {expense.category}
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs mt-1" style={{ color: 'var(--color-text-muted)' }}>
                                                {new Date(expense.date).toLocaleDateString('en-NG', {
                                                    day: 'numeric', month: 'short', year: 'numeric',
                                                })}
                                            </p>
                                            {expense.receiptUrl && (
                                                <a href={expense.receiptUrl} target="_blank" rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 text-xs mt-2"
                                                    style={{ color: 'var(--color-info-strong)' }}>
                                                    <Receipt size={11} /> View receipt
                                                </a>
                                            )}
                                        </div>
                                        <p className="text-sm font-bold shrink-0"
                                            style={{ color: 'var(--color-outflow-strong)' }}>
                                            -{formatAmount(expense.amount)}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            <BottomNav role="admin" active="/admin/expenses" />
        </main>
    );
}