import { supabase, TABLES } from '../../config/supabase';

export class SupabaseMessageDataSource {
  async sendMessage(contratacionId: string, remitenteId: string, contenido: string) {
    const { data, error } = await supabase
      .from(TABLES.MENSAJES_CHAT)
      .insert([
        {
          contratacion_id: contratacionId,
          remitente_id: remitenteId,
          contenido,
          created_at: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getMessages(contratacionId: string) {
    const { data, error } = await supabase
      .from(TABLES.MENSAJES_CHAT)
      .select(`
        *,
        perfiles!remitente_id (
          nombre_completo,
          rol
        )
      `)
      .eq('contratacion_id', contratacionId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data || [];
  }

  subscribeToMessages(contratacionId: string, callback: (messages: any[]) => void) {
    const subscription = supabase
      .channel(`messages:${contratacionId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: TABLES.MENSAJES_CHAT,
          filter: `contratacion_id=eq.${contratacionId}`,
        },
        () => {
          this.getMessages(contratacionId).then(callback);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }

  // Typing presence: broadcast typing events over a channel
  async sendTyping(contratacionId: string, userId: string, isTyping: boolean) {
    try {
      const channel = supabase.channel(`typing:${contratacionId}`);
      // broadcast a typing event
      // safe best-effort: if channel API not available, ignore
      if (channel && (channel as any).send) {
        await (channel as any).send({ type: 'broadcast', event: 'typing', payload: { userId, isTyping } });
      }
    } catch (err) {
      // ignore errors for typing broadcasts
      console.warn('sendTyping error', err);
    }
  }

  subscribeToTyping(contratacionId: string, callback: (payload: { userId: string; isTyping: boolean }) => void) {
    try {
      const channel = supabase.channel(`typing:${contratacionId}`)
        .on('broadcast', { event: 'typing' }, (msg: any) => {
          try {
            const payload = msg?.payload ?? msg?.eventPayload ?? msg;
            callback(payload as { userId: string; isTyping: boolean });
          } catch (e) {
            // ignore
          }
        })
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } catch (err) {
      return () => {};
    }
  }

  async markAsRead(messageId: string) {
    const { error } = await supabase
      .from(TABLES.MENSAJES_CHAT)
      .update({ updated_at: new Date().toISOString() })
      .eq('id', messageId);

    if (error) throw error;
  }
}
