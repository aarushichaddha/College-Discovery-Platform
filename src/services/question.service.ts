import prisma from "@/lib/prisma";
import type { CreateQuestionInput, CreateAnswerInput } from "@/lib/validations";
import type { QuestionItem, AnswerItem } from "@/types";

// ─── Get Questions for a College ──────────────────────────────────────────────

export async function getQuestionsByCollege(
  collegeId: string,
  page: number = 1,
  limit: number = 10
): Promise<{ data: QuestionItem[]; total: number }> {
  const skip = (page - 1) * limit;

  const [questions, total] = await Promise.all([
    prisma.question.findMany({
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
    prisma.question.count({ where: { collegeId } }),
  ]);

  const data: QuestionItem[] = questions.map((q) => ({
    id: q.id,
    title: q.title,
    body: q.body,
    answerCount: q.answerCount,
    createdAt: q.createdAt.toISOString(),
    user: q.user,
  }));

  return { data, total };
}

// ─── Get Single Question with Answers ─────────────────────────────────────────

export async function getQuestionWithAnswers(
  questionId: string,
  currentUserId?: string
): Promise<{ question: QuestionItem; answers: AnswerItem[] } | null> {
  const question = await prisma.question.findUnique({
    where: { id: questionId },
    include: {
      user: {
        select: { id: true, name: true, image: true },
      },
      answers: {
        orderBy: [{ isAccepted: "desc" }, { voteScore: "desc" }, { createdAt: "desc" }],
        include: {
          user: {
            select: { id: true, name: true, image: true },
          },
          votes: currentUserId
            ? { where: { userId: currentUserId }, select: { value: true } }
            : false,
        },
      },
    },
  });

  if (!question) return null;

  return {
    question: {
      id: question.id,
      title: question.title,
      body: question.body,
      answerCount: question.answerCount,
      createdAt: question.createdAt.toISOString(),
      user: question.user,
    },
    answers: question.answers.map((a) => ({
      id: a.id,
      body: a.body,
      voteScore: a.voteScore,
      isAccepted: a.isAccepted,
      createdAt: a.createdAt.toISOString(),
      user: a.user,
      userVote: currentUserId && Array.isArray(a.votes) && a.votes.length > 0
        ? a.votes[0].value
        : null,
    })),
  };
}

// ─── Create a Question ────────────────────────────────────────────────────────

export async function createQuestion(
  userId: string,
  input: CreateQuestionInput
): Promise<QuestionItem> {
  const question = await prisma.question.create({
    data: {
      userId,
      collegeId: input.collegeId,
      title: input.title,
      body: input.body,
    },
    include: {
      user: {
        select: { id: true, name: true, image: true },
      },
    },
  });

  return {
    id: question.id,
    title: question.title,
    body: question.body,
    answerCount: question.answerCount,
    createdAt: question.createdAt.toISOString(),
    user: question.user,
  };
}

// ─── Create an Answer ─────────────────────────────────────────────────────────

export async function createAnswer(
  userId: string,
  input: CreateAnswerInput
): Promise<AnswerItem> {
  const answer = await prisma.$transaction(async (tx) => {
    const newAnswer = await tx.answer.create({
      data: {
        userId,
        questionId: input.questionId,
        body: input.body,
      },
      include: {
        user: {
          select: { id: true, name: true, image: true },
        },
      },
    });

    // Increment answerCount on the question
    await tx.question.update({
      where: { id: input.questionId },
      data: { answerCount: { increment: 1 } },
    });

    return newAnswer;
  });

  return {
    id: answer.id,
    body: answer.body,
    voteScore: answer.voteScore,
    isAccepted: answer.isAccepted,
    createdAt: answer.createdAt.toISOString(),
    user: answer.user,
    userVote: null,
  };
}
