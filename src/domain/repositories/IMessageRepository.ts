import { Message } from '../entities/Message';

export interface IMessageRepository {
  sendMessage(contratacionId: string, remitenteId: string, contenido: string): Promise<Message>;
  getMessages(contratacionId: string): Promise<Message[]>;
  subscribeToMessages(contratacionId: string, callback: (messages: Message[]) => void): () => void;
  markAsRead(messageId: string): Promise<void>;
  // Typing presence
  sendTyping?(contratacionId: string, userId: string, isTyping: boolean): Promise<void>;
  subscribeToTyping?(contratacionId: string, callback: (payload: { userId: string; isTyping: boolean }) => void): () => void;
}
