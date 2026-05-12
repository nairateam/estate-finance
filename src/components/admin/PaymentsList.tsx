'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatAmount } from '@/lib/currency';

interface Payment {
    id: string;
    amount: number;
    type: string;
    description: string | null;
    date: string;
    flat: {
        flatNumber: string;
        tenantName: string | null;
    };
}

export default function PaymentsList() {
    const router = useRouter();
    const [payments, setPayments] = useState<Payment[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState('');

    useEffect(() => {
        fetch('/api/payments')
            .then((r) => r.json())
            .then((data) => {
                setPayments(data);
                setLoading(false);
            });
    }, []);

    const filtered = payments.filter((p) => {
        const matchesSearch =
            p.flat.flatNumber.toLowerCase().includes(search.toLowerCase()) ||
            p.flat.tenantName?.toLowerCase().includes(search.toLowerCase()) ||
            p.description?.toLowerCase().includes(search.toLowerCase());
        const matchesType = typeFilter ? p.type === typeFilter : true;
        return matchesSearch && matchesType;
    });

    const total = filtered.reduce((acc, p) => acc + p.amount, 0);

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
                        <h1 className="text-lg font-semibold text-gray-900">Payments</h1>
                        <p className="text-xs text-gray-400">
                            {filtered.length} records · {formatAmount(total)} total
                        </p>
                    </div>
                </div>
                <a
                    href="/admin/payments/new"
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
                    placeholder="Search by flat, name or note..."
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm bg-white"
                />

                {/* Type filter */}
                <div className="flex gap-2">
                    {['', 'maintenance', 'donation'].map((t) => (
                        <button
                            key={t}
                            onClick={() => setTypeFilter(t)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${typeFilter === t
                                    ? 'bg-gray-900 text-white'
                                    : 'bg-white border border-gray-200 text-gray-500'
                                }`}
                        >
                            {t === '' ? 'All' : t}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <p className="text-sm text-gray-400 text-center py-8">Loading...</p>
                ) : filtered.length === 0 ? (
                    <div className="text-center py-16">
                        <span className="text-4xl block mb-3">💳</span>
                        <p className="text-sm text-gray-500">No payments found</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {filtered.map((payment) => (
                            <div
                                key={payment.id}
                                className="bg-white rounded-2xl border border-gray-100 px-5 py-4 flex items-center justify-between"
                            >
                                <div className="flex items-center gap-3">
                                    {/* Flat badge */}
                                    <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center shrink-0">
                                        <span className="text-xs font-bold text-gray-600">
                                            {payment.flat.flatNumber}
                                        </span>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">
                                            {payment.flat.tenantName ?? `Flat ${payment.flat.flatNumber}`}
                                        </p>
                                        <div className="flex items-center gap-2 mt-0.5">
                                            <span
                                                className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${payment.type === 'maintenance'
                                                        ? 'bg-blue-50 text-blue-600'
                                                        : 'bg-purple-50 text-purple-600'
                                                    }`}
                                            >
                                                {payment.type}
                                            </span>
                                            <span className="text-xs text-gray-400">
                                                {new Date(payment.date).toLocaleDateString('en-NG', {
                                                    day: 'numeric',
                                                    month: 'short',
                                                    year: 'numeric',
                                                })}
                                            </span>
                                        </div>
                                        {payment.description && (
                                            <p className="text-xs text-gray-400 mt-0.5">
                                                {payment.description}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <p className="text-sm font-semibold text-green-600 shrink-0">
                                    +{formatAmount(payment.amount)}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </main >
    );
}