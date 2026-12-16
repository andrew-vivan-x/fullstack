import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import type {
  UploadApiOptions,
  UploadApiResponse,
  v2 as Cloudinary,
} from 'cloudinary';
import { CLOUDINARY } from './cloudinary.provider.js';
import type {} from 'multer';

@Injectable()
export class CloudinaryService {
  constructor(
    @Inject(CLOUDINARY) private readonly cloudinary: typeof Cloudinary,
  ) {}

  /** Lets the browser upload one image directly to Cloudinary. */
  createUploadSignature(folder: string) {
    const { cloud_name, api_key, api_secret } = this.cloudinary.config();
    if (!cloud_name || !api_key || !api_secret) {
      throw new InternalServerErrorException('Cloudinary is not configured');
    }

    // The browser must send exactly these values, or Cloudinary rejects the upload
    const params = {
      timestamp: Math.round(Date.now() / 1000),
      folder,
      allowed_formats: 'jpg,jpeg,png,webp',
    };
    const signature = this.cloudinary.utils.api_sign_request(params, api_secret);

    return { ...params, signature, cloudName: cloud_name, apiKey: api_key };
  }

  uploadFile(
    file: Express.Multer.File,
    options: UploadApiOptions = {},
  ): Promise<UploadApiResponse> {
    if (!file?.buffer) {
      throw new BadRequestException('No file provided');
    }

    return new Promise((resolve, reject) => {
      const stream = this.cloudinary.uploader.upload_stream(
        { folder: 'uploads', resource_type: 'auto', ...options },
        (error, result) => {
          if (error || !result) {
            return reject(new BadRequestException(error?.message ?? 'Upload failed'));
          }
          resolve(result);
        },
      );
      stream.end(file.buffer);
    });
  }

  async deleteFile(
    publicId: string,
    resourceType: 'image' | 'video' | 'raw' = 'image',
  ): Promise<{ result: string }> {
    return this.cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
      invalidate: true,
    });
  }
}