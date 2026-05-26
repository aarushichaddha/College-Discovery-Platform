import { z } from "zod/v4";

// ─── College Search / Filter ──────────────────────────────────────────────────

export const collegeFilterSchema = z.object({
  q: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  type: z.enum(["GOVERNMENT", "PRIVATE", "DEEMED", "IIT", "NIT", "IIIT"]).optional(),
  examAccepted: z.string().optional(),
  feeMin: z.coerce.number().min(0).optional(),
  feeMax: z.coerce.number().min(0).optional(),
  ratingMin: z.coerce.number().min(0).max(5).optional(),
  sortBy: z.enum(["name", "rating", "fees", "established"]).optional(),
  sortOrder: z.enum(["asc", "desc"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export type CollegeFilterInput = z.infer<typeof collegeFilterSchema>;

// ─── Predictor ────────────────────────────────────────────────────────────────

export const predictorSchema = z.object({
  exam: z.string().min(1, "Exam name is required"),
  rank: z.number().int().min(1, "Rank must be a positive integer"),
  category: z.enum(["General", "OBC-NCL", "SC", "ST", "EWS"]),
  gender: z.enum(["Gender-Neutral", "Female-Only"]).default("Gender-Neutral"),
});

export type PredictorInput = z.infer<typeof predictorSchema>;

// ─── Review ───────────────────────────────────────────────────────────────────

export const createReviewSchema = z.object({
  collegeId: z.string().min(1, "Invalid college ID"),
  rating: z.number().min(1).max(5),
  title: z.string().min(5, "Title must be at least 5 characters").max(200),
  content: z.string().min(20, "Review must be at least 20 characters").max(5000),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;

// ─── Question ─────────────────────────────────────────────────────────────────

export const createQuestionSchema = z.object({
  collegeId: z.string().min(1, "Invalid college ID"),
  title: z.string().min(10, "Question title must be at least 10 characters").max(300),
  body: z.string().min(20, "Question body must be at least 20 characters").max(5000),
});

export type CreateQuestionInput = z.infer<typeof createQuestionSchema>;

// ─── Answer ───────────────────────────────────────────────────────────────────

export const createAnswerSchema = z.object({
  questionId: z.string().min(1, "Invalid question ID"),
  body: z.string().min(10, "Answer must be at least 10 characters").max(5000),
});

export type CreateAnswerInput = z.infer<typeof createAnswerSchema>;

// ─── Vote ─────────────────────────────────────────────────────────────────────

export const createVoteSchema = z.object({
  answerId: z.string().min(1, "Invalid answer ID"),
  value: z.union([z.literal(1), z.literal(-1)]),
});

export type CreateVoteInput = z.infer<typeof createVoteSchema>;

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const signUpSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
});

export type SignUpInput = z.infer<typeof signUpSchema>;

// ─── Saved Items ──────────────────────────────────────────────────────────────

export const saveCollegeSchema = z.object({
  collegeId: z.string().min(1, "Invalid college ID"),
});

export const saveComparisonSchema = z.object({
  collegeIds: z
    .array(z.string().min(1))
    .min(2, "Select at least 2 colleges")
    .max(4, "Maximum 4 colleges"),
  label: z.string().max(100).optional(),
});
