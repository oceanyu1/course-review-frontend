import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import AuthCard from "@/components/AuthCard";
import Turnstile from "@/components/Turnstile";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authService } from "@/services/authService";
import { getErrorMessage } from "../utils/apiError";

function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [captchaToken, setCaptchaToken] = useState<string | null>(null);
    const [captchaKey, setCaptchaKey] = useState(0);

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        if (!captchaToken) return;
        setSubmitting(true);
        setError(null);
        try {
            await authService.forgotPassword(email.trim(), captchaToken);
            setSent(true);
        } catch (err) {
            setError(getErrorMessage(err, "Something went wrong. Please try again."));
        } finally {
            setSubmitting(false);
            // The token has been used, so get a new one for the next try
            setCaptchaToken(null);
            setCaptchaKey(key => key + 1);
        }
    };

    if (sent) {
        return (
            <AuthCard
                title="Check your email"
                description={`If ${email.trim()} has an account, we've sent it a link to choose a new password. The link expires in 1 hour.`}
            >
                <p className="text-sm text-muted-foreground">
                    Don't see it? Check your spam folder and that you typed the same email you registered with.
                </p>
                <Button variant="outline" className="w-full" onClick={() => setSent(false)}>
                    Try again
                </Button>
            </AuthCard>
        );
    }

    return (
        <AuthCard title="Forgot your password?" description="Enter your email and we'll send you a link to choose a new one.">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                        id="email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@cmail.carleton.ca"
                        required
                        value={email}
                        onChange={event => setEmail(event.target.value)}
                    />
                </div>
                <Turnstile key={captchaKey} onToken={setCaptchaToken} />
                {error && (
                    <Alert variant="destructive">
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}
                <Button type="submit" className="w-full" disabled={submitting || !captchaToken}>
                    {submitting ? "Sending..." : "Send link"}
                </Button>
                <p className="text-center text-sm">
                    <Link to="/login" className="text-primary hover:underline font-medium">Back to login</Link>
                </p>
            </form>
        </AuthCard>
    );
}

export default ForgotPassword;
