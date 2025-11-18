import { supabase, TABLES } from '../../config/supabase';
import { UserRole } from '../../config/constants';

export class SupabaseAuthDataSource {
  async register(email: string, password: string, nombre_completo: string, telefono?: string) {
    // sanitize email
    const safeEmail = (email ?? '').toString().trim().toLowerCase();

    // 1. Crear usuario en Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: safeEmail,
      password,
      options: {
        data: {
          nombre_completo,
        },
      },
    });

    if (authError) throw authError;

    if (!authData.user?.id) {
      throw new Error('No se pudo crear el usuario');
    }

    // 2. The database trigger should create the profile automatically on signup.
    // Avoid upserting into `perfiles` from the client because RLS may prevent it.
    // Return the auth user object and let server-side triggers/policies manage the perfil.
    return authData.user;
  }

  async login(email: string, password: string) {
    const safeEmail = (email ?? '').toString().trim().toLowerCase();

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: safeEmail,
      password,
    });

    if (authError) throw authError;

    if (!authData.user?.id) {
      throw new Error('No se pudo iniciar sesión');
    }

    const userId = authData.user.id;

    // Build a minimal user object from auth data as a safe fallback.
    const fallbackUser: any = {
      id: userId,
      email: safeEmail,
      nombre_completo: (authData.user.user_metadata as any)?.nombre_completo || '',
      telefono: (authData.user.user_metadata as any)?.telefono || null,
      rol: ((authData.user.user_metadata as any)?.rol as any) || 'usuario_registrado',
      avatar_url: (authData.user.user_metadata as any)?.avatar_url || null,
      created_at: authData.user?.created_at ?? new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Try to obtain the perfil from the perfiles table. If RLS blocks this select
    // we should not fail the entire login — return the fallback and let the app
    // behave with best-effort role detection (e.g., user_metadata or default role).
    try {
      const { data: profileData, error: profileError } = await supabase
        .from(TABLES.PERFILES)
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (profileError) {
        console.warn('[SupabaseAuthDataSource] profile select error (RLS?):', profileError);
        return fallbackUser;
      }

      if (!profileData) return fallbackUser;

      return profileData;
    } catch (err) {
      console.warn('[SupabaseAuthDataSource] unexpected error fetching perfil:', err);
      return fallbackUser;
    }
  }

  async logout() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }

  async resetPassword(email: string) {
    const safeEmail = (email ?? '').toString().trim().toLowerCase();
    const { error } = await supabase.auth.resetPasswordForEmail(safeEmail, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw error;
  }

  async getCurrentUser() {
    const { data: sessionData } = await supabase.auth.getSession();

    if (!sessionData.session?.user) return null;

    const userId = sessionData.session.user.id;

    // Try to fetch the perfil. If the DB trigger creates the perfil shortly after
    // signup, retry a few times before giving up to improve UX.
    const maxAttempts = 6;
    const delayMs = 700;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const { data: profileData, error: profileError } = await supabase
        .from(TABLES.PERFILES)
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (profileError) {
        // If RLS prevents reading perfiles, log and return auth user as fallback
        console.warn('[SupabaseAuthDataSource] getCurrentUser profile select error (RLS?):', profileError);
        return sessionData.session.user;
      }

      if (profileData) return profileData;

      // not found yet, wait and retry
      await new Promise((res) => setTimeout(res, delayMs));
    }

    // After retries, return the auth user as fallback
    return sessionData.session.user;
  }

  async updateProfile(userId: string, data: any) {
    const { data: updatedData, error } = await supabase
      .from(TABLES.PERFILES)
      .update({
        ...data,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return updatedData;
  }
}
