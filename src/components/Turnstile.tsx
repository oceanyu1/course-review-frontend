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
    import.meta.env.VITE_TURNSTILE_SITE_KEY || (import.meta.env.DEV ? TEST_SITE_KEY : undefined);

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
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        let widgetId: string | undefined;
        let turnstile: TurnstileApi | undefined;
        let cancelled = false;

        const start = async () => {
            try {
                if (!siteKey) throw new Error("VITE_TURNSTILE_SITE_KEY is not set");
                turnstile = await loadTurnstile();
                if (cancelled || !container.current) return;
                widgetId = turnstile.render(container.current, {
                    sitekey: siteKey,
                    size: "flexible",
                    theme: document.documentElement.classList.contains("dark") ? "dark" : "light",
                    // The token is sent with the request, so no hidden form field is needed
                    "response-field": false,
                    callback: (token: string) => {
                        setFailed(false);
                        onToken(token);
                    },
                    "expired-callback": () => onToken(null),
                    "error-callback": (code: string) => {
                        console.error("Turnstile error:", code);
                        onToken(null);
                        setFailed(true);
                        return true;
                    },
                });
            } catch (err) {
                console.error(err);
                if (!cancelled) setFailed(true);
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
            <div ref={container} />
            {failed && (
                <p role="alert" className="text-sm text-destructive">
                    The robot check couldn't load. Turn off any ad blocker for this page, then refresh.
                </p>
            )}
        </div>
    );
}

export default Turnstile;
