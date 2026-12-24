import type { ErrorResponse } from '@/types';

export const jsonHeaders = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
};

/**
 * Turn a failed API response into messages to show the user.
 * A 422 gives one message per invalid field; a 409 gives its single message.
 */
export async function readErrorMessages(response: Response): Promise<string[]> {
    try {
        const body: ErrorResponse = await response.json();

        if (body.errors) {
            return Object.values(body.errors).flat();
        }

        return [body.message];
    } catch {
        return ['Something went wrong. Please try again.'];
    }
}
