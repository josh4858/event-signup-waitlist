import type { ErrorResponse } from '../types/events';

type ValidationErrorResponse = ErrorResponse & { errors: Record<string, string[]> };

export type ApiRequestInit = Omit<RequestInit, 'body'> & {
    /** Serialized with JSON.stringify. */
    body?: unknown;
};

/**
 * fetch() with JSON headers. The body, if given, is sent as JSON.
 * Returns the raw Response so the caller can branch on its status.
 */
export function apiFetch(url: string, init: ApiRequestInit = {}): Promise<Response> {
    const { body, headers: initHeaders, ...rest } = init;
    const headers = new Headers(initHeaders);

    headers.set('Accept', 'application/json');

    if (body !== undefined) {
        headers.set('Content-Type', 'application/json');
    }

    return fetch(url, {
        ...rest,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
    });
}

const FALLBACK_MESSAGE = 'Something went wrong. Please try again.';

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isMessageError(value: unknown): value is ErrorResponse {
    return isRecord(value) && typeof value.message === 'string';
}

function isValidationError(value: unknown): value is ValidationErrorResponse {
    return (
        isRecord(value) &&
        typeof value.message === 'string' &&
        isRecord(value.errors) &&
        Object.values(value.errors).every(
            (messages) => Array.isArray(messages) && messages.every((m) => typeof m === 'string'),
        )
    );
}

async function readJson(response: Response): Promise<unknown> {
    try {
        return (await response.json()) as unknown;
    } catch {
        return null;
    }
}

/**
 * Turns a 409 or 422 response into messages to show.
 * Returns an empty list for any other status.
 */
export async function errorMessages(response: Response): Promise<string[]> {
    if (response.status !== 409 && response.status !== 422) {
        return [];
    }

    const data = await readJson(response);

    if (response.status === 422 && isValidationError(data)) {
        const messages = Object.values(data.errors).flat();

        return messages.length > 0 ? messages : [data.message];
    }

    if (isMessageError(data)) {
        return [data.message];
    }

    return [FALLBACK_MESSAGE];
}
