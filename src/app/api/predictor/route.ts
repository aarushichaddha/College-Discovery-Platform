import { NextRequest } from "next/server";
import {
  withErrorHandler,
  validateBody,
  successResponse,
} from "@/lib/api-helpers";
import { predictorSchema } from "@/lib/validations";
import { predict } from "@/services/predictor.service";

/**
 * POST /api/predictor
 *
 * Predicts college admission probability based on rank.
 *
 * Request Body:
 *   exam     - Exam name (e.g., "JEE Main", "JEE Advanced")
 *   rank     - User's rank (positive integer)
 *   category - Category (General, OBC-NCL, SC, ST, EWS)
 *   gender   - Gender (Gender-Neutral, Female-Only) [optional]
 *
 * Response:
 *   highProbability   - Colleges where admission is very likely
 *   mediumProbability - Colleges where admission is borderline
 *   lowProbability    - Colleges where admission is a stretch
 */
export const POST = withErrorHandler(async (req: NextRequest) => {
  const validation = await validateBody(req, predictorSchema);
  if (validation.error) return validation.error;

  const result = await predict(validation.data);

  return successResponse(result);
});
