import { withErrorHandler, successResponse } from "@/lib/api-helpers";
import { getFilterOptions } from "@/services/college.service";

/**
 * GET /api/colleges/filters
 *
 * Returns distinct values for filter dropdowns:
 *   - cities, states, college types, entrance exams accepted
 */
export const GET = withErrorHandler(async () => {
  const data = await getFilterOptions();
  return successResponse(data);
});
