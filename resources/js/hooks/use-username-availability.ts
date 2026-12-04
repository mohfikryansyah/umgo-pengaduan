import { useEffect, useState } from 'react';

export type UsernameStatus = 'idle' | 'invalid' | 'checking' | 'available' | 'taken' | 'error';

const USERNAME_PATTERN = /^[a-z0-9_.]+$/;
const USERNAME_MIN_LENGTH = 3;

interface Options {
    /** ID user yang diabaikan (untuk halaman edit). */
    ignoreUserId?: number;
    debounceMs?: number;
}

export function useUsernameAvailability(username: string, { ignoreUserId, debounceMs = 500 }: Options = {}): UsernameStatus {
    const [status, setStatus] = useState<UsernameStatus>('idle');

    useEffect(() => {
        const value = username.trim().toLowerCase();

        if (value === '') {
            setStatus('idle');
            return;
        }

        if (value.length < USERNAME_MIN_LENGTH || !USERNAME_PATTERN.test(value)) {
            setStatus('invalid');
            return;
        }

        setStatus('checking');

        const controller = new AbortController();

        const timeout = setTimeout(async () => {
            try {
                const params = new URLSearchParams({ username: value });
                if (ignoreUserId) params.set('ignore', String(ignoreUserId));

                const response = await fetch(`${route('users.check-username')}?${params}`, {
                    signal: controller.signal,
                    headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
                });

                if (!response.ok) throw new Error(`Request failed: ${response.status}`);

                const { available }: { available: boolean } = await response.json();
                setStatus(available ? 'available' : 'taken');
            } catch (error) {
                if (!controller.signal.aborted) {
                    console.error(error);
                    setStatus('error');
                }
            }
        }, debounceMs);

        return () => {
            clearTimeout(timeout);
            controller.abort();
        };
    }, [username, ignoreUserId, debounceMs]);

    return status;
}
