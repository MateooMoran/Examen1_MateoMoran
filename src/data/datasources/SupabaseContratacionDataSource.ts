import { supabase, TABLES } from '../../config/supabase';
import { ContratacionStatus } from '../../config/constants';

export class SupabaseContratacionDataSource {
  private async fetchPerfilesByIds(ids: string[]) {
    if (!ids || ids.length === 0) return {} as Record<string, any>;
    const { data, error } = await supabase.from('perfiles').select('id, nombre_completo, email').in('id', ids);
    if (error) return {} as Record<string, any>;
    const map: Record<string, any> = {};
    (data || []).forEach((p: any) => (map[p.id] = p));
    return map;
  }

  private async fetchPlanesByIds(ids: string[]) {
    if (!ids || ids.length === 0) return {} as Record<string, any>;
    const { data, error } = await supabase.from('planes_moviles').select('id, nombre_comercial, precio').in('id', ids);
    if (error) return {} as Record<string, any>;
    const map: Record<string, any> = {};
    (data || []).forEach((p: any) => (map[p.id] = p));
    return map;
  }
  async createContratacion(contratacion: any) {
    // Try inserting normally first. If the DB uses different column names (e.g. 'asesor' instead of 'asesor_id'),
    // Postgres will return code 42703; in that case, attempt a fallback by mapping *_id keys to shorter names.
    try {
      const { data, error } = await supabase
        .from(TABLES.CONTRATACIONES)
        .insert([{ ...contratacion, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (err: any) {
      // Supabase/schema errors sometimes don't expose code but include messages like
      // "Could not find the 'asesor_id' column of 'contrataciones' in the schema cache".
      // Treat those as column-not-found (42703) and run the fallback mapping.
      const msg: string = (err && (err.message || err.error || err.toString())) || '';
      const isColumnNotFound = err?.code === '42703' || /asesor_id|could not find|column .* not found|schema cache/i.test(msg);

      if (!isColumnNotFound) throw err;

      // The DB schema in this project uses `usuario_id` and `plan_id` (no asesor column).
      // Build a fallback object mapping 'cliente_id' -> 'usuario_id', and drop asesor fields if they're not present.
      const fallback: any = {};
      for (const key of Object.keys(contratacion)) {
        const val = (contratacion as any)[key];
        if (/^cliente_id$/i.test(key)) {
          fallback['usuario_id'] = val;
        } else if (/^cliente$/i.test(key)) {
          fallback['usuario'] = val;
        } else if (/^plan_id$/i.test(key)) {
          fallback['plan_id'] = val;
        } else if (/^plan$/i.test(key)) {
          fallback['plan'] = val;
        } else if (/^asesor_id$/i.test(key) || /^asesor$/i.test(key) || /^vendedor_id$/i.test(key)) {
          // skip asesor/vendedor fields when DB doesn't have them
          continue;
        } else if (/^notas$/i.test(key)) {
          // some DB schemas don't have a 'notas' column; skip it on fallback inserts
          continue;
        } else {
          fallback[key] = val;
        }
      }
      fallback.created_at = new Date().toISOString();
      fallback.updated_at = new Date().toISOString();

      const { data: data2, error: error2 } = await supabase
        .from(TABLES.CONTRATACIONES)
        .insert([fallback])
        .select()
        .single();

      if (error2) throw error2;
      return data2;
    }
  }

  async getContratacionById(id: string) {
    // Simpler: don't rely on FK-relations in the RPC cache. Fetch base row and then join via separate queries.
    const { data, error } = await supabase.from(TABLES.CONTRATACIONES).select('*').eq('id', id).single();
    if (error) throw error;

    const row: any = data;
    // determine user column
    const clienteId = row.usuario_id ?? row.cliente_id ?? row.cliente ?? row.usuario;
    const planId = row.plan_id ?? row.plan;

    const [perfilesMap, planesMap] = await Promise.all([
      this.fetchPerfilesByIds(clienteId ? [clienteId] : []),
      this.fetchPlanesByIds(planId ? [planId] : []),
    ]);

    if (clienteId && perfilesMap[clienteId]) row.cliente = perfilesMap[clienteId];
    if (planId && planesMap[planId]) row.plan = planesMap[planId];

    return row;
  }

  async getContratacionesByCliente(clienteId: string) {
    const candidateColumns = ['usuario_id', 'cliente_id', 'cliente', 'usuario', 'clienteId', 'usuarioId'];

    let rows: any[] = [];
    for (const col of candidateColumns) {
      try {
        const { data, error } = await supabase.from(TABLES.CONTRATACIONES).select('*').eq(col, clienteId).order('created_at', { ascending: false });
        if (error) {
          if ((error as any)?.code === '42703') continue;
          throw error;
        }
        if (data && data.length > 0) {
          rows = data;
          break;
        }
      } catch (err: any) {
        if (err?.code && err.code !== '42703') throw err;
      }
    }

    // If still empty, return empty array
    if (!rows || rows.length === 0) return [];

    // Fetch related plans and (optionally) perfiles
    const planIds = Array.from(new Set(rows.map((r: any) => r.plan_id).filter(Boolean)));
    const perfilesIds = Array.from(new Set(rows.map((r: any) => r.usuario_id ?? r.cliente_id).filter(Boolean)));

    const [planesMap, perfilesMap] = await Promise.all([this.fetchPlanesByIds(planIds), this.fetchPerfilesByIds(perfilesIds)]);

    return (rows || []).map((r: any) => {
      if (r.plan_id && planesMap[r.plan_id]) r.plan = planesMap[r.plan_id];
      const cid = r.usuario_id ?? r.cliente_id ?? r.cliente ?? r.usuario;
      if (cid && perfilesMap[cid]) r.cliente = perfilesMap[cid];
      return r;
    });
  }

  async getContratacionesByAsesor(asesorId: string) {
    const candidateColumns = ['asesor_id', 'asesor', 'asesorId', 'asesor_uuid', 'vendedor_id', 'vendedor'];

    let rows: any[] = [];
    for (const col of candidateColumns) {
      try {
        const { data, error } = await supabase.from(TABLES.CONTRATACIONES).select('*').eq(col, asesorId).order('created_at', { ascending: false });
        if (error) {
          if ((error as any)?.code === '42703') continue;
          throw error;
        }
        if (data && data.length > 0) {
          rows = data;
          break;
        }
      } catch (err: any) {
        if (err?.code && err.code !== '42703') throw err;
      }
    }

    // If no rows found by asesor columns, try fallback: find plans created by this asesor and fetch contrataciones for those plans
    if (!rows || rows.length === 0) {
      try {
        const { data: plansData, error: plansError } = await supabase
          .from('planes_moviles')
          .select('id')
          .eq('creado_por', asesorId);

        if (!plansError && plansData && plansData.length > 0) {
          const planIds = plansData.map((p: any) => p.id).filter(Boolean);
          const { data: kontr, error: kontrError } = await supabase
            .from(TABLES.CONTRATACIONES)
            .select('*')
            .in('plan_id', planIds)
            .order('created_at', { ascending: false });

          if (kontrError) {
            if ((kontrError as any)?.code === '42703') {
              // plan_id might not exist in this schema — fall through to returning empty
            } else {
              throw kontrError;
            }
          } else if (kontr && kontr.length > 0) {
            rows = kontr;
          }
        }
      } catch (fallbackErr) {
        console.warn('Fallback buscar contrataciones por planes del asesor falló:', fallbackErr);
      }
    }

    if (!rows || rows.length === 0) return [];

    const planIds = Array.from(new Set(rows.map((r: any) => r.plan_id).filter(Boolean)));
    const perfilesIds = Array.from(new Set(rows.map((r: any) => r.usuario_id ?? r.cliente_id).filter(Boolean)));

    const [planesMap, perfilesMap] = await Promise.all([this.fetchPlanesByIds(planIds), this.fetchPerfilesByIds(perfilesIds)]);

    return (rows || []).map((r: any) => {
      if (r.plan_id && planesMap[r.plan_id]) r.plan = planesMap[r.plan_id];
      const cid = r.usuario_id ?? r.cliente_id ?? r.cliente ?? r.usuario;
      if (cid && perfilesMap[cid]) r.cliente = perfilesMap[cid];
      return r;
    });
  }

  async updateContratacion(id: string, data: any) {
    try {
      const { data: updated, error } = await supabase
        .from(TABLES.CONTRATACIONES)
        .update({
          ...data,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return updated;
    } catch (err: any) {
      // If update fails due to missing columns (e.g. 'notas'), try again omitting those fields
      const msg: string = (err && (err.message || err.error || err.toString())) || '';
      const isColumnNotFound = err?.code === '42703' || /could not find|column .* not found|schema cache|notas/i.test(msg);
      if (!isColumnNotFound) throw err;

      const safeData: any = {};
      for (const k of Object.keys(data)) {
        if (/^notas$/i.test(k)) continue; // omit notas if it doesn't exist
        if (/^asesor_id$/i.test(k) || /^asesor$/i.test(k) || /^vendedor_id$/i.test(k)) continue;
        safeData[k] = (data as any)[k];
      }
      safeData.updated_at = new Date().toISOString();

      const { data: updated2, error: error2 } = await supabase
        .from(TABLES.CONTRATACIONES)
        .update(safeData)
        .eq('id', id)
        .select()
        .single();

      if (error2) throw error2;
      return updated2;
    }
  }

  async updateStatus(id: string, status: ContratacionStatus) {
    return this.updateContratacion(id, { estado: status });
  }

  async deleteContratacion(id: string) {
    const { error } = await supabase
      .from(TABLES.CONTRATACIONES)
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  subscribeToContrataciones(callback: (contrataciones: any[]) => void) {
    const subscription = supabase
      .channel(`public:${TABLES.CONTRATACIONES}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: TABLES.CONTRATACIONES,
        },
        () => {
          this.getAllContrataciones().then(callback);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }

  private async getAllContrataciones() {
    const { data, error } = await supabase
      .from(TABLES.CONTRATACIONES)
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }
}
