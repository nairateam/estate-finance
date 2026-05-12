'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatAmount } from '@/lib/currency';

interface Flat {
    id: string;
    flatNumber: string;
    tenantName: string | null;
}

interface Payment {
    id: string;
    flatId: string;
    amount: number;
}

interface Donation {
    id: string;
    title: string;
    amountPerFlat: number;
    createdAt: string;
    payments: Payment[];
}

export default function DonationsTracker() {
    const router = useRouter();
    const [donations, setDonations] = useState<Donation[]>([]);
    const [flats, setFlats] = useState<Flat[]>([]);
    const [loading, setLoading] = useState(true);
    const [expandedId, setExpandedId] = useState<string | null>(null);

    useEffect(() => {
        Promise.all([
            fetch('/api/donations/tracker').then((r) => r.json()),
            fetch('/api/flats').then((r) => r.json()),
        ]).then(([donationsData, flatsData]) => {
            setDonations(donationsData);
            setFlats(flatsData);
            setLoading(false);
        });
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <p className="text-sm text-gray-400">Loading...</p>
            </div>
        );
    }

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
                    <h1 className="text-lg font-semibold text-gray-900">Donations</h1>
                </div>
                <a
                    href="/admin/donations/new"
                    className="bg-gray-900 text-white text-xs font-medium px-4 py-2 rounded-xl hover:bg-gray-700 transition-colors"
                >
                    + New
                </a>
            </header>

            <div className="max-w-lg mx-auto px-4 py-6 space-y-4">
                {donations.length === 0 && (
                    <div className="text-center py-16">
                        <span className="text-4xl block mb-3">🤝</span>
                        <p className="text-sm text-gray-500">No donation requests yet</p>
                        <a
                            href="/admin/donations/new"
                            className="inline-block mt-4 text-sm font-medium text-gray-900 underline underline-offset-2"
                        >
                            Create one
                        </a>
                    </div>
                )
                }

                {
                    donations.map((donation) => {
                        const paidFlatIds = new Set(donation.payments.map((p) => p.flatId));
                        const paidCount = paidFlatIds.size;
                        const totalCount = flats.length;
                        const collected = donation.payments.reduce((acc, p) => acc + p.amount, 0);
                        const expected = donation.amountPerFlat * totalCount;
                        const progress = Math.round((paidCount / totalCount) * 100);
                        const isExpanded = expandedId === donation.id;

                        return (
                            <div
                                key={donation.id}
                                className="bg-white rounded-2xl border border-gray-100 overflow-hidden"
                            >
                                {/* Summary row */}
                                <button
                                    onClick={() => setExpandedId(isExpanded ? null : donation.id)}
                                    className="w-full px-5 py-4 text-left"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold text-gray-900 truncate">
                                                {donation.title}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-0.5">
                                                {formatAmount(donation.amountPerFlat)} per flat ·{' '}
                                                {new Date(donation.createdAt).toLocaleDateString('en-NG', {
                                                    day: 'numeric',
                                                    month: 'short',
                                                    year: 'numeric',
                                                })}
                                            </p>
                                        </div>
                                        <div className="text-right shrink-0">
                                            <p className="text-sm font-semibold text-gray-900">
                                                {paidCount}/{totalCount}
                                            </p>
                                            <p className="text-xs text-gray-400">paid</p>
                                        </div>
                                    </div>

                                    {/* Progress bar */}
                                    <div className="mt-3">
                                        <div className="flex justify-between text-xs text-gray-400 mb-1">
                                            <span>{formatAmount(collected)} collected</span>
                                            <span>{progress}%</span>
                                        </div>
                                        <div className="w-full bg-gray-100 rounded-full h-1.5">
                                            <div
                                                className="bg-gray-900 h-1.5 rounded-full transition-all"
                                                style={{ width: `${progress}%` }}
                                            />
                                        </div>
                                        <p className="text-xs text-gray-400 mt-1">
                                            of {formatAmount(expected)} expected
                                        </p>
                                    </div>

                                    <p className="text-xs text-gray-400 mt-2 text-right">
                                        {isExpanded ? '▲ Hide' : '▼ Show'} per flat status
                                    </p>
                                </button>

                                {/* Per-flat breakdown */}
                                {isExpanded && (
                                    <div className="border-t border-gray-100 px-5 py-3">
                                        <div className="grid grid-cols-2 gap-2">
                                            {flats.map((flat) => {
                                                const hasPaid = paidFlatIds.has(flat.id);
                                                return (
                                                    <div
                                                        key={flat.id}
                                                        className={`flex items-center justify-between rounded-xl px-3 py-2 ${hasPaid ? 'bg-green-50' : 'bg-red-50'
                                                            }`}
                                                    >
                                                        <div>
                                                            <p className="text-xs font-semibold text-gray-800">
                                                                {flat.flatNumber}
                                                            </p>
                                                            {flat.tenantName && (
                                                                <p className="text-xs text-gray-400 truncate max-w-[80px]">
                                                                    {flat.tenantName}
                                                                </p>
                                                            )}
                                                        </div>
                                                        <span
                                                            className={`text-xs font-medium ${hasPaid ? 'text-green-600' : 'text-red-400'
                                                                }`}
                                                        >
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
                }
            </div >
        </main >
    );
}