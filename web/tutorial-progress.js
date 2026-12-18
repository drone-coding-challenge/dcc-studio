// Vrij doorloopbaar is een navigatieregel. Alleen opgeslagen acties tellen als bezocht.
export function resumeIndex(steps, stored, canPass) {
  if (!stored || !steps.some(step => stored[step.id])) return -1;
  return steps.findIndex(step => !step.optional && (!stored[step.id] || !canPass(step)));
}
