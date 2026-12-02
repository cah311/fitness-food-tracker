import { getSupabaseClient } from '@/lib/supabase';
import { profileSchema, type Profile } from '@/schemas/profile';

import { PROFILE_FAILURE } from './messages';

const profileColumns = 'id, display_name, role';

async function readProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await getSupabaseClient()
    .from('profiles')
    .select(profileColumns)
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    throw new Error(PROFILE_FAILURE);
  }

  if (!data) {
    return null;
  }

  return profileSchema.parse(data);
}

/** Loads the signed-in profile. A missing row is created as a member. */
export async function loadOrCreateProfile(userId: string): Promise<Profile> {
  const existing = await readProfile(userId);

  if (existing) {
    return existing;
  }

  const { error } = await getSupabaseClient()
    .from('profiles')
    .insert({ id: userId, display_name: '', role: 'member' });

  if (error && error.code !== '23505') {
    throw new Error(PROFILE_FAILURE);
  }

  const created = await readProfile(userId);

  if (!created) {
    throw new Error(PROFILE_FAILURE);
  }

  return created;
}
