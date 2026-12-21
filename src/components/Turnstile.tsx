import { useEffect, useRef, useState } from "react";

interface TurnstileApi {
    render: (container: HTMLElement, options: Record<string, unknown>) => string;
    remove: (widgetId: string) => void;
}

declare global {
    interface Window {
        turnstile?: TurnstileApi;
    }
}

const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
// Cloudflare's public test key, which accepts everyone. Only used by `npm run dev`.
const TEST_SITE_KEY = "1x00000000000000000000AA";
const siteKey: string | undefined =
    import.meta.env.TURNSTILE_SITE_KEY || (import.meta.env.DEV ? TEST_SITE_KEY : undefined);

const MIN_FLEXIBLE_WIDTH = 300; // Cloudflare's wide box doesn't fit in less

let scriptPromise: Promise<TurnstileApi> | null = null;

const loadTurnstile = () => {
    scriptPromise ??= new Promise<TurnstileApi>((resolve, reject) => {
        const script = document.createElement("script");
        const fail = () => {
            script.remove();
            scriptPromise = null; // Lets the next form try again
            reject(new Error("Turnstile failed to load"));
        };
        script.src = SCRIPT_URL;
        script.onload = () => window.turnstile ? resolve(window.turnstile) : fail();
        script.onerror = fail;
        document.head.appendChild(script);
    });
    return scriptPromise;
};

interface TurnstileProps {
    /** Called with a token once the visitor passes, and with null if it expires. */
    onToken: (token: string | null) => void;
}

/** Cloudflare's "not a robot" box. Each token works once, so change its `key` to get a new one. */
function Turnstile({ onToken }: TurnstileProps) {
    const container = useRef<HTMLDivElement>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let widgetId: string | undefined;
        let turnstile: TurnstileApi | undefined;
        let cancelled = false;

        const start = async () => {
            try {
                if (!siteKey) throw new Error("TURNSTILE_SITE_KEY is not set");
                turnstile = await loadTurnstile();
                if (cancelled || !container.current) return;
                // A fraction of a pixel (common on zoomed screens) would cut off the box's right border
                const width = Math.floor(container.current.getBoundingClientRect().width);
                const fits = width >= MIN_FLEXIBLE_WIDTH;
                if (fits) container.current.style.width = `${width}px`;
                widgetId = turnstile.render(container.current, {
                    sitekey: siteKey,
                    size: fits ? "flexible" : "compact",
                    theme: document.documentElement.classList.contains("dark") ? "dark" : "light",
                    // The token is sent with the request, so no hidden form field is needed
                    "response-field": false,
                    callback: (token: string) => {
                        setError(null);
                        onToken(token);
                    },
                    "expired-callback": () => onToken(null),
                    "error-callback": (code: string) => {
                        console.error("Turnstile error:", code);
                        onToken(null);
                        setError(`Cloudflare couldn't confirm you're human. Refresh the page to try again. If it keeps happening, try another browser or network. (Error ${code})`);
                        return true;
                    },
                });
            } catch (err) {
                console.error(err);
                if (!cancelled) setError("The robot check couldn't load. Turn off any ad blocker for this page, then refresh.");
            }
        };
        start();

        return () => {
            cancelled = true;
            if (widgetId) turnstile?.remove(widgetId);
        };
    }, [onToken]);

    return (
        <div>
            <div ref={container} className="max-w-full" />
            {error && (
                <p role="alert" className="text-sm text-destructive">
                    {error}
                </p>
            )}
        </div>
    );
}

export default Turnstile;
