import React, { useState } from 'react';
import { Disc3 } from 'lucide-react';

interface AlbumCoverProps {
  src?: string;
  alt: string;
  accent?: string;
  title?: string;
  className?: string;
}

export const AlbumCover: React.FC<AlbumCoverProps> = ({
  src,
  alt,
  accent = '#1D4ED8',
  title = '',
  className = 'w-10 h-10 rounded-xs',
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    const initials = title
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('');

    return (
      <div
        role="img"
        aria-label={alt}
        className={`${className} shrink-0 flex items-center justify-center relative overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant select-none`}
        style={{
          background: `linear-gradient(135deg, ${accent}22 0%, ${accent}55 100%)`,
        }}
      >
        <Disc3 className="w-5 h-5 opacity-75 text-light-on-surface dark:text-dark-on-surface" aria-hidden="true" />
        {initials && (
          <span className="sr-only">{initials}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} object-cover shrink-0 bg-light-surface-container dark:bg-dark-surface-container`}
    />
  );
};
