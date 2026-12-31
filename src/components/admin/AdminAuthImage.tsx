import React, { useEffect, useState } from 'react';
import { ImageOff, Loader2 } from 'lucide-react';
import { fetchAdminPhotoBlobUrl } from '../../lib/downloadOriginal';

interface AdminAuthImageProps {
  photoId: string;
  mode?: 'thumbnail' | 'view';
  alt: string;
  className?: string;
}

/**
 * Loads pending/hidden/visible photographs in `/admin` via authenticated
 * `POST /download-photos` requests using the administrator's Bearer token.
 * Converts blobs to temporary object URLs and revokes them on unmount/change.
 */
export const AdminAuthImage: React.FC<AdminAuthImageProps> = ({
  photoId,
  mode = 'thumbnail',
  alt,
  className = '',
}) => {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let createdUrl: string | null = null;
    setBlobUrl(null);
    setLoading(true);
    setError(false);

    fetchAdminPhotoBlobUrl(photoId, mode, controller.signal)
      .then((url) => {
        if (controller.signal.aborted) {
          URL.revokeObjectURL(url);
          return;
        }
        createdUrl = url;
        setBlobUrl(url);
        setLoading(false);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError(true);
          setLoading(false);
        }
      });

    return () => {
      controller.abort();
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [photoId, mode]);

  if (loading) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#F3E2C6]/60 text-[#96683D]">
        <Loader2 size={20} className="animate-spin" />
      </div>
    );
  }

  if (error || !blobUrl) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-[#F5ECE0] px-2 text-center text-[#96683D]">
        <ImageOff size={20} />
        <span className="text-[10px]">Preview unavailable</span>
      </div>
    );
  }

  return <img src={blobUrl} alt={alt} className={className} />;
};
