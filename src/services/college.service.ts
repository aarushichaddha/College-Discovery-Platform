import prisma from "@/lib/prisma";
import type { CollegeFilterInput } from "@/lib/validations";
import type { CollegeListItem, CollegeDetail, CompareCollege } from "@/types";
import { Prisma } from "@prisma/client";

// ─── Search & List Colleges ───────────────────────────────────────────────────

export async function searchColleges(filters: CollegeFilterInput) {
  const {
    q,
    city,
    state,
    type,
    examAccepted,
    feeMin,
    feeMax,
    ratingMin,
    sortBy = "name",
    sortOrder = "asc",
    page,
    limit,
  } = filters;

  const where: Prisma.CollegeWhereInput = {
    approved: true,
  };

  // Text search
  if (q) {
    where.OR = [
      { name: { contains: q } },
      { city: { contains: q } },
      { state: { contains: q } },
    ];
  }

  // Location filters
  if (city) where.city = { equals: city };
  if (state) where.state = { equals: state };

  // College type
  if (type) where.type = type as Prisma.EnumCollegeTypeFilter;

  // Rating filter
  if (ratingMin) where.avgRating = { gte: ratingMin };

  // Fee range filter — requires a sub-query on courses
  if (feeMin || feeMax) {
    where.courses = {
      some: {
        fees: {
          ...(feeMin ? { gte: feeMin } : {}),
          ...(feeMax ? { lte: feeMax } : {}),
        },
      },
    };
  }

  // Exam filter
  if (examAccepted) {
    where.courses = {
      ...where.courses,
      some: {
        ...(where.courses as Prisma.CourseListRelationFilter)?.some,
        examsAccepted: { contains: examAccepted },
      },
    };
  }

  // Build order
  const orderBy: Prisma.CollegeOrderByWithRelationInput = {};
  switch (sortBy) {
    case "rating":
      orderBy.avgRating = sortOrder;
      break;
    case "established":
      orderBy.established = sortOrder;
      break;
    default:
      orderBy.name = sortOrder;
  }

  const skip = (page - 1) * limit;

  const [colleges, total] = await Promise.all([
    prisma.college.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      select: {
        id: true,
        name: true,
        slug: true,
        city: true,
        state: true,
        type: true,
        established: true,
        logoUrl: true,
        avgRating: true,
        reviewCount: true,
        courses: {
          take: 3,
          select: { name: true, fees: true },
          orderBy: { fees: "asc" },
        },
        placements: {
          take: 1,
          orderBy: { year: "desc" },
          select: {
            avgPackage: true,
            highestPackage: true,
            placementRate: true,
          },
        },
      },
    }),
    prisma.college.count({ where }),
  ]);

  const data: CollegeListItem[] = colleges.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    city: c.city,
    state: c.state,
    type: c.type,
    established: c.established,
    logoUrl: c.logoUrl,
    avgRating: c.avgRating,
    reviewCount: c.reviewCount,
    topCourses: c.courses.map((course) => ({
      name: course.name,
      fees: course.fees,
    })),
    latestPlacement: c.placements[0]
      ? {
          avgPackage: c.placements[0].avgPackage,
          highestPackage: c.placements[0].highestPackage,
          placementRate: c.placements[0].placementRate,
        }
      : null,
  }));

  return { data, total, page, limit };
}

// ─── Get College by Slug ──────────────────────────────────────────────────────

export async function getCollegeBySlug(
  slug: string
): Promise<CollegeDetail | null> {
  const college = await prisma.college.findUnique({
    where: { slug },
    include: {
      courses: {
        orderBy: { name: "asc" },
      },
      placements: {
        orderBy: { year: "desc" },
      },
    },
  });

  if (!college) return null;

  return {
    id: college.id,
    name: college.name,
    slug: college.slug,
    city: college.city,
    state: college.state,
    type: college.type,
    established: college.established,
    description: college.description,
    logoUrl: college.logoUrl,
    coverUrl: college.coverUrl,
    website: college.website,
    avgRating: college.avgRating,
    reviewCount: college.reviewCount,
    courses: college.courses.map((c) => ({
      id: c.id,
      name: c.name,
      degree: c.degree,
      duration: c.duration,
      fees: c.fees,
      examsAccepted: c.examsAccepted ? c.examsAccepted.split(",") : [],
    })),
    placements: college.placements.map((p) => ({
      year: p.year,
      avgPackage: p.avgPackage,
      medianPackage: p.medianPackage,
      highestPackage: p.highestPackage,
      lowestPackage: p.lowestPackage,
      placementRate: p.placementRate,
      totalStudents: p.totalStudents,
      totalPlaced: p.totalPlaced,
    })),
  };
}

// ─── Compare Colleges ─────────────────────────────────────────────────────────

export async function compareColleges(
  ids: string[]
): Promise<CompareCollege[]> {
  const colleges = await prisma.college.findMany({
    where: { id: { in: ids } },
    include: {
      courses: {
        orderBy: { fees: "asc" },
      },
      placements: {
        take: 1,
        orderBy: { year: "desc" },
      },
    },
  });

  return colleges.map((c) => {
    const avgFees =
      c.courses.length > 0
        ? c.courses.reduce((sum, course) => sum + course.fees, 0) /
          c.courses.length
        : 0;

    return {
      id: c.id,
      name: c.name,
      slug: c.slug,
      city: c.city,
      state: c.state,
      type: c.type,
      established: c.established,
      logoUrl: c.logoUrl,
      avgRating: c.avgRating,
      reviewCount: c.reviewCount,
      avgFees,
      topCourse: c.courses[0]?.name ?? null,
      latestPlacement: c.placements[0]
        ? {
            year: c.placements[0].year,
            avgPackage: c.placements[0].avgPackage,
            medianPackage: c.placements[0].medianPackage,
            highestPackage: c.placements[0].highestPackage,
            lowestPackage: c.placements[0].lowestPackage,
            placementRate: c.placements[0].placementRate,
            totalStudents: c.placements[0].totalStudents,
            totalPlaced: c.placements[0].totalPlaced,
          }
        : null,
    };
  });
}

// ─── Get Filter Options (for UI dropdowns) ────────────────────────────────────

export async function getFilterOptions() {
  const [cities, states, exams] = await Promise.all([
    prisma.college.findMany({
      select: { city: true },
      distinct: ["city"],
      orderBy: { city: "asc" },
    }),
    prisma.college.findMany({
      select: { state: true },
      distinct: ["state"],
      orderBy: { state: "asc" },
    }),
    prisma.course.findMany({
      select: { examsAccepted: true },
    }),
  ]);

  // Flatten and deduplicate exam names
  const uniqueExams = [
    ...new Set(
      exams.flatMap((c) => (c.examsAccepted ? c.examsAccepted.split(",") : []))
    ),
  ].sort();

  return {
    cities: cities.map((c) => c.city),
    states: states.map((s) => s.state),
    types: ["GOVERNMENT", "PRIVATE", "DEEMED", "IIT", "NIT", "IIIT"],
    exams: uniqueExams,
  };
}
