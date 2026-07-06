// Small helpers around the raw Groq evaluation payload.

export function clampScore(n, max = 100) {
  const v = Number(n);
  if (Number.isNaN(v)) return 0;
  return Math.min(max, Math.max(0, v));
}

export function overallGrade(percentage) {
  if (percentage >= 85) return { label: 'Excellent', color: 'emerald' };
  if (percentage >= 70) return { label: 'Good', color: 'blue' };
  if (percentage >= 50) return { label: 'Needs Practice', color: 'amber' };
  return { label: 'Needs Focus', color: 'rose' };
}
