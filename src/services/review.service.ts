import prisma from "@/lib/prisma";
import type { CreateReviewInput } from "@/lib/validations";
import type { ReviewItem } from "@/types";

// ─── Get Reviews for a College ────────────────────────────────────────────────

export async function getReviewsByCollege(
  collegeId: string,
  page: number = 1,
  limit: number = 10
): Promise<{ data: ReviewItem[]; total: number }> {
  const skip = (page - 1) * limit;

  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      where: { collegeId },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: { id: true, name: true, image: true },
        },
      },
    }),
    prisma.review.count({ where: { collegeId } }),
  ]);

  const data: ReviewItem[] = reviews.map((r) => ({
    id: r.id,
    rating: r.rating,
    title: r.title,
    content: r.content,
    createdAt: r.createdAt.toISOString(),
    user: r.user,
  }));

  return { data, total };
}

// ─── Create a Review ──────────────────────────────────────────────────────────

export async function createReview(
  userId: string,
  input: CreateReviewInput
): Promise<ReviewItem> {
  // Use a transaction to create the review and update avgRating atomically
  const review = await prisma.$transaction(async (tx) => {
    const newReview = await tx.review.create({
      data: {
        userId,
        collegeId: input.collegeId,
        rating: input.rating,
        title: input.title,
        content: input.content,
      },
      include: {
        user: {
          select: { id: true, name: true, image: true },
        },
      },
    });

    // Recalculate average rating
    const aggregation = await tx.review.aggregate({
      where: { collegeId: input.collegeId },
      _avg: { rating: true },
      _count: { rating: true },
    });

    await tx.college.update({
      where: { id: input.collegeId },
      data: {
        avgRating: aggregation._avg.rating ?? 0,
        reviewCount: aggregation._count.rating,
      },
    });

    return newReview;
  });

  return {
    id: review.id,
    rating: review.rating,
    title: review.title,
    content: review.content,
    createdAt: review.createdAt.toISOString(),
    user: review.user,
  };
}
