'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Phone, ArrowRight, Building2 } from 'lucide-react';

export default function LoginPage() {
    const router = useRouter();
    const [phone, setPhone] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleLogin(e: React.FormEvent) {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phone: phone.trim() }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || 'Phone number not recognised.');
                return;
            }

            if (data.role === 'admin') router.push('/admin');
            else router.push('/dashboard');
        } catch {
            setError('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <main
            className="min-h-screen flex flex-col items-center justify-center px-5"
            style={{ background: 'var(--color-brand-bg)' }}
        >
            {/* Logo */}
            <div className="mb-8 text-center">
                <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5"
                    style={{ background: 'var(--color-brand-bg-light)' }}
                >
                    <Building2 size={28} style={{ color: 'var(--color-brand-muted)' }} />
                </div>
                <h1 className="text-2xl font-bold" style={{ color: 'var(--color-brand-text)' }}>
                    Estate Finance
                </h1>
                <p className="text-sm mt-2" style={{ color: 'var(--color-brand-subtle)' }}>
                    Transparent. Simple. Trusted.
                </p>
            </div>

            {/* Card */}
            <div
                className="w-full max-w-sm rounded-2xl p-6 space-y-5"
                style={{ background: 'var(--color-surface)' }}
            >
                <div>
                    <h2 className="text-base font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                        Sign in
                    </h2>
                    <p className="text-sm mt-1" style={{ color: 'var(--color-text-muted)' }}>
                        Enter your phone number to continue
                    </p>
                </div>

                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <label
                            className="block text-xs font-semibold mb-2"
                            style={{ color: 'var(--color-text-secondary)' }}
                        >
                            Phone number
                        </label>
                        <div className="relative">
                            <Phone
                                size={16}
                                className="absolute left-4 top-1/2 -translate-y-1/2"
                                style={{ color: 'var(--color-text-hint)' }}
                            />
                            <input
                                type="tel"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="e.g. 08012345678"
                                required
                                className="w-full pl-10 pr-4 py-3.5 rounded-xl text-sm outline-none transition-all"
                                style={{
                                    background: 'var(--color-page-bg)',
                                    border: '1.5px solid var(--color-border)',
                                    color: 'var(--color-text-primary)',
                                }}
                                onFocus={(e) => {
                                    e.target.style.borderColor = 'var(--color-brand-bg-light)';
                                }}
                                onBlur={(e) => {
                                    e.target.style.borderColor = 'var(--color-border)';
                                }}
                            />
                        </div>
                    </div>

                    {error && (
                        <div
                            className="text-sm px-4 py-3 rounded-xl"
                            style={{
                                background: 'var(--color-outflow-bg)',
                                color: 'var(--color-outflow-text)',
                            }}
                        >
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading || !phone}
                        className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-semibold transition-opacity disabled:opacity-50"
                        style={{
                            background: 'var(--color-brand-bg)',
                            color: 'var(--color-brand-text)',
                        }}
                    >
                        {loading ? 'Signing in...' : (
                            <>Continue <ArrowRight size={16} /></>
                        )}
                    </button>
                </form>

                <p className="text-center text-xs" style={{ color: 'var(--color-text-hint)' }}>
                    No password needed
                </p>
            </div>
        </main>
    );
}