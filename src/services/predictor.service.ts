import prisma from "@/lib/prisma";
import type { PredictorInput } from "@/lib/validations";
import type { PredictorResult, PredictorResponse } from "@/types";

/**
 * Predictor Engine
 *
 * Classifies colleges into HIGH / MEDIUM / LOW probability buckets
 * based on the user's rank vs. historical closing ranks:
 *
 *  - HIGH:   userRank <= closingRank * 0.80  (well within cutoff)
 *  - MEDIUM: closingRank * 0.80 < userRank <= closingRank  (borderline safe)
 *  - LOW:    closingRank < userRank <= closingRank * 1.20  (stretch chance)
 */
export async function predict(
  input: PredictorInput
): Promise<PredictorResponse> {
  const { exam, rank, category, gender } = input;

  // Fetch the latest year's cutoff data for the given exam + category
  const latestYear = await prisma.predictorData.findFirst({
    where: { examName: exam, category },
    orderBy: { year: "desc" },
    select: { year: true },
  });

  if (!latestYear) {
    return {
      exam,
      rank,
      category,
      highProbability: [],
      mediumProbability: [],
      lowProbability: [],
      totalResults: 0,
    };
  }

  // Get all cutoff entries for the latest year within a reasonable range
  // Only fetch rows where the user's rank could fall into the LOW bucket at most
  // i.e., closingRank * 1.20 >= userRank → closingRank >= userRank / 1.20
  const minClosingRank = Math.floor(rank / 1.2);

  const cutoffs = await prisma.predictorData.findMany({
    where: {
      examName: exam,
      category,
      gender,
      year: latestYear.year,
      closingRank: { gte: minClosingRank },
    },
    include: {
      course: {
        include: {
          college: {
            select: {
              name: true,
              slug: true,
            },
          },
        },
      },
    },
    orderBy: { closingRank: "asc" },
  });

  const highProbability: PredictorResult[] = [];
  const mediumProbability: PredictorResult[] = [];
  const lowProbability: PredictorResult[] = [];

  for (const entry of cutoffs) {
    const result: PredictorResult = {
      collegeName: entry.course.college.name,
      collegeSlug: entry.course.college.slug,
      courseName: entry.course.name,
      closingRank: entry.closingRank,
      openingRank: entry.openingRank,
      year: entry.year,
      probability: "LOW",
    };

    if (rank <= entry.closingRank * 0.8) {
      result.probability = "HIGH";
      highProbability.push(result);
    } else if (rank <= entry.closingRank) {
      result.probability = "MEDIUM";
      mediumProbability.push(result);
    } else if (rank <= entry.closingRank * 1.2) {
      result.probability = "LOW";
      lowProbability.push(result);
    }
    // If rank > closingRank * 1.2, skip entirely (too unlikely)
  }

  return {
    exam,
    rank,
    category,
    highProbability,
    mediumProbability,
    lowProbability,
    totalResults:
      highProbability.length +
      mediumProbability.length +
      lowProbability.length,
  };
}
