'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Flat {
    id: string;
    flatNumber: string;
    tenantName: string | null;
    balance: number;
}

interface Donation {
    id: string;
    title: string;
    amountPerFlat: number;
}

export default function PaymentForm() {
    const router = useRouter();
    const [flats, setFlats] = useState<Flat[]>([]);
    const [donations, setDonations] = useState<Donation[]>([]);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    const [flatId, setFlatId] = useState('');
    const [amount, setAmount] = useState('');
    const [type, setType] = useState<'maintenance' | 'donation'>('maintenance');
    const [donationId, setDonationId] = useState('');
    const [description, setDescription] = useState('');

    const monthlyFee = parseInt(process.env.NEXT_PUBLIC_MONTHLY_FEE ?? '1500000') / 100;

    useEffect(() => {
        fetch('/api/flats').then((r) => r.json()).then(setFlats);
        fetch('/api/donations').then((r) => r.json()).then(setDonations);
    }, []);

    // Auto-fill amount when type or donation changes
    useEffect(() => {
        if (type === 'maintenance') {
            setAmount(String(monthlyFee));
            setDonationId('');
        } else if (type === 'donation' && donationId) {
            const donation = donations.find((d) => d.id === donationId);
            if (donation) setAmount(String(donation.amountPerFlat / 100));
        }
    }, [type, donationId, donations, monthlyFee]);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = await fetch('/api/payments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    flatId,
                    amount: parseFloat(amount),
                    type,
                    donationId: donationId || undefined,
                    description: description || undefined,
                }),
            });

            const data = await res.json();
            console.log('Response:', res.status, data);

            if (!res.ok) {
                setError(data.error || 'Failed to record payment');
                return;
            }

            setSuccess(true);
            setTimeout(() => router.push('/admin'), 1500);
        } catch {
            setError('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    if (success) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
                <div className="text-center">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-3xl">✓</span>
                    </div>
                    <h2 className="text-lg font-semibold text-gray-900">Payment recorded</h2>
                    <p className="text-sm text-gray-400 mt-1">Redirecting to dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b border-gray-100 px-4 py-4 flex items-center gap-3 sticky top-0 z-10">
                <button
                    onClick={() => router.back()}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                    ← Back
                </button>
                <h1 className="text-lg font-semibold text-gray-900">Record Payment</h1>
            </header>

            <div className="max-w-lg mx-auto px-4 py-6">
                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* Payment type toggle */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Payment type
                        </label>
                        <div className="inline-flex rounded-xl border border-gray-200 p-1 w-full">
                            {(['maintenance', 'donation'] as const).map((t) => (
                                <button
                                    key={t}
                                    type="button"
                                    onClick={() => setType(t)}
                                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${type === t
                                        ? 'bg-gray-900 text-white'
                                        : 'text-gray-500 hover:text-gray-700'
                                        }`}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Flat selector */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                            Flat
                        </label>
                        <select
                            value={flatId}
                            onChange={(e) => setFlatId(e.target.value)}
                            required
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900 bg-white text-sm"
                        >
                            <option value="">Select a flat...</option>
                            {flats.map((flat) => (
                                <option key={flat.id} value={flat.id}>
                                    Flat {flat.flatNumber}
                                    {flat.tenantName ? ` — ${flat.tenantName}` : ''}
                                    {flat.balance > 0 ? ` (Credit: ₦${flat.balance / 100})` : ''}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Donation selector (only when type is donation) */}
                    {type === 'donation' && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                Donation
                            </label>
                            <select
                                value={donationId}
                                onChange={(e) => setDonationId(e.target.value)}
                                required
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900 bg-white text-sm"
                            >
                                <option value="">Select a donation...</option>
                                {donations.map((d) => (
                                    <option key={d.id} value={d.id}>
                                        {d.title} — ₦{d.amountPerFlat / 100}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    {/* Amount */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                            Amount (₦)
                        </label>
                        <input
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            required
                            min="1"
                            placeholder="0"
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
                        />
                        {type === 'maintenance' && amount && parseFloat(amount) > monthlyFee && (
                            <p className="text-xs text-blue-500 mt-1.5">
                                ₦{(parseFloat(amount) - monthlyFee).toLocaleString()} will be added as credit
                            </p>
                        )}
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                            Note <span className="text-gray-400 font-normal">(optional)</span>
                        </label>
                        <input
                            type="text"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="e.g. January payment"
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
                        />
                    </div>

                    {error && (
                        <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-gray-900 text-white py-3.5 rounded-xl font-medium text-sm hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? 'Recording...' : 'Record Payment'}
                    </button>
                </form>
            </div>
        </main>
    );
}