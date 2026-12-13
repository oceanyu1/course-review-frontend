import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import { adminService } from "@/services/adminService";
import type { PagedResponse } from "@/services/courseService";
import type { AdminReview, RemovedReview } from "@/types/admin";
import { formatDate } from "../utils/dateUtils";

const MAX_REASON_LENGTH = 500;

type View = "reviews" | "removed";

function Admin() {
    const { user, isLoading } = useAuth();

    if (isLoading) return null;

    // The server enforces this too. Hiding the page just avoids showing a broken screen.
    if (user?.role !== "ADMIN") {
        return (
            <div className="text-center py-20 text-muted-foreground">
                You need an admin account to view this page. If you were just made an admin, log out and back in.
            </div>
        );
    }

    return <AdminDashboard />;
}

function AdminDashboard() {
    const [view, setView] = useState<View>("reviews");
    const [searchInput, setSearchInput] = useState("");
    const [query, setQuery] = useState("");
    const [page, setPage] = useState(0);
    const [refreshKey, setRefreshKey] = useState(0);

    const [result, setResult] = useState<PagedResponse<AdminReview | RemovedReview> | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [reviewToRemove, setReviewToRemove] = useState<AdminReview | null>(null);

    useEffect(() => {
        const handler = setTimeout(() => {
            setQuery(searchInput.trim());
            setPage(0);
        }, 400);
        return () => clearTimeout(handler);
    }, [searchInput]);

    useEffect(() => {
        let stale = false; // Ignore responses that arrive after the view, search or page changed

        const load = async () => {
            setError(null);
            setResult(null);
            try {
                const response = view === "reviews"
                    ? await adminService.searchReviews(query, page)
                    : await adminService.getRemovedReviews(page);
                if (!stale) setResult(response.data);
            } catch (err) {
                console.error("Failed to load admin data:", err);
                if (!stale) setError("Couldn't load reviews. Your session may have expired, so try logging out and back in.");
            }
        };

        load();
        return () => { stale = true; };
    }, [view, query, page, refreshKey]);

    const changeView = (newView: View) => {
        setView(newView);
        setPage(0);
    };

    const handleRemoved = () => {
        setReviewToRemove(null);
        // Removing the last review on a page would otherwise leave an empty page
        if (result?.content.length === 1 && page > 0) {
            setPage(page - 1);
        } else {
            setRefreshKey(key => key + 1);
        }
    };

    return (
        <div className="container mx-auto p-4 md:p-8 max-w-4xl">
            <h1 className="text-3xl font-bold mb-6">Admin</h1>

            <div className="flex flex-col sm:flex-row gap-4 sm:items-center mb-6">
                <div className="flex gap-2">
                    <Button
                        variant={view === "reviews" ? "default" : "outline"}
                        aria-pressed={view === "reviews"}
                        onClick={() => changeView("reviews")}
                    >
                        Reviews
                    </Button>
                    <Button
                        variant={view === "removed" ? "default" : "outline"}
                        aria-pressed={view === "removed"}
                        onClick={() => changeView("removed")}
                    >
                        Removed
                    </Button>
                </div>
                {view === "reviews" && (
                    <Input
                        aria-label="Search reviews"
                        placeholder="Search by review text, author, email, or course"
                        value={searchInput}
                        onChange={event => setSearchInput(event.target.value)}
                    />
                )}
            </div>

            {error ? (
                <div className="text-destructive p-4 border border-destructive/50 rounded-lg">{error}</div>
            ) : !result ? (
                <div className="text-center py-10 text-muted-foreground">Loading...</div>
            ) : (
                <>
                    <p className="text-sm text-muted-foreground mb-4">
                        {result.totalElements} {view === "removed" && "removed "}
                        review{result.totalElements !== 1 && "s"}
                    </p>
                    <div className="space-y-4">
                        {result.content.map(review => (
                            <AdminReviewCard key={review.id} review={review} onRemove={setReviewToRemove} />
                        ))}
                    </div>
                    {result.totalPages > 1 && (
                        <div className="flex items-center justify-center gap-4 mt-6">
                            <Button variant="outline" disabled={result.first} onClick={() => setPage(page - 1)}>
                                Previous
                            </Button>
                            <span className="text-sm text-muted-foreground">
                                Page {page + 1} of {result.totalPages}
                            </span>
                            <Button variant="outline" disabled={result.last} onClick={() => setPage(page + 1)}>
                                Next
                            </Button>
                        </div>
                    )}
                </>
            )}

            {reviewToRemove && (
                <RemoveReviewDialog
                    review={reviewToRemove}
                    onClose={() => setReviewToRemove(null)}
                    onRemoved={handleRemoved}
                />
            )}
        </div>
    );
}

