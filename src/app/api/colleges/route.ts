import { NextRequest } from "next/server";
import {
  withErrorHandler,
  getSearchParams,
  validateQueryParams,
  paginatedResponse,
  successResponse,
} from "@/lib/api-helpers";
import { collegeFilterSchema } from "@/lib/validations";
import { searchColleges, getFilterOptions } from "@/services/college.service";

/**
 * GET /api/colleges
 *
 * Search and list colleges with filtering, sorting, and pagination.
 *
 * Query Params:
 *   q           - Search term (college name, city, state)
 *   city        - Filter by city
 *   state       - Filter by state
 *   type        - Filter by college type (IIT, NIT, PRIVATE, etc.)
 *   examAccepted- Filter by entrance exam
 *   feeMin      - Minimum annual fee
 *   feeMax      - Maximum annual fee
 *   ratingMin   - Minimum average rating (0-5)
 *   sortBy      - Sort field (name, rating, fees, established)
 *   sortOrder   - Sort direction (asc, desc)
 *   page        - Page number (default: 1)
 *   limit       - Results per page (default: 12, max: 50)
 */
export const GET = withErrorHandler(async (req: NextRequest) => {
  const params = getSearchParams(req);

  const validation = validateQueryParams(params, collegeFilterSchema);
  if (validation.error) return validation.error;

  const { data, total, page, limit } = await searchColleges(validation.data);

  return paginatedResponse(data, total, page, limit);
});

/**
 * GET /api/colleges/filters
 *
 * Returns available filter options (cities, states, types, exams)
 * for populating filter dropdowns on the frontend.
 */
export async function OPTIONS() {
  // Preflight for CORS if needed
  return new Response(null, { status: 204 });
}
