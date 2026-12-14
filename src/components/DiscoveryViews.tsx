import React, { useState } from 'react';
import { NavSectionId, Station, TrackItem, TrackLibraryState } from '../types/aircheck';
import { AlbumCover } from './AlbumCover';

interface DiscoveryViewsProps {
  section: Extract<NavSectionId, 'charts' | 'analytics' | 'artists' | 'tracks'>;
  tracks: TrackItem[];
  stations: Station[];
  searchQuery: string;
  onSelectTrack: (trackId: string) => void;
  onQueueTrack: (track: TrackItem) => void;
}

export const DiscoveryViews: React.FC<DiscoveryViewsProps> = ({
  section,
  tracks,
  stations,
  searchQuery,
  onSelectTrack,
  onQueueTrack,
}) => {
  const [stateFilter, setStateFilter] = useState<'All' | TrackLibraryState>('All');

  const filteredTracks = tracks.filter((t) => {
    if (section === 'tracks' && stateFilter !== 'All' && t.libraryState !== stateFilter) {
      return false;
    }
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      t.title.toLowerCase().includes(q) ||
      t.artist.toLowerCase().includes(q) ||
      t.album.toLowerCase().includes(q) ||
      t.mbid.toLowerCase().includes(q)
    );
  });

  if (section === 'analytics') {
    const topStations = [...stations].sort((a, b) => b.plays24h - a.plays24h).slice(0, 8);
    const maxPlays = Math.max(...topStations.map((s) => s.plays24h), 1);

    return (
      <div className="flex flex-col gap-gutter-xl">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            Airplay & Acquisition Analytics
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Station spin velocity, qualification conversion, and lossless sourcing distribution
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
          <section className="lg:col-span-7 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-DEFAULT p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-title-md">24h Play Volume by Station</h3>
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Top 8 feeds
              </span>
            </div>
            <div className="flex flex-col gap-gutter-sm">
              {topStations.map((st) => (
                <div key={st.id} className="grid grid-cols-12 items-center gap-gutter-sm">
                  <span className="col-span-3 sm:col-span-2 font-mono text-mono-sm text-light-primary dark:text-dark-primary">
                    {st.callSign}
                  </span>
                  <div className="col-span-7 sm:col-span-8 h-3 rounded-xs bg-light-surface-container-low dark:bg-dark-surface-container-low overflow-hidden">
                    <div
                      className="h-full bg-light-primary dark:bg-dark-primary rounded-xs"
                      style={{ width: `${Math.round((st.plays24h / maxPlays) * 100)}%` }}
                    />
                  </div>
                  <span className="col-span-2 text-right font-mono text-mono-sm tabular-nums">
                    {st.plays24h}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="lg:col-span-5 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-DEFAULT p-gutter-lg flex flex-col gap-gutter-md">
            <h3 className="font-headline text-title-md">Acquisition Funnel (7d)</h3>
            <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              <div className="py-gutter-sm flex items-center justify-between">
                <span className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Unique tracks detected
                </span>
                <span className="font-mono text-mono-md tabular-nums font-medium">1,428</span>
              </div>
              <div className="py-gutter-sm flex items-center justify-between">
                <span className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Passed release age filter (≤ 90d)
                </span>
                <span className="font-mono text-mono-md tabular-nums font-medium">312</span>
              </div>
              <div className="py-gutter-sm flex items-center justify-between">
                <span className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Met 5-play qualification threshold
                </span>
                <span className="font-mono text-mono-md tabular-nums font-medium">94</span>
              </div>
              <div className="py-gutter-sm flex items-center justify-between">
                <span className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Verified FLAC in Navidrome
                </span>
                <span className="font-mono text-mono-md tabular-nums font-medium text-light-success dark:text-dark-success">
                  89 (94.7%)
                </span>
              </div>
              <div className="py-gutter-sm flex items-center justify-between">
                <span className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Median time to library
                </span>
                <span className="font-mono text-mono-md tabular-nums font-medium">14m 20s</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    );
  }

  if (section === 'artists') {
    const artistMap = new Map<
      string,
      { artist: string; plays: number; tracks: TrackItem[]; stations: Set<string> }
    >();
    for (const track of filteredTracks) {
      const existing = artistMap.get(track.artist) ?? {
        artist: track.artist,
        plays: 0,
        tracks: [],
        stations: new Set<string>(),
      };
      existing.plays += track.plays7d;
      existing.tracks.push(track);
      track.stations.forEach((s) => existing.stations.add(s));
      artistMap.set(track.artist, existing);
    }
    const artistList = Array.from(artistMap.values()).sort((a, b) => b.plays - a.plays);

    return (
      <div className="flex flex-col gap-gutter-xl">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            Tracked Artists
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Artists in active 7-day radio rotation across monitored stations
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-md">
          {artistList.map((entry) => {
            const leadTrack = entry.tracks[0];
            return (
              <div
                key={entry.artist}
                className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-DEFAULT p-gutter-lg flex flex-col gap-gutter-md"
              >
                <div className="flex items-center gap-gutter-md">
                  <AlbumCover
                    src={leadTrack.artUrl}
                    alt={entry.artist}
                    accent={leadTrack.coverAccent}
                    title={entry.artist}
                    className="w-12 h-12 rounded-sm"
                  />
                  <div className="min-w-0">
                    <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                      {entry.artist}
                    </h3>
                    <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {entry.plays} plays · {entry.stations.size} stations
                    </p>
                  </div>
                </div>
                <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                  {entry.tracks.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onSelectTrack(t.id)}
                      className="w-full py-gutter-xs flex items-center justify-between text-left hover:text-light-primary dark:hover:text-dark-primary transition-colors"
                    >
                      <span className="font-label text-label-md truncate pr-gutter-sm">{t.title}</span>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                        {t.libraryState}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-gutter-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            {section === 'charts' ? 'Station Airplay Charts (7d)' : 'Discovered Tracks'}
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {section === 'charts'
              ? 'Ranked new-release airplay (release age ≤ 90d) eligible for automatic FLAC acquisition'
              : 'All discovered recordings with MusicBrainz canonical IDs and library status'}
          </p>
        </div>

        {section === 'tracks' && (
          <div className="flex items-center gap-1 p-1 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex-wrap">
            {(['All', 'In Library', 'Qualifying', 'Downloading', 'Review'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStateFilter(tab)}
                className={`px-gutter-sm py-gutter-xs rounded-xs font-label text-label-md transition-colors whitespace-nowrap ${
                  stateFilter === tab
                    ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        )}
      </div>

      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-DEFAULT overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/60 dark:bg-dark-surface-container-low/60">
              <tr>
                <th className="py-gutter-sm px-gutter-lg font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  #
                </th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Track
                </th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Stations
                </th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                  Plays (7d)
                </th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Status
                </th>
                <th className="py-gutter-sm px-gutter-lg font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {filteredTracks.map((track) => (
                <tr
                  key={track.id}
                  onClick={() => onSelectTrack(track.id)}
                  className="hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low cursor-pointer transition-colors"
                >
                  <td className="py-gutter-sm px-gutter-lg font-mono text-mono-sm tabular-nums whitespace-nowrap">
                    {track.rank}{' '}
                    <span
                      className={
                        track.rankDelta.startsWith('▲') || track.rankDelta === 'NEW'
                          ? 'text-light-success dark:text-dark-success'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }
                    >
                      {track.rankDelta}
                    </span>
                  </td>
                  <td className="py-gutter-sm px-gutter-md">
                    <div className="flex items-center gap-gutter-md">
                      <AlbumCover
                        src={track.artUrl}
                        alt={`${track.album} cover`}
                        accent={track.coverAccent}
                        title={track.title}
                        className="w-9 h-9 rounded-xs"
                      />
                      <div>
                        <div className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                          {track.title}
                        </div>
                        <div className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {track.artist} · {track.album}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm text-light-primary dark:text-dark-primary">
                    {track.stations.join(', ')}
                  </td>
                  <td className="py-gutter-sm px-gutter-md font-mono text-mono-md tabular-nums text-right">
                    {track.plays7d}
                  </td>
                  <td className="py-gutter-sm px-gutter-md whitespace-nowrap">
                    <span
                      className={`inline-flex px-gutter-sm py-0.5 rounded-full font-label text-label-sm ${
                        track.libraryState === 'In Library'
                          ? 'bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container'
                          : track.libraryState === 'Review'
                          ? 'bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container'
                          : track.libraryState === 'Downloading' || track.libraryState === 'Searching'
                          ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                          : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface'
                      }`}
                    >
                      {track.libraryState}
                    </span>
                  </td>
                  <td
                    className="py-gutter-sm px-gutter-lg text-right whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {track.libraryState === 'Qualifying' ? (
                      <button
                        type="button"
                        onClick={() => onQueueTrack(track)}
                        className="px-gutter-sm py-gutter-xs rounded-xs bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm hover:opacity-90"
                      >
                        Queue Now
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onSelectTrack(track.id)}
                        className="px-gutter-sm py-gutter-xs rounded-xs border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm hover:border-light-primary dark:hover:border-dark-primary"
                      >
                        Inspect
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
