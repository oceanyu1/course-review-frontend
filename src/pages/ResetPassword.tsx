import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import AuthCard from "@/components/AuthCard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { authService } from "@/services/authService";
import { getErrorMessage } from "../utils/apiError";
import { useLinkToken } from "../utils/useLinkToken";

function ResetPassword() {
    const token = useLinkToken();
    const { logout } = useAuth();
    const [password, setPassword] = useState("");
    const [confirmation, setConfirmation] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [done, setDone] = useState(false);
    const [error, setError] = useState<string | null>(
        token ? null : "This link is incomplete. Please copy the whole link from the email."
    );

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        if (!token) return;
        if (password !== confirmation) {
            setError("The passwords don't match.");
            return;
        }
        setSubmitting(true);
        setError(null);
        try {
            await authService.resetPassword(token, password);
            logout(); // The reset ends every existing session, including one in this browser
            setDone(true);
        } catch (err) {
            setError(getErrorMessage(err, "Couldn't change your password. Please try again."));
        } finally {
            setSubmitting(false);
        }
    };

    if (done) {
        return (
            <AuthCard title="Password changed" description="You've been logged out everywhere. Log in with your new password.">
                <Button className="w-full" asChild>
                    <Link to="/login">Log in</Link>
                </Button>
            </AuthCard>
        );
    }

    return (
        <AuthCard title="Choose a new password" description="Use at least 6 characters. Longer is safer.">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="password">New password</Label>
                    <Input
                        id="password"
                        type="password"
                        autoComplete="new-password"
                        required
                        minLength={6}
                        maxLength={72}
                        value={password}
                        onChange={event => setPassword(event.target.value)}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="confirmation">Repeat new password</Label>
                    <Input
                        id="confirmation"
                        type="password"
                        autoComplete="new-password"
                        required
                        value={confirmation}
                        onChange={event => setConfirmation(event.target.value)}
                    />
                </div>
                {error && (
                    <Alert variant="destructive">
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}
                <Button type="submit" className="w-full" disabled={!token || submitting}>
                    {submitting ? "Saving..." : "Change password"}
                </Button>
                <p className="text-center text-sm">
                    <Link to="/forgot-password" className="text-primary hover:underline font-medium">Get a new link</Link>
                </p>
            </form>
        </AuthCard>
    );
}

export default ResetPassword;
