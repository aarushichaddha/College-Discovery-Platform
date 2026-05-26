import { NextRequest } from "next/server";
import { withErrorHandler, validateBody, successResponse } from "@/lib/api-helpers";
import { signUpSchema } from "@/lib/validations";
import { createUser } from "@/services/user.service";

/**
 * POST /api/auth/signup
 *
 * Register a new user with email and password.
 *
 * Request Body:
 *   name     - User's display name (2-100 chars)
 *   email    - Valid email address
 *   password - Min 8 chars, 1 uppercase, 1 number
 */
export const POST = withErrorHandler(async (req: NextRequest) => {
  const validation = await validateBody(req, signUpSchema);
  if (validation.error) return validation.error;

  const user = await createUser(validation.data);

  return successResponse(
    { id: user.id, name: user.name, email: user.email },
    201
  );
});
