export function authRedirect(path: string): string {
  const normalized = path.replace(/^\//, '');
  return `${window.location.origin}/${normalized}`;
}
