import { NextRequest } from "next/server";
import {
  withErrorHandler,
  validateBody,
  successResponse,
  paginatedResponse,
  requireAuth,
  errorResponse,
} from "@/lib/api-helpers";
import { createQuestionSchema } from "@/lib/validations";
import { getQuestionsByCollege, createQuestion } from "@/services/question.service";

/**
 * GET /api/questions?collegeId=xxx&page=1&limit=10
 *
 * Returns paginated questions for a college.
 */
export const GET = withErrorHandler(async (req: NextRequest) => {
  const collegeId = req.nextUrl.searchParams.get("collegeId");
  const page = parseInt(req.nextUrl.searchParams.get("page") ?? "1", 10);
  const limit = parseInt(req.nextUrl.searchParams.get("limit") ?? "10", 10);

  if (!collegeId) {
    return errorResponse("collegeId query parameter is required", 400);
  }

  const { data, total } = await getQuestionsByCollege(collegeId, page, limit);

  return paginatedResponse(data, total, page, limit);
});

/**
 * POST /api/questions
 *
 * Create a question. Requires authentication.
 *
 * Request Body:
 *   collegeId - College CUID
 *   title     - Question title (10-300 chars)
 *   body      - Question body (20-5000 chars)
 */
export const POST = withErrorHandler(async (req: NextRequest) => {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const validation = await validateBody(req, createQuestionSchema);
  if (validation.error) return validation.error;

  const question = await createQuestion(auth.session!.user.id, validation.data);

  return successResponse(question, 201);
});
