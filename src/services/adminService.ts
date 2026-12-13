import api from "./api";
import type { PagedResponse } from "./courseService";
import type { AdminReview, RemovedReview } from "@/types/admin";

export const adminService = {
    searchReviews: (query: string, page: number) => {
        return api.get<PagedResponse<AdminReview>>('/admin/reviews', { params: { query, page } });
    },

    getRemovedReviews: (page: number) => {
        return api.get<PagedResponse<RemovedReview>>('/admin/removed-reviews', { params: { page } });
    },

    removeReview: (reviewId: string, reason: string) => {
        return api.post<void>(`/admin/reviews/${reviewId}/remove`, { reason });
    },
};
