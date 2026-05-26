import { NextRequest } from "next/server";
import {
  withErrorHandler,
  validateBody,
  successResponse,
  requireAuth,
} from "@/lib/api-helpers";
import { createVoteSchema } from "@/lib/validations";
import { upsertVote } from "@/services/vote.service";

/**
 * POST /api/votes
 *
 * Upvote or downvote an answer. Requires authentication.
 * Toggle behavior: voting same value again removes the vote.
 *
 * Request Body:
 *   answerId - Answer CUID
 *   value    - 1 (upvote) or -1 (downvote)
 */
export const POST = withErrorHandler(async (req: NextRequest) => {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const validation = await validateBody(req, createVoteSchema);
  if (validation.error) return validation.error;

  const result = await upsertVote(auth.session!.user.id, validation.data);

  return successResponse(result);
});
