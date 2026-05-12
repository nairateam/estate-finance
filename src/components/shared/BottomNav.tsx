import Link from 'next/link';
import { Home, CreditCard, Receipt, Building2, List, User } from 'lucide-react';

interface NavItem {
    href: string;
    label: string;
    icon: React.ReactNode;
}

interface BottomNavProps {
    role: 'admin' | 'tenant';
    active: string;
}

const adminNav: NavItem[] = [
    { href: '/admin', label: 'Home', icon: <Home size={20} /> },
    { href: '/admin/payments', label: 'Payments', icon: <CreditCard size={20} /> },
    { href: '/admin/expenses', label: 'Expenses', icon: <Receipt size={20} /> },
    { href: '/admin/flats', label: 'Flats', icon: <Building2 size={20} /> },
];

const tenantNav: NavItem[] = [
    { href: '/dashboard', label: 'Home', icon: <Home size={20} /> },
    { href: '/dashboard/payments', label: 'Payments', icon: <CreditCard size={20} /> },
    { href: '/dashboard/ledger', label: 'Ledger', icon: <List size={20} /> },
    { href: '/dashboard/profile', label: 'Profile', icon: <User size={20} /> },
];

export default function BottomNav({ role, active }: BottomNavProps) {
    const items = role === 'admin' ? adminNav : tenantNav;

    return (
        <nav className="fixed bottom-0 left-0 right-0 bg-surface border-t border-border z-50"
            style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
            <div className="flex justify-around items-center h-16 max-w-lg mx-auto px-2">
                {items.map((item) => {
                    const isActive = active === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className="flex flex-col items-center gap-1 flex-1 py-2 transition-colors"
                            style={{ color: isActive ? 'var(--color-brand-bg-light)' : 'var(--color-text-hint)' }}
                        >
                            {item.icon}
                            <span className="text-[10px] font-medium">{item.label}</span>
                            {isActive && (
                                <span className="absolute bottom-1 w-1 h-1 rounded-full"
                                    style={{ background: 'var(--color-brand-bg-light)' }} />
                            )}
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}