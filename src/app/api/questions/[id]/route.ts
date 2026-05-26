import { NextRequest } from "next/server";
import { withErrorHandler, successResponse, errorResponse } from "@/lib/api-helpers";
import { getQuestionWithAnswers } from "@/services/question.service";
import { auth } from "@/lib/auth";

/**
 * GET /api/questions/[id]
 *
 * Returns a single question with all its answers and vote info.
 */
export const GET = withErrorHandler(
  async (
    _req: NextRequest,
    context?: { params: Promise<Record<string, string>> }
  ) => {
    const params = await context!.params;
    const questionId = params.id;

    if (!questionId) {
      return errorResponse("Question ID is required", 400);
    }

    const session = await auth();
    const currentUserId = session?.user?.id;

    const result = await getQuestionWithAnswers(questionId, currentUserId);

    if (!result) {
      return errorResponse("Question not found", 404);
    }

    return successResponse(result);
  }
);
