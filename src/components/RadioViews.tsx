import React, { useState } from 'react';
import { Pause, Play, Plus, RefreshCw } from 'lucide-react';
import { ActivityEvent, Station } from '../types/aircheck';
import { AlbumCover } from './AlbumCover';

interface StationsViewProps {
  stations: Station[];
  searchQuery: string;
  onPollStation: (id: string) => void;
  onTogglePause: (id: string) => void;
  onOpenAddModal: () => void;
}

export const StationsView: React.FC<StationsViewProps> = ({
  stations,
  searchQuery,
  onPollStation,
  onTogglePause,
  onOpenAddModal,
}) => {
  const [filter, setFilter] = useState<'all' | 'healthy' | 'stale' | 'paused'>('all');

  const filtered = stations.filter((s) => {
    if (filter !== 'all' && s.status !== filter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      s.callSign.toLowerCase().includes(q) ||
      s.name.toLowerCase().includes(q) ||
      s.region.toLowerCase().includes(q) ||
      s.genre.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex flex-col gap-gutter-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            Station Directory
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Monitored terrestrial and internet radio streams feeding the qualification engine
          </p>
        </div>

        <div className="flex items-center gap-gutter-sm flex-wrap">
          <div className="flex items-center gap-1 p-1 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
            {(['all', 'healthy', 'stale', 'paused'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-gutter-sm py-gutter-xs rounded-xs font-label text-label-md capitalize transition-colors whitespace-nowrap ${
                  filter === tab
                    ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:opacity-90 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Station</span>
          </button>
        </div>
      </div>

      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-DEFAULT overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-gutter-xl text-center text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            No stations match the current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/60 dark:bg-dark-surface-container-low/60">
                <tr>
                  <th className="py-gutter-sm px-gutter-lg font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Station
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Feed Type
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Status
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Last Poll
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                    Plays (24h)
                  </th>
                  <th className="py-gutter-sm px-gutter-lg font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {filtered.map((station) => (
                  <tr
                    key={station.id}
                    className="hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors"
                  >
                    <td className="py-gutter-md px-gutter-lg">
                      <div className="flex items-center gap-gutter-sm">
                        <span className="font-mono text-mono-sm font-medium text-light-primary dark:text-dark-primary">
                          {station.callSign}
                        </span>
                        <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                          {station.name}
                        </span>
                      </div>
                      <div className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {station.region} · {station.genre}
                      </div>
                      {station.errorNote && (
                        <div className="mt-1 font-mono text-mono-sm text-light-error dark:text-dark-error">
                          {station.errorNote}
                        </div>
                      )}
                    </td>
                    <td className="py-gutter-md px-gutter-md font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                      {station.feedType} · {station.pollInterval}
                    </td>
                    <td className="py-gutter-md px-gutter-md whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-gutter-sm py-0.5 rounded-full font-label text-label-sm ${
                          station.status === 'healthy'
                            ? 'bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container'
                            : station.status === 'stale'
                            ? 'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container'
                            : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant'
                        }`}
                      >
                        {station.status === 'healthy'
                          ? 'Healthy'
                          : station.status === 'stale'
                          ? 'Stale (429)'
                          : 'Paused'}
                      </span>
                    </td>
                    <td className="py-gutter-md px-gutter-md font-mono text-mono-sm tabular-nums whitespace-nowrap">
                      {station.lastPollAgo}
                    </td>
                    <td className="py-gutter-md px-gutter-md font-mono text-mono-md tabular-nums text-right">
                      {station.plays24h}
                    </td>
                    <td className="py-gutter-md px-gutter-lg text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-gutter-xs">
                        <button
                          type="button"
                          onClick={() => onPollStation(station.id)}
                          className="inline-flex items-center gap-1 px-gutter-sm py-gutter-xs rounded-xs bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm hover:border-light-primary dark:hover:border-dark-primary"
                        >
                          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{station.status === 'stale' ? 'Reset Backoff' : 'Poll'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onTogglePause(station.id)}
                          aria-label={station.status === 'paused' ? 'Resume station' : 'Pause station'}
                          className="p-gutter-xs rounded-xs border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low"
                        >
                          {station.status === 'paused' ? (
                            <Play className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

interface LiveActivityViewProps {
  mode: 'live-activity' | 'play-history';
  activities: ActivityEvent[];
  searchQuery: string;
  sseConnected: boolean;
  onToggleSse: () => void;
  onSimulatePlay: () => void;
  onSelectTrack: (trackId: string) => void;
}

export const LiveActivityView: React.FC<LiveActivityViewProps> = ({
  mode,
  activities,
  searchQuery,
  sseConnected,
  onToggleSse,
  onSimulatePlay,
  onSelectTrack,
}) => {
  const [stationFilter, setStationFilter] = useState<string>('ALL');
  const stationCodes = ['ALL', ...Array.from(new Set(activities.map((a) => a.stationCode)))];

  const filtered = activities.filter((a) => {
    if (stationFilter !== 'ALL' && a.stationCode !== stationFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      a.title.toLowerCase().includes(q) ||
      a.artist.toLowerCase().includes(q) ||
      a.stationCode.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex flex-col gap-gutter-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            {mode === 'live-activity' ? 'Live Station Activity' : 'Play History Log'}
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {mode === 'live-activity'
              ? 'Real-time Server-Sent Events stream of station spins and qualification status'
              : 'Chronological ledger of reported airplay events across all monitored stations'}
          </p>
        </div>

        <div className="flex items-center gap-gutter-sm flex-wrap">
          <button
            type="button"
            onClick={onToggleSse}
            className="px-gutter-md py-gutter-sm rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest font-label text-label-md hover:border-light-primary dark:hover:border-dark-primary whitespace-nowrap"
          >
            {sseConnected ? 'Pause SSE Stream' : 'Resume SSE Stream'}
          </button>
          <button
            type="button"
            onClick={onSimulatePlay}
            className="px-gutter-md py-gutter-sm rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:opacity-90 whitespace-nowrap"
          >
            Poll Stations Now
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1 p-1 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant self-start flex-wrap">
        {stationCodes.map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => setStationFilter(code)}
            className={`px-gutter-sm py-gutter-xs rounded-xs font-mono text-mono-sm transition-colors whitespace-nowrap ${
              stationFilter === code
                ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            {code}
          </button>
        ))}
      </div>

      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-DEFAULT p-gutter-lg divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
        {filtered.map((act) => (
          <button
            key={act.id}
            type="button"
            onClick={() => onSelectTrack(act.trackId)}
            className="w-full text-left py-gutter-sm px-gutter-xs flex items-center justify-between gap-gutter-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low rounded-xs transition-colors"
          >
            <div className="flex items-center gap-gutter-md min-w-0">
              <AlbumCover
                src={act.artUrl}
                alt={`${act.album} cover`}
                accent={act.coverAccent}
                title={act.title}
                className="w-11 h-11 rounded-xs"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-gutter-sm">
                  <span className="font-mono text-mono-sm font-medium text-light-primary dark:text-dark-primary">
                    {act.stationCode}
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {act.stationName} · {act.timestampLabel}
                  </span>
                </div>
                <p className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">
                  {act.title} — {act.artist}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                  {act.album}
                </p>
              </div>
            </div>

            <span
              className={`shrink-0 inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${
                act.badgeTone === 'success'
                  ? 'bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container'
                  : act.badgeTone === 'primary'
                  ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-mono tabular-nums'
                  : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-mono tabular-nums'
              }`}
            >
              {act.badgeText}
            </span>
          </button>
        ))}
      </section>
    </div>
  );
};
