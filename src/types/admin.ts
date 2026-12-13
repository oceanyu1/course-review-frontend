interface ReviewDetails {
    id: string;
    courseId: string;
    courseCode: string;
    courseName: string;
    content: string | null;
    rating: number;
    difficulty: number;
    workload: number;
    anonymous: boolean;
    datePosted: string;
    authorName: string;
    authorEmail: string;
}

export type AdminReview = ReviewDetails;

export interface RemovedReview extends ReviewDetails {
    reason: string;
    removedBy: string;
    removedAt: string;
}
