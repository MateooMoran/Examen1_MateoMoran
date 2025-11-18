import { Message } from '../entities/Message';

export interface IChatRepository {
  getMessages(contratacionId: string): Promise<Message[]>;
  sendMessage(contratacionId: string, remitente_id: string, contenido: string): Promise<Message>;
  subscribeToMessages(contratacionId: string, callback: (messages: Message[]) => void): () => void;
}