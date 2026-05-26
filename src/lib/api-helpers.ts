import { NextRequest, NextResponse } from "next/server";
import { z } from "zod/v4";
import { auth } from "@/lib/auth";

// ─── Standard API Response Helpers ────────────────────────────────────────────

export function successResponse<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function errorResponse(message: string, status = 400) {
  return NextResponse.json({ success: false, error: message }, { status });
}

export function paginatedResponse<T>(
  data: T[],
  total: number,
  page: number,
  limit: number,
  status = 200
) {
  const totalPages = Math.ceil(total / limit);
  return NextResponse.json(
    {
      success: true,
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    },
    { status }
  );
}

// ─── Validation Wrapper ───────────────────────────────────────────────────────

export async function validateBody<T>(
  req: NextRequest,
  schema: z.ZodType<T>
): Promise<{ data: T; error: null } | { data: null; error: NextResponse }> {
  try {
    const body = await req.json();
    const data = schema.parse(body);
    return { data, error: null };
  } catch (err) {
    if (err instanceof z.ZodError) {
      const messages = err.issues.map(
        (e) => `${e.path.join(".")}: ${e.message}`
      );
      return {
        data: null,
        error: errorResponse(`Validation failed: ${messages.join(", ")}`, 422),
      };
    }
    return {
      data: null,
      error: errorResponse("Invalid request body", 400),
    };
  }
}

export function validateQueryParams<T>(
  params: Record<string, string | string[] | undefined>,
  schema: z.ZodType<T>
): { data: T; error: null } | { data: null; error: NextResponse } {
  try {
    const data = schema.parse(params);
    return { data, error: null };
  } catch (err) {
    if (err instanceof z.ZodError) {
      const messages = err.issues.map(
        (e) => `${e.path.join(".")}: ${e.message}`
      );
      return {
        data: null,
        error: errorResponse(`Invalid query params: ${messages.join(", ")}`, 422),
      };
    }
    return {
      data: null,
      error: errorResponse("Invalid query parameters", 400),
    };
  }
}

// ─── Auth Guard ───────────────────────────────────────────────────────────────

export async function requireAuth() {
  const session = await auth();
  if (!session?.user?.id) {
    return { session: null, error: errorResponse("Authentication required", 401) };
  }
  return { session, error: null };
}

// ─── Error Handler Wrapper ────────────────────────────────────────────────────

type ApiHandler = (
  req: NextRequest,
  context?: { params: Promise<Record<string, string>> }
) => Promise<NextResponse>;

export function withErrorHandler(handler: ApiHandler): ApiHandler {
  return async (req, context) => {
    try {
      return await handler(req, context);
    } catch (error) {
      console.error("[API Error]", error);
      const message =
        error instanceof Error ? error.message : "Internal server error";
      return errorResponse(message, 500);
    }
  };
}

// ─── Query Param Extractor ────────────────────────────────────────────────────

export function getSearchParams(req: NextRequest): Record<string, string> {
  const params: Record<string, string> = {};
  req.nextUrl.searchParams.forEach((value, key) => {
    params[key] = value;
  });
  return params;
}
