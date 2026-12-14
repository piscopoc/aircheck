import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Station } from '../types/aircheck';

interface AddStationModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (station: Station) => void;
}

export const AddStationModal: React.FC<AddStationModalProps> = ({ open, onClose, onAdd }) => {
  const [callSign, setCallSign] = useState('');
  const [name, setName] = useState('');
  const [region, setRegion] = useState('');
  const [genre, setGenre] = useState('Alternative / Indie');
  const [feedType, setFeedType] = useState<Station['feedType']>('JSON Poll');
  const [streamUrl, setStreamUrl] = useState('');
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedCall = callSign.trim().toUpperCase();
    if (!cleanedCall || !name.trim() || !streamUrl.trim()) {
      setError('Call sign, station name, and feed URL are required.');
      return;
    }

    onAdd({
      id: `st-${Date.now()}`,
      callSign: cleanedCall,
      name: name.trim(),
      region: region.trim() || 'North America',
      genre: genre.trim() || 'Alternative',
      feedType,
      streamUrl: streamUrl.trim(),
      status: 'healthy',
      lastPollAgo: 'Just now',
      plays24h: 0,
      pollInterval: '30s',
    });

    setCallSign('');
    setName('');
    setRegion('');
    setStreamUrl('');
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-gutter-lg"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-station-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-DEFAULT p-gutter-xl flex flex-col gap-gutter-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-gutter-md">
          <h2 id="add-station-title" className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
            Add Radio Station
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-gutter-xs rounded-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          {error && (
            <div className="p-gutter-sm rounded-xs bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container text-body-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Call Sign
              </span>
              <input
                type="text"
                value={callSign}
                onChange={(e) => setCallSign(e.target.value)}
                placeholder="WXRT-FM"
                className="px-gutter-md py-gutter-sm rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Feed Protocol
              </span>
              <select
                value={feedType}
                onChange={(e) => setFeedType(e.target.value as Station['feedType'])}
                className="px-gutter-md py-gutter-sm rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
              >
                <option value="JSON Poll">JSON Poll</option>
                <option value="Icecast ICY">Icecast ICY</option>
                <option value="TuneIn API">TuneIn API</option>
                <option value="RDS Scraper">RDS Scraper</option>
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Station Name
            </span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="93XRT Chicago"
              className="px-gutter-md py-gutter-sm rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
            />
          </label>

          <div className="grid grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Market / Region
              </span>
              <input
                type="text"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                placeholder="Chicago, IL"
                className="px-gutter-md py-gutter-sm rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Format / Genre
              </span>
              <input
                type="text"
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                className="px-gutter-md py-gutter-sm rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
              />
            </label>
          </div>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Metadata Endpoint / Stream URL
            </span>
            <input
              type="url"
              value={streamUrl}
              onChange={(e) => setStreamUrl(e.target.value)}
              placeholder="https://api.example.fm/nowplaying"
              className="px-gutter-md py-gutter-sm rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
            />
          </label>

          <div className="pt-gutter-sm flex items-center justify-end gap-gutter-sm">
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-lg py-gutter-sm rounded-sm border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-gutter-lg py-gutter-sm rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90"
            >
              Save Station
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
