import { useEffect, useState } from 'react';
import api from '../api/axios';

/**
 * Fetches tenant-protected upload files via Axios (sending the Bearer JWT)
 * and renders them using a revocable object URL. Local data:/blob: previews pass through directly.
 */
export default function AuthImage({ path, alt = '', className = '', fallback = null }) {
  const isLocalPreview = typeof path === 'string' && (path.startsWith('data:') || path.startsWith('blob:'));
  const [src, setSrc] = useState(isLocalPreview ? path : null);

  useEffect(() => {
    if (!path) {
      setSrc(null);
      return undefined;
    }
    if (isLocalPreview) {
      setSrc(path);
      return undefined;
    }

    let active = true;
    let objectUrl = null;

    api
      .get(path, { responseType: 'blob' })
      .then(({ data }) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(data);
        setSrc(objectUrl);
      })
      .catch(() => {
        if (active) setSrc(null);
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [path, isLocalPreview]);

  if (!src) return fallback;
  return <img src={src} alt={alt} className={className} />;
}
