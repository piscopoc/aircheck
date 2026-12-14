import React, { useEffect, useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import { TrackItem } from '../types/aircheck';
import { AlbumCover } from './AlbumCover';

interface TrackDrawerProps {
  track: TrackItem | null;
  onClose: () => void;
  onAcquireOrInspect: (track: TrackItem) => void;
  onExclude: (track: TrackItem) => void;
}

export const TrackDrawer: React.FC<TrackDrawerProps> = ({
  track,
  onClose,
  onAcquireOrInspect,
  onExclude,
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
    if (!track) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [track, onClose]);

  if (!track) return null;

  const shortMbid = `${track.mbid.slice(0, 4)}...${track.mbid.slice(-4)}`;

  const handleCopyMbid = () => {
    navigator.clipboard?.writeText(track.mbid).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-l border-light-outline-variant dark:border-dark-outline-variant min-h-screen p-gutter-xl flex flex-col justify-between overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-gutter-md">
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tracking-wider">
              TRACK LIFECYCLE
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close track detail"
              className="p-gutter-xs rounded-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center gap-gutter-md">
            <AlbumCover
              src={track.artUrl}
              alt={`${track.album} cover`}
              accent={track.coverAccent}
              title={track.title}
              className="w-16 h-16 rounded-sm"
            />
            <div className="min-w-0">
              <h3 id="drawer-title" className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface truncate">
                {track.title}
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {track.artist}
              </p>
              <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {track.album}
              </p>
            </div>
          </div>

          <div className="p-gutter-md rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-xs">
            <div className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              {track.statusDetail}
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {track.reason}
            </p>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <div className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Identifiers
            </div>
            <div className="grid grid-cols-2 gap-gutter-sm font-mono text-mono-sm">
              <button
                type="button"
                onClick={handleCopyMbid}
                title="Copy full MusicBrainz ID"
                className="p-gutter-sm rounded-xs bg-light-surface-container-low dark:bg-dark-surface-container-low text-left flex items-center justify-between hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
              >
                <span>MBID: {shortMbid}</span>
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-light-success dark:text-dark-success" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
                )}
              </button>
              <div className="p-gutter-sm rounded-xs bg-light-surface-container-low dark:bg-dark-surface-container-low tabular-nums">
                Duration: {track.duration}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <div className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Station Airplay (7d)
            </div>
            <div className="p-gutter-md rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between text-body-sm">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Total plays</span>
                <span className="font-mono tabular-nums font-medium text-light-on-surface dark:text-dark-on-surface">
                  {track.plays7d} plays
                </span>
              </div>
              <div className="flex items-center justify-between text-body-sm">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Stations</span>
                <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary">
                  {track.stations.join(', ')}
                </span>
              </div>
              <div className="flex items-center justify-between text-body-sm">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Release age</span>
                <span className="font-mono tabular-nums text-light-on-surface dark:text-dark-on-surface">
                  {track.releaseAgeDays}d (≤ 90d eligible)
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-gutter-lg border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => onAcquireOrInspect(track)}
            className="flex-1 text-center px-gutter-md py-gutter-sm rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            {track.libraryState === 'Qualifying' ? 'Queue Acquisition' : 'Acquire / Inspect Job'}
          </button>
          <button
            type="button"
            onClick={() => onExclude(track)}
            disabled={track.libraryState === 'Excluded'}
            className="px-gutter-md py-gutter-sm rounded-sm border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-lg hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low disabled:opacity-40 transition-colors whitespace-nowrap"
          >
            {track.libraryState === 'Excluded' ? 'Excluded' : 'Exclude'}
          </button>
        </div>
      </div>
    </div>
  );
};
