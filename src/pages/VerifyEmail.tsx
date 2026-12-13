import { useState } from "react";
import { Link } from "react-router-dom";
import AuthCard from "@/components/AuthCard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { authService } from "@/services/authService";
import { getErrorMessage } from "../utils/apiError";
import { useLinkToken } from "../utils/useLinkToken";

// Asks for a click instead of verifying on load, because some mail scanners open links
// before the user does and would use up the token.
function VerifyEmail() {
    const token = useLinkToken();
    const { refreshUser } = useAuth();
    const [submitting, setSubmitting] = useState(false);
    const [verified, setVerified] = useState(false);
    const [error, setError] = useState<string | null>(
        token ? null : "This link is incomplete. Please copy the whole link from the email."
    );

    const handleVerify = async () => {
        if (!token) return;
        setSubmitting(true);
        setError(null);
        try {
            await authService.verifyEmail(token);
            setVerified(true);
            await refreshUser();
        } catch (err) {
            setError(getErrorMessage(err, "Couldn't verify your email. Please try again."));
        } finally {
            setSubmitting(false);
        }
    };

    if (verified) {
        return (
            <AuthCard title="Email verified" description="You can now post reviews.">
                <Button className="w-full" asChild>
                    <Link to="/">Browse courses</Link>
                </Button>
            </AuthCard>
        );
    }

    return (
        <AuthCard title="Verify your email" description="Confirm that this is your email address.">
            {error && (
                <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}
            <Button className="w-full" disabled={!token || submitting} onClick={handleVerify}>
                {submitting ? "Verifying..." : "Verify email"}
            </Button>
        </AuthCard>
    );
}

export default VerifyEmail;
