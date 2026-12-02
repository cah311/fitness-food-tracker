import { z } from 'zod';

export const profileSchema = z.object({
  id: z.uuid(),
  display_name: z.string(),
  role: z.enum(['member', 'curator']),
});

export type Profile = z.infer<typeof profileSchema>;

export function profileRoleLabel(role: Profile['role']): string {
  return role === 'curator' ? 'Curator' : 'Member';
}
