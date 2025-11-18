import { supabase } from '../../config/supabase';
import { IMAGE_CONSTRAINTS, STORAGE_BUCKETS } from '../../config/constants';
import * as FileSystem from 'expo-file-system/legacy';
import { ENV } from '../../config/env';

export class SupabaseStorageDataSource {
  async uploadImage(bucket: string, filePath: string, file: any, mime?: string): Promise<string> {
    // normalize to Blob/File when possible so validateFile can run
    const normalized = await this.normalizeFile(file, mime);
    // Log normalized blob info to help debug policy/size issues
    try {
      console.log('[Storage] uploadImage - normalized', { size: (normalized as any).size, type: (normalized as any).type });
    } catch (e) {
      console.warn('[Storage] uploadImage - could not read normalized info', e);
    }
    this.validateFile(normalized);

    try {
      const { data, error } = await supabase.storage.from(bucket).upload(filePath, normalized, {
        cacheControl: '3600',
        upsert: false,
      });

      if (error) {
        console.error('[Storage] uploadImage error', { bucket, filePath, error });
        throw error;
      }

      return data.path;
    } catch (err: any) {
      console.error('[Storage] uploadImage exception', { bucket, filePath, err });
      throw new Error(err?.message || 'Error subiendo la imagen al storage');
    }
  }

  /**
   * Upload an image for a plan and return its storage path and public URL.
   * The bucket for plans is `planes-imagenes` and defined in `STORAGE_BUCKETS.PLAN_IMAGES`.
   */
  async uploadPlanImage(planId: string, file: any, filename: string, mime?: string) {
    const timestamp = Date.now();
    const safeName = filename.replace(/[^a-zA-Z0-9_.-]/g, '_');
    const filePath = `planes/${planId}/${timestamp}_${safeName}`;

    const bucket = STORAGE_BUCKETS.PLAN_IMAGES;

    // Try the normal path first (normalize -> upload via supabase client)
    try {
      const normalized = await this.normalizeFile(file, mime);
      try {
        console.log('[Storage] uploadPlanImage - normalized', { size: (normalized as any).size, type: (normalized as any).type });
      } catch (e) {
        console.warn('[Storage] uploadPlanImage - could not read normalized info', e);
      }
      this.validateFile(normalized);

      const { data, error } = await supabase.storage.from(bucket).upload(filePath, normalized, {
        cacheControl: '3600',
        upsert: false,
      });

      if (error) {
        console.error('[Storage] uploadPlanImage error', { bucket, filePath, error });
        throw error;
      }

      const { data: publicData } = supabase.storage.from(bucket).getPublicUrl(data.path);
      return { path: data.path, publicUrl: publicData.publicUrl };
    } catch (err: any) {
      console.warn('[Storage] uploadPlanImage - primary upload failed, attempting FileSystem fallback', { err });

      // If file is a local URI (string) attempt to upload directly with expo FileSystem to Supabase storage REST endpoint
      if (typeof file === 'string' && !file.startsWith('http')) {
        try {
          const { data: sessionData } = await supabase.auth.getSession();
          const token = sessionData?.session?.access_token;
          if (!token) throw new Error('No se obtuvo token de sesión para la subida');

          const uploadUrl = `${ENV.SUPABASE_URL.replace(/\/$/,'')}/storage/v1/object/${bucket}/${filePath}`;

          // Use FileSystem.uploadAsync to send the local file directly
          const uploadResult = await FileSystem.uploadAsync(uploadUrl, file, {
            httpMethod: 'PUT',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': mime || 'application/octet-stream',
            },
          });

          // uploadResult.status should be 200 or 201 depending on endpoint
          if (uploadResult.status && uploadResult.status >= 200 && uploadResult.status < 300) {
            // Build public URL
            const publicUrl = `${ENV.SUPABASE_URL.replace(/\/$/,'')}/storage/v1/object/public/${bucket}/${filePath}`;
            return { path: filePath, publicUrl };
          }

          throw new Error(`Fallback upload failed with status ${uploadResult.status}`);
        } catch (fsErr: any) {
          console.error('[Storage] uploadPlanImage fallback failed', fsErr);
          throw new Error(fsErr?.message || 'Error en fallback de subida');
        }
      }

      console.error('[Storage] uploadPlanImage exception (no fallback)', { err });
      throw new Error(err?.message || 'Error subiendo la imagen del plan');
    }
  }

  async deleteImage(bucket: string, filePath: string) {
    const { error } = await supabase.storage.from(bucket).remove([filePath]);
    if (error) throw error;
  }

  getImageUrl(bucket: string, filePath: string): string {
    const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
    return data.publicUrl;
  }

  private validateFile(file: File | Blob): void {
    const size = (file as any).size ?? (file as any).length ?? 0;
    if (size > IMAGE_CONSTRAINTS.MAX_SIZE_MB * 1024 * 1024) {
      throw new Error(`La imagen no debe superar ${IMAGE_CONSTRAINTS.MAX_SIZE_MB}MB`);
    }

    const type = (file as any).type ?? '';
    if (!IMAGE_CONSTRAINTS.ALLOWED_FORMATS.includes(type)) {
      throw new Error('Formato de imagen no permitido. Use JPG o PNG');
    }
  }

  private async normalizeFile(file: any, mime?: string): Promise<Blob | File> {
    // If already Blob/File, return as-is
    if (typeof Blob !== 'undefined' && file instanceof Blob) return file;

    // If it's a TypedArray (Uint8Array) or ArrayBuffer, try to construct a Blob
    if (file && (file.buffer || file instanceof Uint8Array || ArrayBuffer.isView(file))) {
      try {
        const arr = file instanceof Uint8Array ? file : new Uint8Array(file.buffer || file);
        const blob = new Blob([arr], { type: mime || 'image/jpeg' });
        return blob;
      } catch (err) {
        console.warn('normalizeFile: Blob from typed array failed', err);
      }
    }

    // If it's a base64 string (data URL), convert to Blob
    if (typeof file === 'string') {
      // data URL (already base64 encoded)
      if (file.startsWith('data:')) {
        const res = await fetch(file);
        const b = await res.blob();
        return b;
      }

      // Local file URI (file://, content://, or plain path) - use expo-file-system to read as base64
      // Also handle iOS ph:// assets or similar schemes by attempting read; FileSystem will fail fast if unsupported.
      const isLikelyLocal = !file.startsWith('http://') && !file.startsWith('https://');
      if (isLikelyLocal) {
        try {
          // Some environments may not expose FileSystem.EncodingType (older/newer SDKs).
          // Use the enum if available, otherwise fall back to the literal 'base64'.
          const encoding: any = (FileSystem as any).EncodingType?.Base64 ?? 'base64';
          const base64 = await FileSystem.readAsStringAsync(file, { encoding });
          const dataUrl = `data:${mime || 'image/jpeg'};base64,${base64}`;
          const res = await fetch(dataUrl);
          const b = await res.blob();
          return b;
        } catch (err) {
          console.warn('normalizeFile: reading local uri via FileSystem failed', err);
        }
      }
    }

    // As a last resort, throw informative error so caller can fallback
    throw new Error('No se pudo normalizar el archivo de imagen para la subida');
  }
}
