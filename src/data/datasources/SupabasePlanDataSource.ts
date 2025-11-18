import { supabase, TABLES } from '../../config/supabase';
import { SupabaseStorageDataSource } from './SupabaseStorageDataSource';
import { STORAGE_BUCKETS } from '../../config/constants';

export class SupabasePlanDataSource {
  async getActivePlans() {
    const { data, error } = await supabase
      .from(TABLES.PLANES_MOVILES)
      .select('*')
      .eq('activo', true)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async getPlanById(id: string) {
    const { data, error } = await supabase
      .from(TABLES.PLANES_MOVILES)
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  }

  async getAllPlans() {
    const { data, error } = await supabase
      .from(TABLES.PLANES_MOVILES)
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async createPlan(plan: any) {
    const storage = new SupabaseStorageDataSource();

    // separate image local uri if provided (screens set `imageLocalUri`)
    const imageLocalUri = plan?.imageLocalUri;
    const imageFilename = plan?.imageFilename;
    const imageMime = plan?.imageMime;
    // transient mime/uri used client-side for upload - remove before sending to DB
    if ('imageMime' in plan) delete plan.imageMime;
    if (imageLocalUri) {
      // avoid inserting local uri into DB
      delete plan.imageLocalUri;
      delete plan.imageFilename;
    }
    // Remove fields that don't exist in the DB schema (e.g., beneficios)
    if ('beneficios' in plan) delete plan.beneficios;

    // Ensure we attach the authenticated perfil id as `creado_por`
    const { data: sessionData } = await supabase.auth.getSession();
    const userId = sessionData?.session?.user?.id;
    if (!userId) throw new Error('Usuario no autenticado. Inicia sesión antes de crear un plan.');

    const { data, error } = await supabase
      .from(TABLES.PLANES_MOVILES)
      .insert([
        { ...plan, creado_por: userId, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
      ])
      .select()
      .single();

    if (error) throw error;

    // if there was a local image uri, upload it and update the plan with url
    if (imageLocalUri && data && data.id) {
      // Log session and validate that perfil exists and has the asesor_comercial role
      const { data: sessionData } = await supabase.auth.getSession();
      const userId = sessionData?.session?.user?.id;
      console.log('[Plans] createPlan upload - session userId', userId);

      try {
        const { data: perfil, error: perfilErr } = await supabase.from('perfiles').select('id,rol').eq('id', userId).single();
        if (perfilErr || !perfil) {
          console.warn('[Plans] createPlan - perfil missing or error', { perfilErr });
          throw new Error('Tu perfil aún no está disponible en el servidor. Espera unos segundos o contacta al administrador.');
        }
        if (perfil.rol !== 'asesor_comercial') {
          throw new Error('Solo cuentas con rol asesor_comercial pueden subir imágenes.');
        }
      } catch (err) {
        console.error('[Plans] createPlan - perfil check failed', err);
        throw err;
      }

      const { path, publicUrl } = await storage.uploadPlanImage(data.id, imageLocalUri, imageFilename || 'image.jpg', imageMime);
      const { data: updated, error: updateError } = await supabase
        .from(TABLES.PLANES_MOVILES)
        .update({ imagen_url: publicUrl, updated_at: new Date().toISOString() })
        .eq('id', data.id)
        .select()
        .single();

      if (updateError) throw updateError;
      return updated;
    }

    return data;
  }

  async updatePlan(id: string, updateData: any) {
    const storage = new SupabaseStorageDataSource();

    const imageLocalUri = updateData?.imageLocalUri;
    const imageFilename = updateData?.imageFilename;
    const imageMime = updateData?.imageMime;
    // remove transient fields before DB write
    if ('imageMime' in updateData) delete updateData.imageMime;
    if (imageLocalUri) {
      delete updateData.imageLocalUri;
      delete updateData.imageFilename;
    }
    // remove unsupported fields
    if ('beneficios' in updateData) delete updateData.beneficios;

    // If updating image, upload new image first so we can update DB and then delete old image.
    if (imageLocalUri) {
      // Log session and validate perfil before uploading replacement image
      const { data: sessionData } = await supabase.auth.getSession();
      const userId = sessionData?.session?.user?.id;
      console.log('[Plans] updatePlan upload - session userId', userId);

      try {
        const { data: perfil, error: perfilErr } = await supabase.from('perfiles').select('id,rol').eq('id', userId).single();
        if (perfilErr || !perfil) {
          console.warn('[Plans] updatePlan - perfil missing or error', { perfilErr });
          throw new Error('Tu perfil aún no está disponible en el servidor. Espera unos segundos o contacta al administrador.');
        }
        if (perfil.rol !== 'asesor_comercial') {
          throw new Error('Solo cuentas con rol asesor_comercial pueden subir imágenes.');
        }
      } catch (err) {
        console.error('[Plans] updatePlan - perfil check failed', err);
        throw err;
      }

      const { path, publicUrl } = await storage.uploadPlanImage(id, imageLocalUri, imageFilename || 'image.jpg', imageMime);
      updateData = { ...updateData, imagen_url: publicUrl };
    }

    const { data, error } = await supabase
      .from(TABLES.PLANES_MOVILES)
      .update({ ...updateData, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    // Note: we don't delete previous storage object here because the DB does not
    // store the internal storage path (only the public `imagen_url`). If you
    // want automatic cleanup, store the storage path in DB (e.g. `image_path`) or
    // implement a cleanup routine that maps public URLs back to object paths.

    return data;
  }

  async deletePlan(id: string) {
    const { error } = await supabase
      .from(TABLES.PLANES_MOVILES)
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  subscribeToPlans(callback: (plans: any[]) => void) {
    const subscription = supabase
      .channel(`public:${TABLES.PLANES_MOVILES}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: TABLES.PLANES_MOVILES,
        },
        () => {
          this.getAllPlans().then(callback);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }
}
