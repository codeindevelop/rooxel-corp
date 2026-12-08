import { registerAs } from '@nestjs/config';

export interface CacheConfig {
  store: string;
  prefix: string;
  serializableClasses: boolean;
  filePath: string;
}

export default registerAs('cache', (): CacheConfig => {
  return {
    store: process.env.CACHE_STORE ?? 'file',
    prefix: process.env.CACHE_PREFIX ?? 'rooxel-main-api-cache-',
    serializableClasses: process.env.CACHE_SERIALIZABLE_CLASSES === 'true',
    filePath: process.env.CACHE_FILE_PATH ?? 'storage/framework/cache/data',
  };
});
