import { registerAs } from '@nestjs/config';

export interface MinioConfig {
  enabled: boolean;
  endpoint: string;
  port: number;
  useSSL: boolean;
  accessKey: string;
  secretKey: string;
  region: string;
  buckets: {
    blog: string;
    training: string;
    auth: string;
    public: string;
    backup: string;
    system: string;
    support: string;
  };
  pathStyle: boolean;
  publicUrl: string | undefined;
  presignedUrlExpiry: number;
}

export default registerAs('minio', (): MinioConfig => {
  const enabled = process.env.MINIO_ENABLED === 'true';

  return {
    enabled,
    endpoint: process.env.MINIO_ENDPOINT ?? 'localhost',
    port: parseInt(process.env.MINIO_PORT ?? '9000', 10),
    useSSL: process.env.MINIO_USE_SSL === 'true',
    accessKey: process.env.MINIO_ACCESS_KEY ?? '',
    secretKey: process.env.MINIO_SECRET_KEY ?? '',
    region: process.env.MINIO_REGION ?? 'us-east-1',
    buckets: {
      blog: process.env.MINIO_BUCKET_BLOG ?? 'blog-bucket',
      training: process.env.MINIO_BUCKET_TRAINING ?? 'training-bucket',
      auth: process.env.MINIO_BUCKET_AUTH ?? 'auth-bucket',
      public: process.env.MINIO_BUCKET_PUBLIC ?? 'public-bucket',
      backup: process.env.MINIO_BUCKET_BACKUP ?? 'backup-bucket',
      system: process.env.MINIO_BUCKET_SYSTEM ?? 'system-bucket',
      support: process.env.MINIO_BUCKET_SUPPORT ?? 'support-bucket',
    },
    pathStyle: process.env.MINIO_PATH_STYLE !== 'false',
    publicUrl: process.env.MINIO_PUBLIC_URL ?? undefined,
    presignedUrlExpiry: parseInt(
      process.env.MINIO_PRESIGNED_URL_EXPIRY ?? '3600',
      10,
    ),
  };
});
