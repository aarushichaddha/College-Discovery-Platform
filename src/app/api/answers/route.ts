import { NextRequest } from "next/server";
import {
  withErrorHandler,
  validateBody,
  successResponse,
  requireAuth,
} from "@/lib/api-helpers";
import { createAnswerSchema } from "@/lib/validations";
import { createAnswer } from "@/services/question.service";

/**
 * POST /api/answers
 *
 * Create an answer to a question. Requires authentication.
 *
 * Request Body:
 *   questionId - Question CUID
 *   body       - Answer body (10-5000 chars)
 */
export const POST = withErrorHandler(async (req: NextRequest) => {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const validation = await validateBody(req, createAnswerSchema);
  if (validation.error) return validation.error;

  const answer = await createAnswer(auth.session!.user.id, validation.data);

  return successResponse(answer, 201);
});
