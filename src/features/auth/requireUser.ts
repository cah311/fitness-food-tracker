export type RequireUserResult =
  | { status: 'loading' }
  | { status: 'signed-out' }
  | { status: 'ready'; userId: string };

/** Decides whether a signed-in action can continue. Navigation stays with the caller. */
export function requireUser(
  ready: boolean,
  userId: string | null,
): RequireUserResult {
  if (!ready) {
    return { status: 'loading' };
  }

  if (!userId) {
    return { status: 'signed-out' };
  }

  return { status: 'ready', userId };
}
