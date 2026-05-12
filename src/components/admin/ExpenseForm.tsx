'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Receipt, Paperclip, X, CheckCircle2, ChevronDown } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import BottomNav from '@/components/shared/BottomNav';

const CATEGORIES = [
    'Security', 'Cleaning', 'Electricity', 'Water',
    'Maintenance', 'Generator', 'Repairs', 'Other',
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
        if (file.type.startsWith('image/')) {
            setPreviewUrl(URL.createObjectURL(file));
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
            const res = await fetch('/api/expenses', { method: 'POST', body: formData });
            const data = await res.json();
            if (!res.ok) { setError(data.error || 'Failed to log expense'); return; }
            setSuccess(true);
            setTimeout(() => router.push('/admin/expenses'), 1500);
        } catch {
            setError('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    if (success) {
        return (
            <div className="min-h-screen flex items-center justify-center px-4"
                style={{ background: 'var(--color-page)' }}>
                <div className="text-center">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                        style={{ background: 'var(--color-inflow-bg)' }}>
                        <CheckCircle2 size={32} style={{ color: 'var(--color-inflow-strong)' }} />
                    </div>
                    <h2 className="text-lg font-semibold" style={{ color: 'var(--color-text-base)' }}>
                        Expense logged
                    </h2>
                    <p className="text-sm mt-1" style={{ color: 'var(--color-text-muted)' }}>Redirecting...</p>
                </div>
            </div>
        );
    }

    return (
        <main style={{ background: 'var(--color-page)', minHeight: '100vh' }}>
            <PageHeader title="Log Expense" backHref="/admin/expenses" />

            <div className="max-w-lg mx-auto px-4 py-6 space-y-5 bottom-safe">

                {/* Title */}
                <div>
                    <label className="block text-xs font-semibold mb-2"
                        style={{ color: 'var(--color-text-secondary)' }}>Title</label>
                    <input type="text" value={title} onChange={(e) => setTitle(e.target.value)}
                        required placeholder="e.g. Generator fuel"
                        className="w-full px-4 py-3.5 rounded-xl text-sm outline-none"
                        style={{
                            background: 'var(--color-surface)',
                            border: '1px solid var(--color-border)',
                            color: 'var(--color-text-base)',
                        }} />
                </div>

                {/* Amount */}
                <div>
                    <label className="block text-xs font-semibold mb-2"
                        style={{ color: 'var(--color-text-secondary)' }}>Amount (₦)</label>
                    <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)}
                        required min="1" placeholder="0"
                        className="w-full px-4 py-3.5 rounded-xl text-sm outline-none"
                        style={{
                            background: 'var(--color-surface)',
                            border: '1px solid var(--color-border)',
                            color: 'var(--color-text-base)',
                        }} />
                </div>

                {/* Category */}
                <div>
                    <label className="block text-xs font-semibold mb-2"
                        style={{ color: 'var(--color-text-secondary)' }}>
                        Category{' '}
                        <span style={{ color: 'var(--color-text-hint)', fontWeight: 400 }}>(optional)</span>
                    </label>
                    <div className="relative">
                        <select value={category} onChange={(e) => setCategory(e.target.value)}
                            className="w-full px-4 py-3.5 rounded-xl text-sm appearance-none outline-none"
                            style={{
                                background: 'var(--color-surface)',
                                border: '1px solid var(--color-border)',
                                color: category ? 'var(--color-text-base)' : 'var(--color-text-hint)',
                            }}>
                            <option value="">Select a category...</option>
                            {CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                        <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"
                            style={{ color: 'var(--color-text-hint)' }} />
                    </div>
                </div>

                {/* Receipt upload */}
                <div>
                    <label className="block text-xs font-semibold mb-2"
                        style={{ color: 'var(--color-text-secondary)' }}>
                        Receipt{' '}
                        <span style={{ color: 'var(--color-text-hint)', fontWeight: 400 }}>(optional)</span>
                    </label>
                    <label className="block cursor-pointer">
                        <div className="rounded-xl p-6 text-center transition-colors"
                            style={{
                                border: `2px dashed ${receipt ? 'var(--color-brand-light)' : 'var(--color-border)'}`,
                                background: receipt ? 'var(--color-inflow-bg)' : 'var(--color-surface)',
                            }}>
                            {previewUrl ? (
                                <img src={previewUrl} alt="Receipt preview"
                                    className="max-h-40 mx-auto rounded-lg object-contain" />
                            ) : receipt ? (
                                <div className="flex items-center justify-center gap-2">
                                    <Receipt size={20} style={{ color: 'var(--color-brand-light)' }} />
                                    <span className="text-sm truncate max-w-[200px]"
                                        style={{ color: 'var(--color-inflow-text)' }}>
                                        {receipt.name}
                                    </span>
                                </div>
                            ) : (
                                <div>
                                    <Paperclip size={24} className="mx-auto mb-2"
                                        style={{ color: 'var(--color-text-hint)' }} />
                                    <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
                                        Tap to upload receipt
                                    </p>
                                    <p className="text-xs mt-1" style={{ color: 'var(--color-text-hint)' }}>
                                        JPG, PNG or PDF
                                    </p>
                                </div>
                            )}
                        </div>
                        <input type="file" accept="image/*,.pdf" onChange={handleFileChange} className="hidden" />
                    </label>
                    {receipt && (
                        <button type="button"
                            onClick={() => { setReceipt(null); setPreviewUrl(null); }}
                            className="flex items-center gap-1 text-xs mt-2 transition-opacity"
                            style={{ color: 'var(--color-outflow-strong)' }}>
                            <X size={12} /> Remove file
                        </button>
                    )}
                </div>

                {error && (
                    <div className="px-4 py-3 rounded-xl text-sm"
                        style={{ background: 'var(--color-outflow-bg)', color: 'var(--color-outflow-text)' }}>
                        {error}
                    </div>
                )}

                <button type="button" onClick={handleSubmit} disabled={loading || !title || !amount}
                    className="w-full flex items-center justify-center gap-2 py-4 rounded-xl text-sm font-semibold transition-opacity disabled:opacity-50"
                    style={{ background: 'var(--color-brand-bg)', color: 'var(--color-brand-text)' }}>
                    <Receipt size={16} />
                    {loading ? 'Saving...' : 'Log Expense'}
                </button>
            </div>

            <BottomNav role="admin" active="/admin/expenses" />
        </main>
    );
}