import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        const { email, password } = await request.json();

        const envEmail = process.env.ADMIN_EMAIL;
        const envPass = process.env.ADMIN_PASSWORD;

        if (!envEmail || !envPass) {
            console.error('Missing ADMIN_EMAIL or ADMIN_PASSWORD in .env');
            return NextResponse.json(
                { error: 'Server misconfiguration. Admin not set.' },
                { status: 500 }
            );
        }

        if (email === envEmail && password === envPass) {
            // Create response
            const response = NextResponse.json({ success: true });

            // Set HTTP-only cookie
            // In production, add 'Secure; SameSite=Strict'
            const isProd = process.env.NODE_ENV === 'production';

            response.cookies.set('auth_token', 'valid_session_token', {
                httpOnly: true,
                secure: isProd,
                sameSite: 'strict',
                maxAge: 60 * 60 * 24 * 7, // 1 week
                path: '/',
            });

            return response;
        }

        return NextResponse.json(
            { error: 'Invalid email or password' },
            { status: 401 }
        );
    } catch (error) {
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
