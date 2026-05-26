import { NextRequest } from "next/server";
import { withErrorHandler, successResponse, errorResponse } from "@/lib/api-helpers";
import { getCollegeBySlug } from "@/services/college.service";

/**
 * GET /api/colleges/[slug]
 *
 * Returns full college details including courses and placement history.
 */
export const GET = withErrorHandler(
  async (
    _req: NextRequest,
    context?: { params: Promise<Record<string, string>> }
  ) => {
    const params = await context!.params;
    const slug = params.slug;

    if (!slug) {
      return errorResponse("College slug is required", 400);
    }

    const college = await getCollegeBySlug(slug);

    if (!college) {
      return errorResponse("College not found", 404);
    }

    return successResponse(college);
  }
);
