export const responses = {
  ready: "I would use this in my next lesson",
  setup: "Setting up a lesson was confusing",
  materials: "I had trouble using my materials",
  collaboration: "I need students to write on the board",
  saving: "Saving or reopening work was unclear",
  other: "It does not fit my lessons"
};

export type FeedbackAnswer = {
  source: "demo" | "guest" | "workspace";
  choice: keyof typeof responses;
};

export function isFeedbackAnswer(value: unknown): value is FeedbackAnswer {
  if (!value || typeof value !== "object" || Object.keys(value).length !== 2) return false;
  const { source, choice } = value as Record<string, unknown>;
  return (source === "demo" || source === "guest" || source === "workspace") &&
    typeof choice === "string" && Object.hasOwn(responses, choice);
}
