import { NextRequest } from "next/server";
import {
  withErrorHandler,
  validateBody,
  successResponse,
  errorResponse,
  requireAuth,
} from "@/lib/api-helpers";
import { saveComparisonSchema } from "@/lib/validations";
import {
  getSavedComparisons,
  saveComparison,
  deleteSavedComparison,
} from "@/services/user.service";

/**
 * GET /api/user/comparisons
 *
 * Returns the authenticated user's saved comparisons.
 */
export const GET = withErrorHandler(async () => {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const comparisons = await getSavedComparisons(auth.session!.user.id);

  return successResponse(comparisons);
});

/**
 * POST /api/user/comparisons
 *
 * Save a comparison. Requires authentication.
 *
 * Request Body:
 *   collegeIds - Array of 2-4 college CUIDs
 *   label      - Optional label for the comparison
 */
export const POST = withErrorHandler(async (req: NextRequest) => {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const validation = await validateBody(req, saveComparisonSchema);
  if (validation.error) return validation.error;

  const comparison = await saveComparison(
    auth.session!.user.id,
    validation.data.collegeIds,
    validation.data.label
  );

  return successResponse(comparison, 201);
});

/**
 * DELETE /api/user/comparisons?id=xxx
 *
 * Delete a saved comparison.
 */
export const DELETE = withErrorHandler(async (req: NextRequest) => {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return errorResponse("Comparison ID is required", 400);

  try {
    await deleteSavedComparison(auth.session!.user.id, id);
    return successResponse({ message: "Comparison deleted" });
  } catch {
    return errorResponse("Comparison not found", 404);
  }
});
