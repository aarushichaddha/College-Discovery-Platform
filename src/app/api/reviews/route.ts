import { NextRequest } from "next/server";
import {
  withErrorHandler,
  validateBody,
  successResponse,
  paginatedResponse,
  requireAuth,
  errorResponse,
} from "@/lib/api-helpers";
import { createReviewSchema } from "@/lib/validations";
import { getReviewsByCollege, createReview } from "@/services/review.service";

/**
 * GET /api/reviews?collegeId=xxx&page=1&limit=10
 *
 * Returns paginated reviews for a college.
 */
export const GET = withErrorHandler(async (req: NextRequest) => {
  const collegeId = req.nextUrl.searchParams.get("collegeId");
  const page = parseInt(req.nextUrl.searchParams.get("page") ?? "1", 10);
  const limit = parseInt(req.nextUrl.searchParams.get("limit") ?? "10", 10);

  if (!collegeId) {
    return errorResponse("collegeId query parameter is required", 400);
  }

  const { data, total } = await getReviewsByCollege(collegeId, page, limit);

  return paginatedResponse(data, total, page, limit);
});

/**
 * POST /api/reviews
 *
 * Create a review. Requires authentication.
 * One review per user per college (enforced by unique constraint).
 *
 * Request Body:
 *   collegeId - College CUID
 *   rating    - 1.0 to 5.0
 *   title     - Review title (5-200 chars)
 *   content   - Review body (20-5000 chars)
 */
export const POST = withErrorHandler(async (req: NextRequest) => {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const validation = await validateBody(req, createReviewSchema);
  if (validation.error) return validation.error;

  const review = await createReview(auth.session!.user.id, validation.data);

  return successResponse(review, 201);
});
