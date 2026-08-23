import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const allowedTypes = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
  ['image/gif', '.gif'],
]);

const maxFileSize = 5 * 1024 * 1024;

export class UploadService {
  constructor(uploadDir) {
    this.uploadDir = uploadDir;
  }

  async saveImage(input) {
    const extension = allowedTypes.get(input.mimeType);

    if (!extension) {
      throw new Error('Use a JPG, PNG, WebP, or GIF image.');
    }

    if (!input.data) {
      throw new Error('The image file is empty.');
    }

    const file = Buffer.from(input.data, 'base64');

    if (file.length === 0) {
      throw new Error('The image file is empty.');
    }

    if (file.length > maxFileSize) {
      throw new Error('Each image must be smaller than 5 MB.');
    }

    await mkdir(this.uploadDir, { recursive: true });
    const filename = `${randomUUID()}${extension}`;
    await writeFile(path.join(this.uploadDir, filename), file);

    return {
      url: `/uploads/${filename}`,
      originalName: String(input.fileName || 'image').slice(0, 180),
    };
  }
}
