/**
 * A rendered block of the interviewer's message: its prose text (inline code
 * left out), or a code block.
 */
export type QuestionBlock = string | { text: string; isCode: boolean };

function isCodeBlock(block: QuestionBlock): boolean {
  return typeof block !== "string" && block.isCode;
}

function textOf(block: QuestionBlock): string {
  return typeof block === "string" ? block : block.text;
}

/**
 * Index of the rendered block where the interviewer's question starts.
 *
 * An AI turn usually opens with feedback on the previous answer and then asks
 * the next question, so the question starts at the first block that asks
 * something. With no "?" anywhere (an imperative prompt such as "Walk me
 * through…"), the last block is the best guess. Code blocks never count as
 * the question (a "?" there is an operator, not a question) and are only the
 * fallback when the message is nothing but code.
 */
export function findQuestionStart(blocks: readonly QuestionBlock[]): number {
  const index = blocks.findIndex(
    (block) => !isCodeBlock(block) && textOf(block).includes("?"),
  );
  if (index !== -1) return index;
  const lastProse = blocks.findLastIndex((block) => !isCodeBlock(block));
  if (lastProse !== -1) return lastProse;
  return Math.max(blocks.length - 1, 0);
}
