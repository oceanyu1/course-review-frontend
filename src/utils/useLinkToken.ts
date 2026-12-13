import { useLocation } from "react-router-dom";

/** Reads the token from an emailed link, such as /verify-email#token=abc */
export const useLinkToken = (): string | null => {
    const { hash } = useLocation();
    return new URLSearchParams(hash.slice(1)).get("token");
};
