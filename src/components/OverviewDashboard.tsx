import React from 'react';
import {
  Activity,
  AlertTriangle,
  Disc3,
  Download,
  Radio,
  Sparkles,
} from 'lucide-react';
import {
  ActivityEvent,
  AttentionItem,
  NavSectionId,
  PipelineJob,
  ReviewItem,
  Station,
  TrackItem,
} from '../types/aircheck';
import { AlbumCover } from './AlbumCover';

interface OverviewDashboardProps {
  stations: Station[];
  tracks: TrackItem[];
  activities: ActivityEvent[];
  attentionItems: AttentionItem[];
  pipelineJobs: PipelineJob[];
  reviews: ReviewItem[];
  playsToday: number;
  imported24hCount: number;
  onNavigate: (section: NavSectionId) => void;
  onSelectTrack: (trackId: string) => void;
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  stations,
  tracks,
  activities,
  attentionItems,
  pipelineJobs,
  reviews,
  playsToday,
  imported24hCount,
  onNavigate,
  onSelectTrack,
}) => {
  const totalStations = Math.max(18, stations.length + 6);
  const staleCount = stations.filter((s) => s.status === 'stale').length;
  const healthyStations = totalStations - staleCount;

  const qualifyingCount = 34 + Math.max(0, tracks.filter((t) => t.libraryState === 'Qualifying').length - 1);
  const searchingCount = 5 + Math.max(0, pipelineJobs.filter((j) => j.stage === 'Searching').length - 1);
  const downloadingJobs = pipelineJobs.filter((j) => j.stage === 'Downloading');
  const downloadingCount = Math.max(downloadingJobs.length, 4);
  const stalledCount = downloadingJobs.filter((j) => j.stalled).length;
  const activeJobsCount = searchingCount + downloadingCount + reviews.length;

  const attentionCount = reviews.length + staleCount + stalledCount;

  const trendingTracks = [...tracks]
    .filter((t) => t.libraryState !== 'Excluded')
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 4);

  const getBadgeStyle = (tone: ActivityEvent['badgeTone']) => {
    switch (tone) {
      case 'success':
        return 'bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container';
      case 'primary':
        return 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-mono tabular-nums';
      case 'warning':
        return 'bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container';
      default:
        return 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-mono tabular-nums';
    }
  };

  const getLibraryPill = (state: TrackItem['libraryState']) => {
    switch (state) {
      case 'In Library':
        return {
          label: 'Verified',
          cls: 'bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container',
        };
      case 'Review':
        return {
          label: 'Review',
          cls: 'bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container',
        };
      case 'Downloading':
      case 'Searching':
        return {
          label: 'Acquiring',
          cls: 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container',
        };
      default:
        return {
          label: 'Missing',
          cls: 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface',
        };
    }
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* KPI Row */}
      <section aria-label="System metrics" className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-gutter-md">
        <button
          type="button"
          onClick={() => onNavigate('stations')}
          className="text-left bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-DEFAULT p-gutter-lg flex flex-col gap-gutter-xs hover:border-light-primary dark:hover:border-dark-primary transition-colors"
        >
          <div className="flex items-center justify-between w-full">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Stations
            </span>
            <Radio className="w-4 h-4 text-light-primary dark:text-dark-primary" aria-hidden="true" />
          </div>
          <div className="flex items-baseline gap-gutter-sm">
            <span className="font-headline text-headline-md tabular-nums">
              {healthyStations} / {totalStations}
            </span>
            <span
              className={`font-mono text-mono-sm ${
                staleCount > 0
                  ? 'text-light-warning dark:text-dark-warning'
                  : 'text-light-success dark:text-dark-success'
              }`}
            >
              {staleCount > 0 ? `${staleCount} stale` : 'all live'}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('live-activity')}
          className="text-left bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-DEFAULT p-gutter-lg flex flex-col gap-gutter-xs hover:border-light-primary dark:hover:border-dark-primary transition-colors"
        >
          <div className="flex items-center justify-between w-full">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Plays Today
            </span>
            <Activity className="w-4 h-4 text-light-secondary dark:text-dark-secondary" aria-hidden="true" />
          </div>
          <div className="flex items-baseline gap-gutter-sm">
            <span className="font-headline text-headline-md tabular-nums">
              {playsToday.toLocaleString()}
            </span>
            <span className="font-mono text-mono-sm text-light-success dark:text-dark-success">+8.4%</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('coverage')}
          className="text-left bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-DEFAULT p-gutter-lg flex flex-col gap-gutter-xs hover:border-light-primary dark:hover:border-dark-primary transition-colors"
        >
          <div className="flex items-center justify-between w-full">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Library Coverage
            </span>
            <Disc3 className="w-4 h-4 text-light-secondary dark:text-dark-secondary" aria-hidden="true" />
          </div>
          <div className="flex items-baseline gap-gutter-sm">
            <span className="font-headline text-headline-md tabular-nums">78.4%</span>
            <span className="font-mono text-mono-sm text-light-success dark:text-dark-success">+2.1%</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('tracks')}
          className="text-left bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-DEFAULT p-gutter-lg flex flex-col gap-gutter-xs hover:border-light-primary dark:hover:border-dark-primary transition-colors"
        >
          <div className="flex items-center justify-between w-full">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Qualifying
            </span>
            <Sparkles className="w-4 h-4 text-light-primary dark:text-dark-primary" aria-hidden="true" />
          </div>
          <div className="flex items-baseline gap-gutter-sm">
            <span className="font-headline text-headline-md tabular-nums">{qualifyingCount}</span>
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              4/5 plays
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('pipeline')}
          className="text-left bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-DEFAULT p-gutter-lg flex flex-col gap-gutter-xs hover:border-light-primary dark:hover:border-dark-primary transition-colors"
        >
          <div className="flex items-center justify-between w-full">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Active Jobs
            </span>
            <Download className="w-4 h-4 text-light-primary dark:text-dark-primary" aria-hidden="true" />
          </div>
          <div className="flex items-baseline gap-gutter-sm">
            <span className="font-headline text-headline-md tabular-nums">{activeJobsCount}</span>
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              4.2 MB/s
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('review-queue')}
          className="text-left bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-DEFAULT p-gutter-lg flex flex-col gap-gutter-xs hover:border-light-primary dark:hover:border-dark-primary transition-colors"
        >
          <div className="flex items-center justify-between w-full">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Needs Attention
            </span>
            <AlertTriangle className="w-4 h-4 text-light-warning dark:text-dark-warning" aria-hidden="true" />
          </div>
          <div className="flex items-baseline gap-gutter-sm">
            <span className="font-headline text-headline-md tabular-nums text-light-warning dark:text-dark-warning">
              {attentionCount}
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {reviews.length} reviews
            </span>
          </div>
        </button>
      </section>

      {/* Needs Attention + Pipeline Summary */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-xl">
        {/* Needs Attention */}
        <section className="xl:col-span-5 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-DEFAULT p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              Needs Attention
            </h2>
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {attentionCount} actionable {attentionCount === 1 ? 'item' : 'items'}
            </span>
          </div>

          {attentionItems.length === 0 ? (
            <div className="py-gutter-xl text-center text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              All feeds, transfers, and metadata checks are healthy.
            </div>
          ) : (
            <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {attentionItems.map((item) => (
                <div key={item.id} className="py-gutter-sm flex items-start justify-between gap-gutter-md">
                  <div className="flex items-start gap-gutter-sm">
                    <span
                      className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                        item.severity === 'warning'
                          ? 'bg-light-warning dark:bg-dark-warning'
                          : 'bg-light-error dark:bg-dark-error'
                      }`}
                    />
                    <div>
                      <p className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                        {item.title}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.actionTarget)}
                    className="shrink-0 px-gutter-sm py-gutter-xs rounded-xs bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary transition-colors whitespace-nowrap"
                  >
                    {item.actionLabel}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Acquisition Pipeline Summary */}
        <section className="xl:col-span-7 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-DEFAULT p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-md">
            <div>
              <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                Acquisition Pipeline
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                End-to-end automated flow from radio qualification to Navidrome verification
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('pipeline')}
              className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap shrink-0"
            >
              Open Pipeline →
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-gutter-sm">
            <button
              type="button"
              onClick={() => onNavigate('tracks')}
              className="text-left p-gutter-md rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary transition-colors"
            >
              <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Qualifying
              </div>
              <div className="font-headline text-headline-md tabular-nums mt-gutter-xs">{qualifyingCount}</div>
              <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                4/5 plays
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('pipeline')}
              className="text-left p-gutter-md rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary transition-colors"
            >
              <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Searching
              </div>
              <div className="font-headline text-headline-md tabular-nums mt-gutter-xs">{searchingCount}</div>
              <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                slskd / tor
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('downloads')}
              className="text-left p-gutter-md rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary transition-colors"
            >
              <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Downloading
              </div>
              <div className="font-headline text-headline-md tabular-nums text-light-primary dark:text-dark-primary mt-gutter-xs">
                {downloadingCount}
              </div>
              <div
                className={`font-mono text-mono-sm ${
                  stalledCount > 0
                    ? 'text-light-error dark:text-dark-error'
                    : 'text-light-success dark:text-dark-success'
                }`}
              >
                {stalledCount} stalled
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('review-queue')}
              className="text-left p-gutter-md rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary transition-colors"
            >
              <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Review
              </div>
              <div className="font-headline text-headline-md tabular-nums text-light-warning dark:text-dark-warning mt-gutter-xs">
                {reviews.length}
              </div>
              <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                8h timeout
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('import-history')}
              className="text-left p-gutter-md rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary transition-colors"
            >
              <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Imported 24h
              </div>
              <div className="font-headline text-headline-md tabular-nums text-light-success dark:text-dark-success mt-gutter-xs">
                {imported24hCount}
              </div>
              <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                100% FLAC
              </div>
            </button>
          </div>

          <div className="flex items-center justify-between text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
            <span>
              Median discovery-to-library time:{' '}
              <strong className="font-mono text-light-on-surface dark:text-dark-on-surface">14m 20s</strong>
            </span>
            <span className="font-mono text-mono-sm">slskd 82% · Torrent 18%</span>
          </div>
        </section>
      </div>

      {/* Live Station Activity + Trending Music */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-xl">
        {/* Live Station Activity */}
        <section className="xl:col-span-6 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-DEFAULT p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-gutter-sm">
              <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                Live Station Activity
              </h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-sm">
                SSE Live
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('live-activity')}
              className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap"
            >
              Full Feed →
            </button>
          </div>

          <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {activities.slice(0, 4).map((act) => (
              <button
                key={act.id}
                type="button"
                onClick={() => onSelectTrack(act.trackId)}
                className="w-full text-left py-gutter-sm flex items-center justify-between gap-gutter-md cursor-pointer hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low px-gutter-xs rounded-xs transition-colors"
              >
                <div className="flex items-center gap-gutter-md min-w-0">
                  <AlbumCover
                    src={act.artUrl}
                    alt={`${act.album} album art`}
                    accent={act.coverAccent}
                    title={act.title}
                    className="w-10 h-10 rounded-xs"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="font-mono text-mono-sm font-medium text-light-primary dark:text-dark-primary">
                        {act.stationCode}
                      </span>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {act.timestampLabel}
                      </span>
                    </div>
                    <p className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">
                      {act.title} — {act.artist}
                    </p>
                  </div>
                </div>
                <span
                  className={`shrink-0 inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${getBadgeStyle(
                    act.badgeTone
                  )}`}
                >
                  {act.badgeText}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Trending Music */}
        <section className="xl:col-span-6 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-DEFAULT p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              Trending Across Stations (7d)
            </h2>
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Release age ≤ 90d
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="border-b border-light-outline-variant dark:border-dark-outline-variant">
                <tr>
                  <th scope="col" className="py-gutter-xs pr-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    #
                  </th>
                  <th scope="col" className="py-gutter-xs pr-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Track
                  </th>
                  <th scope="col" className="py-gutter-xs px-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Plays
                  </th>
                  <th scope="col" className="py-gutter-xs px-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Stations
                  </th>
                  <th scope="col" className="py-gutter-xs pl-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                    Library
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {trendingTracks.map((track) => {
                  const pill = getLibraryPill(track.libraryState);
                  return (
                    <tr
                      key={track.id}
                      onClick={() => onSelectTrack(track.id)}
                      className="hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low cursor-pointer transition-colors"
                    >
                      <td className="py-gutter-sm pr-gutter-sm font-mono text-mono-sm tabular-nums whitespace-nowrap">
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
                      <td className="py-gutter-sm pr-gutter-sm">
                        <div className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                          {track.title}
                        </div>
                        <div className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {track.artist}
                        </div>
                      </td>
                      <td className="py-gutter-sm px-gutter-sm font-mono text-mono-md tabular-nums">
                        {track.plays7d}
                      </td>
                      <td className="py-gutter-sm px-gutter-sm font-mono text-mono-md tabular-nums">
                        {track.stations.length}
                      </td>
                      <td className="py-gutter-sm pl-gutter-sm text-right">
                        <span
                          className={`inline-flex px-gutter-sm py-0.5 rounded-full font-label text-label-sm ${pill.cls}`}
                        >
                          {pill.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
