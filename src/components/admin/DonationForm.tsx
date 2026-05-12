'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function DonationForm() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    const [title, setTitle] = useState('');
    const [amountPerFlat, setAmountPerFlat] = useState('');

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = await fetch('/api/donations', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title,
                    amountPerFlat: parseFloat(amountPerFlat),
                }),
            });

            const data = await res.json();
            if (!res.ok) {
                setError(data.error || 'Failed to create donation request');
                return;
            }

            setSuccess(true);
            setTimeout(() => router.push('/admin/donations'), 1500);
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
                    <h2 className="text-lg font-semibold text-gray-900">Donation request created</h2>
                    <p className="text-sm text-gray-400 mt-1">Redirecting...</p>
                </div>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-gray-50">
            <header className="bg-white border-b border-gray-100 px-4 py-4 flex items-center gap-3 sticky top-0 z-10">
                <button
                    onClick={() => router.back()}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                    ← Back
                </button>
                <h1 className="text-lg font-semibold text-gray-900">New Donation Request</h1>
            </header>

            <div className="max-w-lg mx-auto px-4 py-6">
                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* Title */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                            Title
                        </label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                            placeholder="e.g. Security upgrade"
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
                        />
                    </div>

                    {/* Amount per flat */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                            Amount per flat (₦)
                        </label>
                        <input
                            type="number"
                            value={amountPerFlat}
                            onChange={(e) => setAmountPerFlat(e.target.value)}
                            required
                            min="1"
                            placeholder="0"
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
                        />
                        {amountPerFlat && (
                            <p className="text-xs text-gray-400 mt-1.5">
                                Total expected from all 28 flats:{' '}
                                <span className="font-medium text-gray-600">
                                    ₦{(parseFloat(amountPerFlat) * 28).toLocaleString()}
                                </span>
                            </p>
                        )}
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
                        {loading ? 'Creating...' : 'Create Donation Request'}
                    </button>
                </form>
            </div>
        </main>
    );
}