interface AdminReviewCardProps {
    review: AdminReview | RemovedReview;
    onRemove: (review: AdminReview) => void;
}

function AdminReviewCard({ review, onRemove }: AdminReviewCardProps) {
    const isRemoved = "removedAt" in review;

    return (
        <Card>
            <CardHeader>
                <div className="flex justify-between items-start gap-4">
                    <div className="space-y-1.5 min-w-0">
                        <CardTitle className="text-lg">
                            <Link to={`/course/${review.courseId}`} className="hover:text-primary transition-colors">
                                {review.courseCode}: {review.courseName}
                            </Link>
                        </CardTitle>
                        <CardDescription className="break-words">
                            {review.authorName} ({review.authorEmail})
                            {review.anonymous && ", posted anonymously"}
                        </CardDescription>
                    </div>
                    {!isRemoved && (
                        <Button variant="destructive" size="sm" onClick={() => onRemove(review)}>
                            Remove
                        </Button>
                    )}
                </div>
            </CardHeader>
            <CardContent>
                <p className="mb-3 whitespace-pre-wrap break-words">
                    {review.content || <span className="text-muted-foreground">No written comment</span>}
                </p>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                    <span>Rating: {review.rating}/5</span>
                    <span>Difficulty: {review.difficulty}/5</span>
                    <span>Workload: {review.workload}/5</span>
                    <span>Posted {formatDate(review.datePosted)}</span>
                </div>
                {isRemoved && (
                    <div className="mt-4 pt-4 border-t text-sm">
                        <p className="break-words"><span className="font-semibold">Reason:</span> {review.reason}</p>
                        <p className="text-muted-foreground mt-1">
                            Removed {formatDate(review.removedAt)} by {review.removedBy}
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

interface RemoveReviewDialogProps {
    review: AdminReview;
    onClose: () => void;
    onRemoved: () => void;
}

function RemoveReviewDialog({ review, onClose, onRemoved }: RemoveReviewDialogProps) {
    const [reason, setReason] = useState("");
    const [removing, setRemoving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const confirmRemove = async () => {
        setRemoving(true);
        setError(null);
        try {
            await adminService.removeReview(review.id, reason.trim());
            onRemoved();
        } catch (err) {
            console.error("Failed to remove review:", err);
            setError("Couldn't remove this review. Refresh the page and try again.");
            setRemoving(false);
        }
    };

    return (
        <Dialog open onOpenChange={open => { if (!open && !removing) onClose(); }}>
            <DialogContent className="sm:max-w-[475px] p-6">
                <DialogHeader>
                    <DialogTitle className="text-xl font-bold text-foreground">Remove review</DialogTitle>
                    <DialogDescription className="mt-2">
                        This takes {review.authorName}'s review of {review.courseCode} off the site.
                        A private copy is kept under Removed.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-2">
                    <Label htmlFor="reason" className="text-foreground">Reason</Label>
                    <Textarea
                        id="reason"
                        className="text-foreground"
                        placeholder="Who complained, when, and which rule it breaks"
                        maxLength={MAX_REASON_LENGTH}
                        value={reason}
                        onChange={event => setReason(event.target.value)}
                    />
                    {error && <p className="text-sm text-destructive">{error}</p>}
                </div>
                <DialogFooter className="mt-4 flex justify-end gap-2">
                    <Button variant="outline" className="text-foreground" disabled={removing} onClick={onClose}>
                        Cancel
                    </Button>
                    <Button variant="destructive" disabled={removing || !reason.trim()} onClick={confirmRemove}>
                        {removing ? "Removing..." : "Remove review"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export default Admin;
