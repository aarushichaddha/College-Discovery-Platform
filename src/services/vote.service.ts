import prisma from "@/lib/prisma";
import type { CreateVoteInput } from "@/lib/validations";

/**
 * Upsert a vote on an answer.
 * - If the user hasn't voted, create the vote.
 * - If the user already voted with the same value, remove the vote (toggle off).
 * - If the user voted with a different value, update it.
 *
 * Returns the new voteScore for the answer.
 */
export async function upsertVote(
  userId: string,
  input: CreateVoteInput
): Promise<{ voteScore: number; userVote: number | null }> {
  const { answerId, value } = input;

  return await prisma.$transaction(async (tx) => {
    const existingVote = await tx.vote.findUnique({
      where: { userId_answerId: { userId, answerId } },
    });

    if (existingVote) {
      if (existingVote.value === value) {
        // Toggle off: remove vote
        await tx.vote.delete({
          where: { id: existingVote.id },
        });

        // Decrement the score
        const answer = await tx.answer.update({
          where: { id: answerId },
          data: { voteScore: { decrement: value } },
          select: { voteScore: true },
        });

        return { voteScore: answer.voteScore, userVote: null };
      } else {
        // Flip vote: update value
        await tx.vote.update({
          where: { id: existingVote.id },
          data: { value },
        });

        // Adjust score by 2 (remove old + add new)
        const answer = await tx.answer.update({
          where: { id: answerId },
          data: { voteScore: { increment: value * 2 } },
          select: { voteScore: true },
        });

        return { voteScore: answer.voteScore, userVote: value };
      }
    } else {
      // New vote
      await tx.vote.create({
        data: { userId, answerId, value },
      });

      const answer = await tx.answer.update({
        where: { id: answerId },
        data: { voteScore: { increment: value } },
        select: { voteScore: true },
      });

      return { voteScore: answer.voteScore, userVote: value };
    }
  });
}
