import React from 'react';
import { RefreshCw } from 'lucide-react';
import {
  IntegrationService,
  NavSectionId,
  PlaylistSync,
  Station,
  TrackItem,
} from '../types/aircheck';

interface LibrarySystemViewsProps {
  section: Extract<NavSectionId, 'coverage' | 'playlists' | 'integrations'>;
  tracks: TrackItem[];
  stations: Station[];
  playlists: PlaylistSync[];
  integrations: IntegrationService[];
  onQueueTrack: (track: TrackItem) => void;
  onSyncPlaylist: (playlistId: string) => void;
  onPingIntegration: (integrationId: string) => void;
}

export const LibrarySystemViews: React.FC<LibrarySystemViewsProps> = ({
  section,
  tracks,
  stations,
  playlists,
  integrations,
  onQueueTrack,
  onSyncPlaylist,
  onPingIntegration,
}) => {
  if (section === 'coverage') {
    const inLib = tracks.filter((t) => t.libraryState === 'In Library').length;
    const pct = Math.round((inLib / Math.max(tracks.length, 1)) * 1000) / 10;

    return (
      <div className="flex flex-col gap-gutter-xl">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            Navidrome Library Coverage
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Share of qualifying radio rotation tracks verified in lossless FLAC inside Navidrome
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-DEFAULT p-gutter-lg">
            <div className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Overall 90d Rotation Coverage
            </div>
            <div className="font-headline text-headline-lg tabular-nums mt-gutter-xs">78.4%</div>
            <div className="font-mono text-mono-sm text-light-success dark:text-dark-success mt-gutter-xs">
              +2.1% vs last 7d · Sample tracked ({pct}% active chart)
            </div>
          </div>
          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-DEFAULT p-gutter-lg">
            <div className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Lossless FLAC Integrity
            </div>
            <div className="font-headline text-headline-lg tabular-nums mt-gutter-xs">100%</div>
            <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-gutter-xs">
              16-bit/44.1kHz &amp; 24-bit/48kHz verified
            </div>
          </div>
          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-DEFAULT p-gutter-lg">
            <div className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Monitored Feeds Covered
            </div>
            <div className="font-headline text-headline-lg tabular-nums mt-gutter-xs">
              {stations.length} Active Feeds
            </div>
            <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-gutter-xs">
              MusicBrainz canonical matching
            </div>
          </div>
        </div>

        <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-DEFAULT p-gutter-lg flex flex-col gap-gutter-md">
          <h3 className="font-headline text-title-md">Tracks Pending Acquisition</h3>
          <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {tracks
              .filter((t) => t.libraryState !== 'In Library' && t.libraryState !== 'Excluded')
              .map((t) => (
                <div key={t.id} className="py-gutter-sm flex items-center justify-between gap-gutter-md">
                  <div>
                    <div className="font-label text-label-lg">
                      {t.title} — {t.artist}
                    </div>
                    <div className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {t.statusDetail} · {t.plays7d} plays across {t.stations.join(', ')}
                    </div>
                  </div>
                  {t.libraryState === 'Qualifying' ? (
                    <button
                      type="button"
                      onClick={() => onQueueTrack(t)}
                      className="px-gutter-sm py-gutter-xs rounded-xs bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm whitespace-nowrap"
                    >
                      Queue Acquisition
                    </button>
                  ) : (
                    <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                      {t.libraryState}
                    </span>
                  )}
                </div>
              ))}
          </div>
        </section>
      </div>
    );
  }

  if (section === 'playlists') {
    return (
      <div className="flex flex-col gap-gutter-xl">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            Synced Playlists
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Dynamic radio chart playlists automatically pushed to your Navidrome server
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          {playlists.map((pl) => (
            <article
              key={pl.id}
              className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-DEFAULT p-gutter-lg flex flex-col justify-between gap-gutter-md"
            >
              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <h3 className="font-headline text-title-md">{pl.name}</h3>
                  <span className="font-mono text-mono-sm text-light-secondary dark:text-dark-secondary">
                    {pl.target}
                  </span>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {pl.rule}
                </p>
              </div>

              <div className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
                <div className="font-mono text-mono-sm tabular-nums">
                  {pl.inLibraryCount}/{pl.trackCount} in library · {pl.lastSyncedAgo}
                </div>
                <button
                  type="button"
                  onClick={() => onSyncPlaylist(pl.id)}
                  className="inline-flex items-center gap-1 px-gutter-sm py-gutter-xs rounded-xs border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm hover:border-light-primary dark:hover:border-dark-primary"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sync</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-gutter-xl">
      <div>
        <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
          System Integrations
        </h2>
        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Connected media server, P2P acquisition daemons, and metadata canonicalization services
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
        {integrations.map((svc) => (
          <article
            key={svc.id}
            className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-DEFAULT p-gutter-lg flex flex-col justify-between gap-gutter-md"
          >
            <div className="flex items-start justify-between gap-gutter-md">
              <div>
                <h3 className="font-headline text-title-md">{svc.name}</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {svc.role}
                </p>
              </div>
              <span
                className={`px-gutter-sm py-0.5 rounded-full font-label text-label-sm shrink-0 ${
                  svc.status === 'Connected'
                    ? 'bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container'
                    : 'bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container'
                }`}
              >
                {svc.status}
              </span>
            </div>

            <div className="p-gutter-sm rounded-xs bg-light-surface-container-low dark:bg-dark-surface-container-low font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {svc.endpoint}
            </div>

            <div className="flex items-center justify-between pt-gutter-xs">
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {svc.latencyMs}ms · {svc.detail}
              </span>
              <button
                type="button"
                onClick={() => onPingIntegration(svc.id)}
                className="px-gutter-sm py-gutter-xs rounded-xs border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm hover:border-light-primary dark:hover:border-dark-primary shrink-0"
              >
                Test Ping
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
