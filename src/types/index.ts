// ─── Generic API Response Types ───────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// ─── College Types ────────────────────────────────────────────────────────────

export interface CollegeListItem {
  id: string;
  name: string;
  slug: string;
  city: string;
  state: string;
  type: string;
  established: number | null;
  logoUrl: string | null;
  avgRating: number;
  reviewCount: number;
  topCourses: { name: string; fees: number }[];
  latestPlacement: {
    avgPackage: number;
    highestPackage: number;
    placementRate: number;
  } | null;
}

export interface CollegeDetail {
  id: string;
  name: string;
  slug: string;
  city: string;
  state: string;
  type: string;
  established: number | null;
  description: string | null;
  logoUrl: string | null;
  coverUrl: string | null;
  website: string | null;
  avgRating: number;
  reviewCount: number;
  courses: CourseInfo[];
  placements: PlacementInfo[];
}

export interface CourseInfo {
  id: string;
  name: string;
  degree: string;
  duration: number;
  fees: number;
  examsAccepted: string[];
}

export interface PlacementInfo {
  year: number;
  avgPackage: number;
  medianPackage: number;
  highestPackage: number;
  lowestPackage: number | null;
  placementRate: number;
  totalStudents: number | null;
  totalPlaced: number | null;
}

// ─── Compare Types ────────────────────────────────────────────────────────────

export interface CompareCollege {
  id: string;
  name: string;
  slug: string;
  city: string;
  state: string;
  type: string;
  established: number | null;
  logoUrl: string | null;
  avgRating: number;
  reviewCount: number;
  avgFees: number;
  topCourse: string | null;
  latestPlacement: PlacementInfo | null;
}

// ─── Predictor Types ──────────────────────────────────────────────────────────

export interface PredictorInput {
  exam: string;
  rank: number;
  category: string;
  gender?: string;
}

export interface PredictorResult {
  collegeName: string;
  collegeSlug: string;
  courseName: string;
  closingRank: number;
  openingRank: number;
  year: number;
  probability: "HIGH" | "MEDIUM" | "LOW";
}

export interface PredictorResponse {
  exam: string;
  rank: number;
  category: string;
  highProbability: PredictorResult[];
  mediumProbability: PredictorResult[];
  lowProbability: PredictorResult[];
  totalResults: number;
}

// ─── Q&A Types ────────────────────────────────────────────────────────────────

export interface QuestionItem {
  id: string;
  title: string;
  body: string;
  answerCount: number;
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    image: string | null;
  };
}

export interface AnswerItem {
  id: string;
  body: string;
  voteScore: number;
  isAccepted: boolean;
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    image: string | null;
  };
  userVote?: number | null; // current user's vote on this answer
}

// ─── Review Types ─────────────────────────────────────────────────────────────

export interface ReviewItem {
  id: string;
  rating: number;
  title: string;
  content: string;
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    image: string | null;
  };
}

// ─── Filter / Query Types ─────────────────────────────────────────────────────

export interface CollegeFilters {
  q?: string;
  city?: string;
  state?: string;
  type?: string;
  examAccepted?: string;
  feeMin?: number;
  feeMax?: number;
  ratingMin?: number;
  sortBy?: "name" | "rating" | "fees" | "established";
  sortOrder?: "asc" | "desc";
  page?: number;
  limit?: number;
}
