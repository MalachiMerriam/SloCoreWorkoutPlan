import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return "yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function getStreakCount(logs: { completed_at: string }[]): number {
  if (!logs.length) return 0;
  const sorted = [...logs].sort(
    (a, b) =>
      new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime()
  );
  let streak = 0;
  let current = new Date();
  current.setHours(0, 0, 0, 0);

  for (const log of sorted) {
    const logDate = new Date(log.completed_at);
    logDate.setHours(0, 0, 0, 0);
    const diff = Math.floor(
      (current.getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24)
    );
    if (diff <= 1) {
      streak++;
      current = logDate;
    } else {
      break;
    }
  }
  return streak;
}

export function getWorkoutsThisWeek(logs: { completed_at: string }[]): number {
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);
  return logs.filter((l) => new Date(l.completed_at) >= startOfWeek).length;
}
