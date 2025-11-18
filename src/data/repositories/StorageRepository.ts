import { IStorageRepository } from '../../domain/repositories/IStorageRepository';
import { SupabaseStorageDataSource } from '../datasources/SupabaseStorageDataSource';

export class StorageRepository implements IStorageRepository {
  constructor(private dataSource: SupabaseStorageDataSource) {}

  async uploadImage(bucket: string, filePath: string, file: File | Blob): Promise<string> {
    return await this.dataSource.uploadImage(bucket, filePath, file);
  }

  async deleteImage(bucket: string, filePath: string): Promise<void> {
    await this.dataSource.deleteImage(bucket, filePath);
  }

  getImageUrl(bucket: string, filePath: string): string {
    return this.dataSource.getImageUrl(bucket, filePath);
  }
}
