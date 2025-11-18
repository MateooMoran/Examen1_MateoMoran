export interface IStorageRepository {
  uploadImage(bucket: string, filePath: string, file: File | Blob): Promise<string>;
  deleteImage(bucket: string, filePath: string): Promise<void>;
  getImageUrl(bucket: string, filePath: string): string;
}
