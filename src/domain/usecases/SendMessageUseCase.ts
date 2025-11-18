import { Message } from '../entities/Message';
import { IMessageRepository } from '../repositories/IMessageRepository';

export class SendMessageUseCase {
  constructor(private messageRepository: IMessageRepository) {}

  async execute(contratacionId: string, remitenteId: string, contenido: string): Promise<Message> {
    if (!contenido.trim()) {
      throw new Error('El mensaje no puede estar vacío');
    }
    if (!contratacionId) {
      throw new Error('Se requiere una contratación válida');
    }
    if (!remitenteId) {
      throw new Error('Se requiere un usuario válido');
    }
    return await this.messageRepository.sendMessage(contratacionId, remitenteId, contenido);
  }
}
