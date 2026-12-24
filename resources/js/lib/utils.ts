import type { InertiaLinkProps } from '@inertiajs/react';
import { clsx } from 'clsx';
import type { ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

/** Show an event's UTC start time in the viewer's own timezone. */
export function formatEventDate(startsAt: string): string {
    return new Date(startsAt).toLocaleString(undefined, {
        dateStyle: 'full',
        timeStyle: 'short',
    });
}

export function toUrl(url: NonNullable<InertiaLinkProps['href']>): string {
    return typeof url === 'string' ? url : url.url;
}
