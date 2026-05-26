import { NextRequest } from "next/server";
import {
  withErrorHandler,
  validateBody,
  successResponse,
  errorResponse,
  requireAuth,
} from "@/lib/api-helpers";
import { saveCollegeSchema } from "@/lib/validations";
import {
  getSavedColleges,
  saveCollege,
  unsaveCollege,
} from "@/services/user.service";

/**
 * GET /api/user/saved
 *
 * Returns the authenticated user's saved colleges.
 */
export const GET = withErrorHandler(async () => {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const saved = await getSavedColleges(auth.session!.user.id);

  return successResponse(saved);
});

/**
 * POST /api/user/saved
 *
 * Save a college to bookmarks. Requires authentication.
 *
 * Request Body:
 *   collegeId - College CUID
 */
export const POST = withErrorHandler(async (req: NextRequest) => {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const validation = await validateBody(req, saveCollegeSchema);
  if (validation.error) return validation.error;

  try {
    await saveCollege(auth.session!.user.id, validation.data.collegeId);
    return successResponse({ message: "College saved" }, 201);
  } catch (err) {
    return errorResponse(
      err instanceof Error ? err.message : "Failed to save college",
      409
    );
  }
});

/**
 * DELETE /api/user/saved
 *
 * Remove a saved college. Requires authentication.
 *
 * Request Body:
 *   collegeId - College CUID
 */
export const DELETE = withErrorHandler(async (req: NextRequest) => {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const validation = await validateBody(req, saveCollegeSchema);
  if (validation.error) return validation.error;

  try {
    await unsaveCollege(auth.session!.user.id, validation.data.collegeId);
    return successResponse({ message: "College removed from saved" });
  } catch {
    return errorResponse("Saved college not found", 404);
  }
});
