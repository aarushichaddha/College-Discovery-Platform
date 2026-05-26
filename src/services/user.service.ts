import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import type { SignUpInput } from "@/lib/validations";

// ─── Sign Up ──────────────────────────────────────────────────────────────────

export async function createUser(input: SignUpInput) {
  const existing = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (existing) {
    throw new Error("A user with this email already exists");
  }

  const hashedPassword = await bcrypt.hash(input.password, 12);

  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      password: hashedPassword,
    },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      role: true,
      createdAt: true,
    },
  });

  return user;
}

// ─── Saved Colleges ───────────────────────────────────────────────────────────

export async function getSavedColleges(userId: string) {
  const saved = await prisma.savedCollege.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      college: {
        select: {
          id: true,
          name: true,
          slug: true,
          city: true,
          state: true,
          type: true,
          logoUrl: true,
          avgRating: true,
        },
      },
    },
  });

  return saved.map((s) => ({
    id: s.id,
    savedAt: s.createdAt.toISOString(),
    college: s.college,
  }));
}

export async function saveCollege(userId: string, collegeId: string) {
  // Check if already saved
  const existing = await prisma.savedCollege.findUnique({
    where: { userId_collegeId: { userId, collegeId } },
  });

  if (existing) {
    throw new Error("College already saved");
  }

  return prisma.savedCollege.create({
    data: { userId, collegeId },
  });
}

export async function unsaveCollege(userId: string, collegeId: string) {
  return prisma.savedCollege.delete({
    where: { userId_collegeId: { userId, collegeId } },
  });
}

// ─── Saved Comparisons ───────────────────────────────────────────────────────

export async function getSavedComparisons(userId: string) {
  const comparisons = await prisma.savedComparison.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
  return comparisons.map((c) => ({
    ...c,
    collegeIds: c.collegeIds ? c.collegeIds.split(",") : [],
  }));
}

export async function saveComparison(
  userId: string,
  collegeIds: string[],
  label?: string
) {
  const comparison = await prisma.savedComparison.create({
    data: { userId, collegeIds: collegeIds.join(","), label },
  });
  return {
    ...comparison,
    collegeIds: comparison.collegeIds ? comparison.collegeIds.split(",") : [],
  };
}

export async function deleteSavedComparison(userId: string, id: string) {
  const comparison = await prisma.savedComparison.findFirst({
    where: { id, userId },
  });

  if (!comparison) {
    throw new Error("Saved comparison not found");
  }

  return prisma.savedComparison.delete({ where: { id } });
}
