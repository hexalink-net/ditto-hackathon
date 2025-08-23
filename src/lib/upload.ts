import { supabase } from '@/lib/supabase/client';
import { BucketNameUpload } from '@/constants/bucket';

export async function uploadFile(
    file: File,
    filePath: string,
    fileSize: number,
    bucketName: string = BucketNameUpload,
  ) {
    if (fileSize <= 6000 * 1000) {
      const { error } = await supabase.storage
        .from(bucketName)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (error) {
        throw new Error(`Storage upload failed: ${error.message}`);
      }

      return;
    }

    throw new Error(`File size exceeds maximum allowed`);
  }