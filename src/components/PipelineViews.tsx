import React, { useState } from 'react';
import { CheckCircle2, RefreshCw, XCircle } from 'lucide-react';
import { ImportRecord, NavSectionId, PipelineJob, ReviewItem } from '../types/aircheck';
import { AlbumCover } from './AlbumCover';

interface PipelineViewsProps {
  section: Extract<NavSectionId, 'pipeline' | 'downloads' | 'review-queue' | 'import-history'>;
  jobs: PipelineJob[];
  reviews: ReviewItem[];
  imports: ImportRecord[];
  searchQuery: string;
  onSwitchPeer: (jobId: string) => void;
  onCompleteDownload: (jobId: string) => void;
  onApproveReview: (reviewId: string) => void;
  onRejectReview: (reviewId: string) => void;
  onSelectTrack: (trackId: string) => void;
}

export const PipelineViews: React.FC<PipelineViewsProps> = ({
  section,
  jobs,
  reviews,
  imports,
  searchQuery,
  onSwitchPeer,
  onCompleteDownload,
  onApproveReview,
  onRejectReview,
  onSelectTrack,
}) => {
  const [stageFilter, setStageFilter] = useState<string>('All');

  if (section === 'review-queue') {
    const filteredReviews = reviews.filter((r) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return r.title.toLowerCase().includes(q) || r.artist.toLowerCase().includes(q);
    });

    return (
      <div className="flex flex-col gap-gutter-xl">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Review Queue
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Downloads flagged for duration mismatch or acoustic metadata verification before Navidrome import
            </p>
          </div>
          <span className="font-mono text-mono-sm text-light-warning dark:text-dark-warning tabular-nums">
            {filteredReviews.length} pending
          </span>
        </div>

        {filteredReviews.length === 0 ? (
          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-DEFAULT p-gutter-xl text-center">
            <p className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              Review queue is clear
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              All flagged acquisitions have been verified or re-queued.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-gutter-md">
            {filteredReviews.map((item) => (
              <article
                key={item.id}
                className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-DEFAULT p-gutter-lg flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg"
              >
                <div className="flex items-start gap-gutter-md min-w-0">
                  <AlbumCover
                    src={item.artUrl}
                    alt={`${item.album} cover`}
                    accent={item.coverAccent}
                    title={item.title}
                    className="w-14 h-14 rounded-sm"
                  />
                  <div className="min-w-0 flex flex-col gap-gutter-xs">
                    <div className="flex items-center gap-gutter-sm flex-wrap">
                      <button
                        type="button"
                        onClick={() => onSelectTrack(item.trackId)}
                        className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface hover:underline text-left"
                      >
                        {item.title} — {item.artist}
                      </button>
                      <span className="px-gutter-sm py-0.5 rounded-full bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container font-label text-label-sm">
                        {item.issueType}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {item.details}
                    </p>
                    <div className="flex items-center gap-gutter-lg font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant flex-wrap tabular-nums">
                      <span>Expected: {item.expectedDuration}</span>
                      <span>File: {item.actualDuration}</span>
                      <span>Confidence: {item.confidence}%</span>
                      <span>
                        {item.format} ({item.fileSize})
                      </span>
                      <span>Auto-reject in {item.timeoutRemaining}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-gutter-sm shrink-0">
                  <button
                    type="button"
                    onClick={() => onRejectReview(item.id)}
                    className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-sm border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:border-light-error dark:hover:border-dark-error whitespace-nowrap"
                  >
                    <XCircle className="w-4 h-4 text-light-error dark:text-dark-error" aria-hidden="true" />
                    <span>Reject &amp; Re-queue</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onApproveReview(item.id)}
                    className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:opacity-90 whitespace-nowrap"
                  >
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>Approve &amp; Import</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (section === 'import-history') {
    const filteredImports = imports.filter((imp) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return imp.title.toLowerCase().includes(q) || imp.artist.toLowerCase().includes(q);
    });

    return (
      <div className="flex flex-col gap-gutter-xl">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            Import History
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Verified lossless acquisitions tagged, moved to storage, and indexed in Navidrome
          </p>
        </div>

        <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-DEFAULT overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/60 dark:bg-dark-surface-container-low/60">
                <tr>
                  <th className="py-gutter-sm px-gutter-lg font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Track
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Format
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Source
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Navidrome ID
                  </th>
                  <th className="py-gutter-sm px-gutter-lg font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                    Imported
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {filteredImports.map((imp) => (
                  <tr key={imp.id} className="hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low">
                    <td className="py-gutter-sm px-gutter-lg">
                      <div className="font-label text-label-lg">{imp.title}</div>
                      <div className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {imp.artist} · {imp.album}
                      </div>
                    </td>
                    <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm">{imp.format}</td>
                    <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm">{imp.source}</td>
                    <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm text-light-primary dark:text-dark-primary">
                      {imp.navidromeId}
                    </td>
                    <td className="py-gutter-sm px-gutter-lg font-mono text-mono-sm text-right text-light-success dark:text-dark-success">
                      {imp.importedAgo}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    );
  }

  const visibleJobs = jobs.filter((j) => {
    if (section === 'downloads' && j.stage !== 'Downloading' && j.stage !== 'Searching') return false;
    if (section === 'pipeline' && stageFilter !== 'All' && j.stage !== stageFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return j.title.toLowerCase().includes(q) || j.artist.toLowerCase().includes(q);
  });

  return (
    <div className="flex flex-col gap-gutter-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            {section === 'downloads' ? 'Active Downloads' : 'Acquisition Pipeline'}
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {section === 'downloads'
              ? 'Live slskd peer-to-peer and torrent transfer queue'
              : 'Automated job progression from search to Navidrome verification'}
          </p>
        </div>

        {section === 'pipeline' && (
          <div className="flex items-center gap-1 p-1 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex-wrap">
            {(['All', 'Searching', 'Downloading', 'Review', 'Imported'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStageFilter(tab)}
                className={`px-gutter-sm py-gutter-xs rounded-xs font-label text-label-md transition-colors whitespace-nowrap ${
                  stageFilter === tab
                    ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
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
                  Track
                </th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Stage
                </th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Source / Peer
                </th>
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Progress
                </th>
                <th className="py-gutter-sm px-gutter-lg font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {visibleJobs.map((job) => (
                <tr key={job.id} className="hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low">
                  <td className="py-gutter-md px-gutter-lg">
                    <button
                      type="button"
                      onClick={() => onSelectTrack(job.trackId)}
                      className="text-left hover:underline font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                    >
                      {job.title}
                    </button>
                    <div className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {job.artist} · {job.format}
                    </div>
                    {job.stalled && job.stalledNote && (
                      <div className="mt-1 font-mono text-mono-sm text-light-error dark:text-dark-error">
                        {job.stalledNote}
                      </div>
                    )}
                  </td>
                  <td className="py-gutter-md px-gutter-md whitespace-nowrap">
                    <span
                      className={`inline-flex px-gutter-sm py-0.5 rounded-full font-label text-label-sm ${
                        job.stalled
                          ? 'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container'
                          : job.stage === 'Imported'
                          ? 'bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container'
                          : job.stage === 'Review'
                          ? 'bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container'
                          : 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                      }`}
                    >
                      {job.stalled ? 'Stalled' : job.stage}
                    </span>
                  </td>
                  <td className="py-gutter-md px-gutter-md font-mono text-mono-sm">
                    <div>
                      {job.source} · {job.peerName}
                    </div>
                    <div className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {job.speed} · {job.queuedAgo}
                    </div>
                  </td>
                  <td className="py-gutter-md px-gutter-md min-w-[140px]">
                    <div className="flex items-center gap-gutter-sm">
                      <div className="flex-1 h-2 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            job.stalled
                              ? 'bg-light-error dark:bg-dark-error'
                              : job.stage === 'Imported'
                              ? 'bg-light-success dark:bg-dark-success'
                              : 'bg-light-primary dark:bg-dark-primary'
                          }`}
                          style={{ width: `${job.progress}%` }}
                        />
                      </div>
                      <span className="font-mono text-mono-sm tabular-nums w-9 text-right">
                        {job.progress}%
                      </span>
                    </div>
                  </td>
                  <td className="py-gutter-md px-gutter-lg text-right whitespace-nowrap">
                    {job.stalled ? (
                      <button
                        type="button"
                        onClick={() => onSwitchPeer(job.id)}
                        className="inline-flex items-center gap-1 px-gutter-sm py-gutter-xs rounded-xs bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm hover:opacity-90"
                      >
                        <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Switch Peer ({job.alternativePeers})</span>
                      </button>
                    ) : job.stage === 'Downloading' ? (
                      <button
                        type="button"
                        onClick={() => onCompleteDownload(job.id)}
                        className="px-gutter-sm py-gutter-xs rounded-xs border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm hover:border-light-primary dark:hover:border-dark-primary"
                      >
                        Verify Import
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onSelectTrack(job.trackId)}
                        className="px-gutter-sm py-gutter-xs rounded-xs border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm hover:border-light-primary dark:hover:border-dark-primary"
                      >
                        Details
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
