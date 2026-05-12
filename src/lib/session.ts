import { getIronSession, SessionOptions } from 'iron-session';
import { cookies } from 'next/headers';

export interface SessionData {
    flatId?: string;
    phone?: string;
    role?: 'admin' | 'tenant';
}

const sessionOptions: SessionOptions = {
    password: process.env.SESSION_SECRET!,
    cookieName: 'estate-session',
    cookieOptions: {
        secure: process.env.NODE_ENV === 'production',
    },
};

export async function getSession() {
    return getIronSession<SessionData>(await cookies(), sessionOptions);
}