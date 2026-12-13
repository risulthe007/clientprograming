export function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatDay(day: string | null | undefined): string {
  if (!day) return '—';
  const date = new Date(`${day}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
}

export function formatTime(start: string | null | undefined): string {
  return start ? start : '—';
}

export function formatLength(minutes: number | null | undefined): string {
  return minutes == null ? '—' : `${minutes} min`;
}

export function formatMembers(members: string[] | null | undefined): string {
  return members && members.length > 0 ? members.join(', ') : '—';
}