export function deriveUserDisplay(user: { email?: string | null; user_metadata?: Record<string, unknown> } | null): { userName: string; userInitials: string; fullName: string } {
  const fullName: string =
    (user?.user_metadata?.full_name as string | undefined) ?? user?.email ?? "User";
  const parts = fullName.trim().split(" ");
  const initials =
    parts.length >= 2
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
      : fullName.slice(0, 2).toUpperCase();
  return { userName: parts[0] ?? fullName, userInitials: initials, fullName };
}
