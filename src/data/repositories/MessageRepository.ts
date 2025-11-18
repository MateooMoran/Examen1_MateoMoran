import { IMessageRepository } from '../../domain/repositories/IMessageRepository';
import { Message } from '../../domain/entities/Message';
import { SupabaseMessageDataSource } from '../datasources/SupabaseMessageDataSource';

export class MessageRepository implements IMessageRepository {
  constructor(private dataSource: SupabaseMessageDataSource) {}

  async sendMessage(contratacionId: string, remitenteId: string, contenido: string): Promise<Message> {
    return await this.dataSource.sendMessage(contratacionId, remitenteId, contenido);
  }

  async getMessages(contratacionId: string): Promise<Message[]> {
    return await this.dataSource.getMessages(contratacionId);
  }

  subscribeToMessages(contratacionId: string, callback: (messages: Message[]) => void): () => void {
    return this.dataSource.subscribeToMessages(contratacionId, callback);
  }

  async sendTyping(contratacionId: string, userId: string, isTyping: boolean): Promise<void> {
    if ((this.dataSource as any).sendTyping) {
      await (this.dataSource as any).sendTyping(contratacionId, userId, isTyping);
    }
  }

  subscribeToTyping(contratacionId: string, callback: (payload: { userId: string; isTyping: boolean }) => void): () => void {
    if ((this.dataSource as any).subscribeToTyping) {
      return (this.dataSource as any).subscribeToTyping(contratacionId, callback);
    }
    return () => {};
  }

  async markAsRead(messageId: string): Promise<void> {
    await this.dataSource.markAsRead(messageId);
  }
}
