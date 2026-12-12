import { BadRequestException, Inject, Injectable } from '@nestjs/common';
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