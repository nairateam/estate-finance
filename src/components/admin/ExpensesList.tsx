'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatAmount } from '@/lib/currency';

interface Expense {
    id: string;
    title: string;
    amount: number;
    category: string | null;
    receiptUrl: string | null;
    date: string;
}

const CATEGORY_COLORS: Record<string, string> = {
    Security: 'bg-blue-50 text-blue-600',
    Cleaning: 'bg-green-50 text-green-600',
    Electricity: 'bg-yellow-50 text-yellow-600',
    Water: 'bg-cyan-50 text-cyan-600',
    Maintenance: 'bg-orange-50 text-orange-600',
    Generator: 'bg-red-50 text-red-600',
    Repairs: 'bg-purple-50 text-purple-600',
    Other: 'bg-gray-50 text-gray-600',
};

export default function ExpensesList() {
    const router = useRouter();
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');

    useEffect(() => {
        fetch('/api/expenses')
            .then((r) => r.json())
            .then((data) => {
                setExpenses(data);
                setLoading(false);
            });
    }, []);

    const categories = Array.from(
        new Set(expenses.map((e) => e.category).filter(Boolean))
    ) as string[];

    const filtered = expenses.filter((e) => {
        const matchesSearch =
            e.title.toLowerCase().includes(search.toLowerCase()) ||
            e.category?.toLowerCase().includes(search.toLowerCase());
        const matchesCategory = categoryFilter
            ? e.category === categoryFilter
            : true;
        return matchesSearch && matchesCategory;
    });

    const total = filtered.reduce((acc, e) => acc + e.amount, 0);

    return (
        <main className="min-h-screen bg-gray-50">
            <header className="bg-white border-b border-gray-100 px-4 py-4 flex items-center justify-between sticky top-0 z-10">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => router.back()}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        ← Back
                    </button>
                    <div>
                        <h1 className="text-lg font-semibold text-gray-900">Expenses</h1>
                        <p className="text-xs text-gray-400">
                            {filtered.length} records · {formatAmount(total)} total
                        </p>
                    </div>
                </div>
                <a
                    href="/admin/expenses/new"
                    className="bg-gray-900 text-white text-xs font-medium px-4 py-2 rounded-xl hover:bg-gray-700 transition-colors"
                >
                    + New
                </a>
            </header>

            <div className="max-w-lg mx-auto px-4 py-6 space-y-4">
                {/* Search */}
                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search expenses..."
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm bg-white"
                />

                {/* Category filter */}
                {categories.length > 0 && (
                    <div className="flex gap-2 flex-wrap">
                        <button
                            onClick={() => setCategoryFilter('')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${categoryFilter === ''
                                    ? 'bg-gray-900 text-white'
                                    : 'bg-white border border-gray-200 text-gray-500'
                                }`}
                        >
                            All
                        </button>
                        {categories.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setCategoryFilter(cat)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${categoryFilter === cat
                                        ? 'bg-gray-900 text-white'
                                        : 'bg-white border border-gray-200 text-gray-500'
                                    }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                )}

                {loading ? (
                    <p className="text-sm text-gray-400 text-center py-8">Loading...</p>
                ) : filtered.length === 0 ? (
                    <div className="text-center py-16">
                        <span className="text-4xl block mb-3">🧾</span>
                        <p className="text-sm text-gray-500">No expenses found</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {filtered.map((expense) => (
                            <div
                                key={expense.id}
                                className="bg-white rounded-2xl border border-gray-100 px-5 py-4"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <p className="text-sm font-semibold text-gray-900">
                                                {expense.title}
                                            </p>
                                            {expense.category && (
                                                <span
                                                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${CATEGORY_COLORS[expense.category] ??
                                                        'bg-gray-50 text-gray-600'
                                                        }`}
                                                >
                                                    {expense.category}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-gray-400 mt-1">
                                            {new Date(expense.date).toLocaleDateString('en-NG', {
                                                day: 'numeric',
                                                month: 'short',
                                                year: 'numeric',
                                            })}
                                        </p>
                                    </div>
                                    <p className="text-sm font-semibold text-red-500 shrink-0">
                                        -{formatAmount(expense.amount)}
                                    </p>
                                </div>

                                {/* Receipt link */}
                                {expense.receiptUrl && (
                                    <a
                                        href={expense.receiptUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-3 flex items-center gap-1.5 text-xs text-blue-500 hover:text-blue-700 transition-colors"
                                    >
                                        <span>📎</span>
                                        View receipt
                                    </a>
                                )}
                            </div>
                        ))}
                    </div>
                )
                }
            </div >
        </main >
    );
}