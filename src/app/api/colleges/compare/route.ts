import { NextRequest } from "next/server";
import { withErrorHandler, successResponse, errorResponse } from "@/lib/api-helpers";
import { compareColleges } from "@/services/college.service";

/**
 * GET /api/colleges/compare?ids=id1,id2,id3
 *
 * Returns side-by-side comparison data for 2-4 colleges.
 */
export const GET = withErrorHandler(async (req: NextRequest) => {
  const idsParam = req.nextUrl.searchParams.get("ids");

  if (!idsParam) {
    return errorResponse("Query parameter 'ids' is required", 400);
  }

  const ids = idsParam.split(",").map((id) => id.trim()).filter(Boolean);

  if (ids.length < 2) {
    return errorResponse("At least 2 college IDs are required for comparison", 400);
  }

  if (ids.length > 4) {
    return errorResponse("Maximum 4 colleges can be compared at once", 400);
  }

  const data = await compareColleges(ids);

  if (data.length === 0) {
    return errorResponse("No colleges found for the given IDs", 404);
  }

  return successResponse(data);
});
