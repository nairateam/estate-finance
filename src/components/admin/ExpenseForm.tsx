'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const CATEGORIES = [
    'Security',
    'Cleaning',
    'Electricity',
    'Water',
    'Maintenance',
    'Generator',
    'Repairs',
    'Other',
];

export default function ExpenseForm() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    const [title, setTitle] = useState('');
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState('');
    const [receipt, setReceipt] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;
        setReceipt(file);

        // Show image preview if it's an image
        if (file.type.startsWith('image/')) {
            const url = URL.createObjectURL(file);
            setPreviewUrl(url);
        } else {
            setPreviewUrl(null);
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const formData = new FormData();
            formData.append('title', title);
            formData.append('amount', amount);
            if (category) formData.append('category', category);
            if (receipt) formData.append('receipt', receipt);

            const res = await fetch('/api/expenses', {
                method: 'POST',
                body: formData,
            });

            const data = await res.json();
            if (!res.ok) {
                setError(data.error || 'Failed to log expense');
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
                    <h2 className="text-lg font-semibold text-gray-900">Expense logged</h2>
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
                <h1 className="text-lg font-semibold text-gray-900">Log Expense</h1>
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
                            placeholder="e.g. Generator fuel"
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
                        />
                    </div>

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
                    </div>

                    {/* Category */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                            Category <span className="text-gray-400 font-normal">(optional)</span>
                        </label>
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900 bg-white text-sm"
                        >
                            <option value="">Select a category...</option>
                            {CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>

                    {/* Receipt upload */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                            Receipt <span className="text-gray-400 font-normal">(optional — image or PDF)</span>
                        </label>
                        <label className="block w-full cursor-pointer">
                            <div className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors ${receipt ? 'border-gray-400 bg-gray-50' : 'border-gray-200 hover:border-gray-300'
                                }`}>
                                {previewUrl ? (
                                    <img
                                        src={previewUrl}
                                        alt="Receipt preview"
                                        className="max-h-40 mx-auto rounded-lg object-contain"
                                    />
                                ) : receipt ? (
                                    <div className="flex items-center justify-center gap-2">
                                        <span className="text-2xl">📄</span>
                                        <span className="text-sm text-gray-600 truncate max-w-[200px]">
                                            {receipt.name}
                                        </span>
                                    </div>
                                ) : (
                                    <div>
                                        <span className="text-3xl block mb-2">📎</span>
                                        <p className="text-sm text-gray-500">Tap to upload receipt</p>
                                        <p className="text-xs text-gray-400 mt-1">JPG, PNG or PDF</p>
                                    </div>
                                )}
                            </div>
                            <input
                                type="file"
                                accept="image/*,.pdf"
                                onChange={handleFileChange}
                                className="hidden"
                            />
                        </label>
                        {receipt && (
                            <button
                                type="button"
                                onClick={() => { setReceipt(null); setPreviewUrl(null); }}
                                className="text-xs text-red-400 hover:text-red-600 mt-2 transition-colors"
                            >
                                Remove file
                            </button>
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
                        {loading ? 'Saving...' : 'Log Expense'}
                    </button>
                </form>
            </div>
        </main>
    );
}