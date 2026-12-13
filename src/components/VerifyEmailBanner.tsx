import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { authService } from "@/services/authService";
import { getErrorMessage } from "../utils/apiError";

function VerifyEmailBanner() {
    const { user } = useAuth();
    const [sending, setSending] = useState(false);
    const [message, setMessage] = useState<string | null>(null);

    // Not shown while the status is still unknown
    if (user?.emailVerified !== false) return null;

    const handleSend = async () => {
        setSending(true);
        try {
            await authService.resendVerification();
            setMessage(`Link sent to ${user.email}. Check your spam folder if you don't see it.`);
        } catch (err) {
            setMessage(getErrorMessage(err, "Couldn't send the email. Please try again."));
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="bg-muted border-y">
            <div className="container mx-auto px-8 py-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm">
                <span role="status">{message ?? "Verify your email to post reviews."}</span>
                <Button variant="outline" size="sm" disabled={sending} onClick={handleSend}>
                    {sending ? "Sending..." : message ? "Send again" : "Email me a link"}
                </Button>
            </div>
        </div>
    );
}

export default VerifyEmailBanner;
