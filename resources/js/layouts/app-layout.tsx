import { Link } from '@inertiajs/react';
import { PartyPopper, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';

import { home } from '@/routes';

// Midnight on 1 January 2027 in the viewer's own timezone.
const NEW_YEAR = new Date(2027, 0, 1, 0, 0, 0);

function timeLeft(now: number): string | null {
    const ms = NEW_YEAR.getTime() - now;

    if (ms <= 0) {
        return null;
    }

    const totalSeconds = Math.floor(ms / 1000);
    const days = Math.floor(totalSeconds / 86_400);
    const hours = Math.floor((totalSeconds % 86_400) / 3_600);
    const minutes = Math.floor((totalSeconds % 3_600) / 60);
    const seconds = totalSeconds % 60;
    const pad = (n: number) => String(n).padStart(2, '0');

    return `${days}d ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

function Countdown() {
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        const timer = window.setInterval(() => setNow(Date.now()), 1000);

        return () => window.clearInterval(timer);
    }, []);

    const left = timeLeft(now);

    if (left === null) {
        return (
            <span className="flex items-center gap-1.5 text-sm font-medium text-primary">
                <PartyPopper className="size-4" />
                Happy New Year 2027!
            </span>
        );
    }

    return (
        <span className="flex items-baseline gap-2 text-sm text-muted-foreground">
            <span className="hidden sm:inline">Midnight in</span>
            <span className="rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono font-medium text-primary tabular-nums">
                {left}
            </span>
        </span>
    );
}

export default function AppLayout({ children }: { children: ReactNode }) {
    return (
        <div className="nye-sky min-h-screen">
            <header className="sticky top-0 z-10 border-b bg-background/70 backdrop-blur-md">
                <div className="mx-auto flex h-16 max-w-3xl items-center justify-between gap-4 px-4 sm:px-6">
                    <Link
                        href={home.url()}
                        className="flex items-center gap-2.5 font-semibold tracking-tight"
                    >
                        <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_0_20px_-4px] shadow-primary/70">
                            <Sparkles className="nye-sparkle size-4" />
                        </span>
                        <span className="flex flex-col leading-tight">
                            <span className="nye-gold-text text-base">
                                New Year's Eve 2026
                            </span>
                            <span className="text-xs font-normal text-muted-foreground">
                                Event sign-up
                            </span>
                        </span>
                    </Link>

                    <Countdown />
                </div>
            </header>

            <main className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-12">
                {children}
            </main>

            <footer className="mx-auto max-w-3xl px-4 pb-10 text-center text-xs text-muted-foreground sm:px-6">
                Counting down to 2027 ✦ See you at midnight
            </footer>
        </div>
    );
}
