import { isAxiosError } from "axios";

/** The message the API sent back, or the fallback if it didn't send one. */
export const getErrorMessage = (err: unknown, fallback: string): string => {
    if (!isAxiosError(err)) return fallback;
    if (!err.response) return "Network error. Please check your connection.";
    const data = err.response.data;
    if (typeof data === "string" && data) return data;
    return data?.message || fallback;
};
