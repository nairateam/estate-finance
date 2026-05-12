'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CreditCard, ChevronDown, CheckCircle2 } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import BottomNav from '@/components/shared/BottomNav';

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
            if (!res.ok) { setError(data.error || 'Failed to record payment'); return; }
            setSuccess(true);
            setTimeout(() => router.push('/admin/payments'), 1500);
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
                        Payment recorded
                    </h2>
                    <p className="text-sm mt-1" style={{ color: 'var(--color-text-muted)' }}>
                        Redirecting...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <main style={{ background: 'var(--color-page)', minHeight: '100vh' }}>
            <PageHeader title="Record Payment" backHref="/admin/payments" />

            <div className="max-w-lg mx-auto px-4 py-6 space-y-5 bottom-safe">

                {/* Type toggle */}
                <div>
                    <label className="block text-xs font-semibold mb-2"
                        style={{ color: 'var(--color-text-secondary)' }}>
                        Payment type
                    </label>
                    <div className="flex rounded-xl p-1 gap-1"
                        style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                        {(['maintenance', 'donation'] as const).map((t) => (
                            <button key={t} type="button" onClick={() => setType(t)}
                                className="flex-1 py-2.5 rounded-lg text-sm font-semibold capitalize transition-all"
                                style={{
                                    background: type === t ? 'var(--color-brand-bg)' : 'transparent',
                                    color: type === t ? 'var(--color-brand-text)' : 'var(--color-text-muted)',
                                }}>
                                {t}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Flat selector */}
                <div>
                    <label className="block text-xs font-semibold mb-2"
                        style={{ color: 'var(--color-text-secondary)' }}>
                        Flat
                    </label>
                    <div className="relative">
                        <select value={flatId} onChange={(e) => setFlatId(e.target.value)} required
                            className="w-full px-4 py-3.5 rounded-xl text-sm appearance-none outline-none"
                            style={{
                                background: 'var(--color-surface)',
                                border: '1px solid var(--color-border)',
                                color: flatId ? 'var(--color-text-base)' : 'var(--color-text-hint)',
                            }}>
                            <option value="">Select a flat...</option>
                            {flats.map((flat) => (
                                <option key={flat.id} value={flat.id}>
                                    Flat {flat.flatNumber}
                                    {flat.tenantName ? ` — ${flat.tenantName}` : ''}
                                    {flat.balance > 0 ? ` (Credit: ₦${(flat.balance / 100).toLocaleString()})` : ''}
                                </option>
                            ))}
                        </select>
                        <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"
                            style={{ color: 'var(--color-text-hint)' }} />
                    </div>
                </div>

                {/* Donation selector */}
                {type === 'donation' && (
                    <div>
                        <label className="block text-xs font-semibold mb-2"
                            style={{ color: 'var(--color-text-secondary)' }}>
                            Donation
                        </label>
                        <div className="relative">
                            <select value={donationId} onChange={(e) => setDonationId(e.target.value)} required
                                className="w-full px-4 py-3.5 rounded-xl text-sm appearance-none outline-none"
                                style={{
                                    background: 'var(--color-surface)',
                                    border: '1px solid var(--color-border)',
                                    color: donationId ? 'var(--color-text-base)' : 'var(--color-text-hint)',
                                }}>
                                <option value="">Select a donation...</option>
                                {donations.map((d) => (
                                    <option key={d.id} value={d.id}>
                                        {d.title} — ₦{(d.amountPerFlat / 100).toLocaleString()}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"
                                style={{ color: 'var(--color-text-hint)' }} />
                        </div>
                    </div>
                )}

                {/* Amount */}
                <div>
                    <label className="block text-xs font-semibold mb-2"
                        style={{ color: 'var(--color-text-secondary)' }}>
                        Amount (₦)
                    </label>
                    <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)}
                        required min="1" placeholder="0"
                        className="w-full px-4 py-3.5 rounded-xl text-sm outline-none"
                        style={{
                            background: 'var(--color-surface)',
                            border: '1px solid var(--color-border)',
                            color: 'var(--color-text-base)',
                        }} />
                    {type === 'maintenance' && amount && parseFloat(amount) > monthlyFee && (
                        <p className="text-xs mt-2 px-1" style={{ color: 'var(--color-info-strong)' }}>
                            ₦{(parseFloat(amount) - monthlyFee).toLocaleString()} will be added as credit
                        </p>
                    )}
                </div>

                {/* Note */}
                <div>
                    <label className="block text-xs font-semibold mb-2"
                        style={{ color: 'var(--color-text-secondary)' }}>
                        Note{' '}
                        <span style={{ color: 'var(--color-text-hint)', fontWeight: 400 }}>(optional)</span>
                    </label>
                    <input type="text" value={description} onChange={(e) => setDescription(e.target.value)}
                        placeholder="e.g. January payment"
                        className="w-full px-4 py-3.5 rounded-xl text-sm outline-none"
                        style={{
                            background: 'var(--color-surface)',
                            border: '1px solid var(--color-border)',
                            color: 'var(--color-text-base)',
                        }} />
                </div>

                {error && (
                    <div className="px-4 py-3 rounded-xl text-sm"
                        style={{ background: 'var(--color-outflow-bg)', color: 'var(--color-outflow-text)' }}>
                        {error}
                    </div>
                )}

                <button type="button" onClick={handleSubmit} disabled={loading || !flatId || !amount}
                    className="w-full flex items-center justify-center gap-2 py-4 rounded-xl text-sm font-semibold transition-opacity disabled:opacity-50"
                    style={{ background: 'var(--color-brand-bg)', color: 'var(--color-brand-text)' }}>
                    <CreditCard size={16} />
                    {loading ? 'Recording...' : 'Record Payment'}
                </button>
            </div>

            <BottomNav role="admin" active="/admin/payments" />
        </main>
    );
}