import { useState } from 'react';
import { getInitials } from '../utils/storage';

export default function Avatar({ src, name, className = 'table-avatar' }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className={className}>
      {src && !imgError ? (
        <img src={src} alt={name} onError={() => setImgError(true)} />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </div>
  );
}
