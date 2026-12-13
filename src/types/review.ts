export interface Review {
    id: string;
    content: string;
    rating: number;
    difficulty: number;
    workload: number;
    datePosted: string;
    lastEdited: string | null;
    writtenBy: {
        id: string | null; // null on anonymous reviews, unless you wrote it
        email: string | null;
        name: string;
        program: string;
        year: number;
        role: string | null;
        createdAt: string | null;
    };
    courseId: string;
    courseNumber: number
    courseTitle: string;
    anonymous: boolean;
}