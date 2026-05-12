'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Handshake, CheckCircle2 } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import BottomNav from '@/components/shared/BottomNav';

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
                body: JSON.stringify({ title, amountPerFlat: parseFloat(amountPerFlat) }),
            });
            const data = await res.json();
            if (!res.ok) { setError(data.error || 'Failed to create donation'); return; }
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
            <div className="min-h-screen flex items-center justify-center px-4"
                style={{ background: 'var(--color-page)' }}>
                <div className="text-center">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                        style={{ background: 'var(--color-inflow-bg)' }}>
                        <CheckCircle2 size={32} style={{ color: 'var(--color-inflow-strong)' }} />
                    </div>
                    <h2 className="text-lg font-semibold" style={{ color: 'var(--color-text-base)' }}>
                        Donation request created
                    </h2>
                    <p className="text-sm mt-1" style={{ color: 'var(--color-text-muted)' }}>Redirecting...</p>
                </div>
            </div>
        );
    }

    return (
        <main style={{ background: 'var(--color-page)', minHeight: '100vh' }}>
            <PageHeader title="New Donation Request" backHref="/admin/donations" />

            <div className="max-w-lg mx-auto px-4 py-6 space-y-5 bottom-safe">

                <div>
                    <label className="block text-xs font-semibold mb-2"
                        style={{ color: 'var(--color-text-secondary)' }}>Title</label>
                    <input type="text" value={title} onChange={(e) => setTitle(e.target.value)}
                        required placeholder="e.g. Security upgrade"
                        className="w-full px-4 py-3.5 rounded-xl text-sm outline-none"
                        style={{
                            background: 'var(--color-surface)',
                            border: '1px solid var(--color-border)',
                            color: 'var(--color-text-base)',
                        }} />
                </div>

                <div>
                    <label className="block text-xs font-semibold mb-2"
                        style={{ color: 'var(--color-text-secondary)' }}>Amount per flat (₦)</label>
                    <input type="number" value={amountPerFlat}
                        onChange={(e) => setAmountPerFlat(e.target.value)}
                        required min="1" placeholder="0"
                        className="w-full px-4 py-3.5 rounded-xl text-sm outline-none"
                        style={{
                            background: 'var(--color-surface)',
                            border: '1px solid var(--color-border)',
                            color: 'var(--color-text-base)',
                        }} />
                    {amountPerFlat && (
                        <p className="text-xs mt-2 px-1" style={{ color: 'var(--color-text-muted)' }}>
                            Total expected from 28 flats:{' '}
                            <span className="font-semibold" style={{ color: 'var(--color-text-base)' }}>
                                ₦{(parseFloat(amountPerFlat) * 28).toLocaleString()}
                            </span>
                        </p>
                    )}
                </div>

                {error && (
                    <div className="px-4 py-3 rounded-xl text-sm"
                        style={{ background: 'var(--color-outflow-bg)', color: 'var(--color-outflow-text)' }}>
                        {error}
                    </div>
                )}

                <button type="button" onClick={handleSubmit}
                    disabled={loading || !title || !amountPerFlat}
                    className="w-full flex items-center justify-center gap-2 py-4 rounded-xl text-sm font-semibold transition-opacity disabled:opacity-50"
                    style={{ background: 'var(--color-brand-bg)', color: 'var(--color-brand-text)' }}>
                    <Handshake size={16} />
                    {loading ? 'Creating...' : 'Create Donation Request'}
                </button>
            </div>

            <BottomNav role="admin" active="/admin/donations" />
        </main>
    );
}