import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  ClipboardCheck,
  Disc3,
  Download,
  FolderCheck,
  GitBranch,
  History,
  LayoutDashboard,
  ListMusic,
  Moon,
  Music,
  Plug,
  Plus,
  Radio,
  Search,
  Sun,
  TowerControl,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  INITIAL_ACTIVITY,
  INITIAL_IMPORTS,
  INITIAL_INTEGRATIONS,
  INITIAL_PIPELINE_JOBS,
  INITIAL_PLAYLISTS,
  INITIAL_REVIEWS,
  INITIAL_STATIONS,
  INITIAL_TRACKS,
} from './data/aircheckData';
import {
  ActivityEvent,
  AttentionItem,
  ImportRecord,
  IntegrationService,
  NavSectionId,
  PipelineJob,
  PlaylistSync,
  ReviewItem,
  Station,
  TrackItem,
} from './types/aircheck';
import { OverviewDashboard } from './components/OverviewDashboard';
import { LiveActivityView, StationsView } from './components/RadioViews';
import { DiscoveryViews } from './components/DiscoveryViews';
import { PipelineViews } from './components/PipelineViews';
import { LibrarySystemViews } from './components/LibrarySystemViews';
import { TrackDrawer } from './components/TrackDrawer';
import { AddStationModal } from './components/AddStationModal';

const SECTION_TITLES: Record<NavSectionId, string> = {
  overview: 'Overview',
  stations: 'Stations',
  'live-activity': 'Live Activity',
  'play-history': 'Play History',
  charts: 'Charts',
  analytics: 'Analytics',
  artists: 'Artists',
  tracks: 'Tracks',
  pipeline: 'Pipeline',
  downloads: 'Downloads',
  'review-queue': 'Review Queue',
  'import-history': 'Import History',
  coverage: 'Coverage',
  playlists: 'Playlists',
  integrations: 'Integrations',
};

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('aircheck-theme') === 'dark';
  });

  const [activeSection, setActiveSection] = useState<NavSectionId>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);
  const [addStationOpen, setAddStationOpen] = useState(false);

  const [stations, setStations] = useState<Station[]>(INITIAL_STATIONS);
  const [tracks, setTracks] = useState<TrackItem[]>(INITIAL_TRACKS);
  const [activities, setActivities] = useState<ActivityEvent[]>(INITIAL_ACTIVITY);
  const [pipelineJobs, setPipelineJobs] = useState<PipelineJob[]>(INITIAL_PIPELINE_JOBS);
  const [reviews, setReviews] = useState<ReviewItem[]>(INITIAL_REVIEWS);
  const [imports, setImports] = useState<ImportRecord[]>(INITIAL_IMPORTS);
  const [playlists, setPlaylists] = useState<PlaylistSync[]>(INITIAL_PLAYLISTS);
  const [integrations, setIntegrations] = useState<IntegrationService[]>(INITIAL_INTEGRATIONS);

  const [playsToday, setPlaysToday] = useState(2841);
  const [imported24hCount, setImported24hCount] = useState(19);
  const [sseConnected, setSseConnected] = useState(true);
  const [secondsAgo, setSecondsAgo] = useState(14);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('aircheck-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsAgo((prev) => (prev >= 59 ? 1 : prev + 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((current) => (current === msg ? null : current));
    }, 3200);
  };

  // Derive Needs Attention items dynamically from live system state
  const attentionItems = useMemo<AttentionItem[]>(() => {
    const list: AttentionItem[] = [];
    if (reviews.length > 0) {
      const firstTitle = reviews[0].title;
      const remaining = reviews.length - 1;
      list.push({
        id: 'att-reviews',
        severity: 'warning',
        title: `${reviews.length} Download${reviews.length === 1 ? '' : 's'} Awaiting Review`,
        description:
          remaining > 0
            ? `Duration mismatch on ${firstTitle} + ${remaining} metadata check${remaining === 1 ? '' : 's'}`
            : `Pending verification on ${firstTitle}`,
        actionLabel: 'Review',
        actionTarget: 'review-queue',
      });
    }

    stations
      .filter((s) => s.status === 'stale')
      .forEach((s) => {
        list.push({
          id: `att-station-${s.id}`,
          severity: 'error',
          title: `${s.callSign} Feed Stale (${s.lastPollAgo.replace(' ago', '')})`,
          description: s.errorNote ?? 'Upstream feed returned an error; polling backed off.',
          actionLabel: 'Inspect',
          actionTarget: 'stations',
          relatedId: s.id,
        });
      });

    pipelineJobs
      .filter((j) => j.stalled)
      .forEach((j) => {
        list.push({
          id: `att-job-${j.id}`,
          severity: 'error',
          title: `Stalled Soulseek Transfer — ${j.title}`,
          description: j.stalledNote ?? `Peer stalled; ${j.alternativePeers} alternative peers found.`,
          actionLabel: 'Switch Peer',
          actionTarget: 'pipeline',
          relatedId: j.id,
        });
      });

    return list;
  }, [reviews, stations, pipelineJobs]);

  const selectedTrack = useMemo(
    () => tracks.find((t) => t.id === selectedTrackId) ?? null,
    [tracks, selectedTrackId]
  );

  // Instant search results when typing in top bar on Overview
  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return tracks.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.mbid.toLowerCase().includes(q) ||
        t.stations.some((s) => s.toLowerCase().includes(q))
    );
  }, [searchQuery, tracks]);

  const handleAddStation = (station: Station) => {
    setStations((prev) => [station, ...prev]);
    setSecondsAgo(0);
    showToast(`Added ${station.callSign} (${station.name}) to directory.`);
  };

  const handlePollStation = (stationId: string) => {
    setStations((prev) =>
      prev.map((s) =>
        s.id === stationId
          ? {
              ...s,
              status: 'healthy',
              lastPollAgo: 'Just now',
              pollInterval: '30s',
              plays24h: s.plays24h + 1,
              errorNote: undefined,
            }
          : s
      )
    );
    setSecondsAgo(0);
    showToast('Station feed polled and verified healthy.');
  };

  const handleToggleStationPause = (stationId: string) => {
    setStations((prev) =>
      prev.map((s) =>
        s.id === stationId
          ? { ...s, status: s.status === 'paused' ? 'healthy' : 'paused' }
          : s
      )
    );
  };

  const handleSimulatePlay = () => {
    const sampleTrack = tracks[Math.floor(Math.random() * tracks.length)];
    const healthyStations = stations.filter((s) => s.status === 'healthy');
    const station = healthyStations[Math.floor(Math.random() * healthyStations.length)] ?? stations[0];
    const newAct: ActivityEvent = {
      id: `act-${Date.now()}`,
      stationCode: station.callSign,
      stationName: station.name,
      timestampLabel: 'Now Playing · Just now',
      kind: 'Now Playing',
      trackId: sampleTrack.id,
      title: sampleTrack.title,
      artist: sampleTrack.artist,
      album: sampleTrack.album,
      artUrl: sampleTrack.artUrl,
      coverAccent: sampleTrack.coverAccent,
      badgeText:
        sampleTrack.libraryState === 'In Library'
          ? 'In Library'
          : sampleTrack.libraryState === 'Downloading'
          ? `DL ${sampleTrack.downloadProgress ?? 50}%`
          : `${sampleTrack.plays7d}/5 plays`,
      badgeTone:
        sampleTrack.libraryState === 'In Library'
          ? 'success'
          : sampleTrack.libraryState === 'Downloading'
          ? 'primary'
          : 'neutral',
    };
    setActivities((prev) => [newAct, ...prev]);
    setPlaysToday((p) => p + 1);
    setSecondsAgo(0);
    showToast(`Detected ${sampleTrack.title} on ${station.callSign}.`);
  };

  const handleSwitchPeer = (jobId: string) => {
    setPipelineJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? {
              ...j,
              stalled: false,
              stalledNote: undefined,
              peerName: 'nordic_flac_mirror',
              speed: '2.4 MB/s',
              progress: Math.max(j.progress, 48),
            }
          : j
      )
    );
    showToast('Switched to alternate Soulseek peer (2.4 MB/s).');
  };

  const handleCompleteDownload = (jobId: string) => {
    const job = pipelineJobs.find((j) => j.id === jobId);
    if (!job) return;
    setPipelineJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? { ...j, stage: 'Imported', progress: 100, speed: 'Verified', stalled: false }
          : j
      )
    );
    setTracks((prev) =>
      prev.map((t) =>
        t.id === job.trackId
          ? {
              ...t,
              libraryState: 'In Library',
              statusDetail: `In Library — ${job.format}`,
              reason: 'Verified FLAC import indexed in Navidrome.',
            }
          : t
      )
    );
    setImports((prev) => [
      {
        id: `imp-${Date.now()}`,
        title: job.title,
        artist: job.artist,
        album: job.album,
        format: job.format,
        source: job.source,
        navidromeId: `nd-${Math.floor(90500 + Math.random() * 400)}`,
        importedAgo: 'Just now',
        verified: true,
      },
      ...prev,
    ]);
    setImported24hCount((c) => c + 1);
    showToast(`${job.title} verified and imported to Navidrome.`);
  };

  const handleApproveReview = (reviewId: string) => {
    const rev = reviews.find((r) => r.id === reviewId);
    if (!rev) return;
    setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    setTracks((prev) =>
      prev.map((t) =>
        t.id === rev.trackId
          ? {
              ...t,
              libraryState: 'In Library',
              statusDetail: `In Library — ${rev.format}`,
              reason: 'Manually approved from Review Queue and verified in Navidrome.',
            }
          : t
      )
    );
    setPipelineJobs((prev) =>
      prev.map((j) =>
        j.trackId === rev.trackId
          ? { ...j, stage: 'Imported', progress: 100, speed: 'Verified' }
          : j
      )
    );
    setImports((prev) => [
      {
        id: `imp-${Date.now()}`,
        title: rev.title,
        artist: rev.artist,
        album: rev.album,
        format: rev.format,
        source: rev.sourcePeer.includes('Torrent') ? 'Torrent' : 'slskd',
        navidromeId: `nd-${Math.floor(90500 + Math.random() * 400)}`,
        importedAgo: 'Just now',
        verified: true,
      },
      ...prev,
    ]);
    setImported24hCount((c) => c + 1);
    showToast(`Approved ${rev.title} and imported to Navidrome.`);
  };

  const handleRejectReview = (reviewId: string) => {
    const rev = reviews.find((r) => r.id === reviewId);
    if (!rev) return;
    setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    setPipelineJobs((prev) =>
      prev.map((j) =>
        j.trackId === rev.trackId
          ? {
              ...j,
              stage: 'Searching',
              progress: 12,
              speed: 'Re-querying',
              peerName: 'Alternative FLAC candidates',
            }
          : j
      )
    );
    setTracks((prev) =>
      prev.map((t) =>
        t.id === rev.trackId
          ? {
              ...t,
              libraryState: 'Searching',
              statusDetail: 'Re-queued for alternative FLAC source',
            }
          : t
      )
    );
    showToast(`Rejected ${rev.title}; re-queued search on slskd.`);
  };

  const handleQueueTrack = (track: TrackItem) => {
    const alreadyExists = pipelineJobs.some((j) => j.trackId === track.id && j.stage !== 'Imported');
    if (alreadyExists) {
      setActiveSection('pipeline');
      setSelectedTrackId(null);
      return;
    }
    const newJob: PipelineJob = {
      id: `job-${Date.now()}`,
      trackId: track.id,
      title: track.title,
      artist: track.artist,
      album: track.album,
      stage: 'Searching',
      source: 'slskd',
      peerName: 'Querying 14 indexers',
      alternativePeers: 5,
      progress: 15,
      speed: 'Searching',
      format: 'FLAC target',
      queuedAgo: 'Just now',
    };
    setPipelineJobs((prev) => [newJob, ...prev]);
    setTracks((prev) =>
      prev.map((t) =>
        t.id === track.id
          ? {
              ...t,
              libraryState: 'Searching',
              statusDetail: 'Manually queued for acquisition',
              reason: 'Queued directly from Track Lifecycle inspector.',
            }
          : t
      )
    );
    showToast(`Queued ${track.title} in acquisition pipeline.`);
  };

  const handleAcquireOrInspect = (track: TrackItem) => {
    if (track.libraryState === 'Qualifying') {
      handleQueueTrack(track);
      setSelectedTrackId(null);
      setActiveSection('pipeline');
    } else if (track.libraryState === 'Review') {
      setSelectedTrackId(null);
      setActiveSection('review-queue');
    } else {
      setSelectedTrackId(null);
      setActiveSection('pipeline');
    }
  };

  const handleExcludeTrack = (track: TrackItem) => {
    setTracks((prev) =>
      prev.map((t) =>
        t.id === track.id
          ? {
              ...t,
              libraryState: 'Excluded',
              statusDetail: 'Excluded from auto-acquisition',
            }
          : t
      )
    );
    setSelectedTrackId(null);
    showToast(`Excluded ${track.title} from automatic acquisition.`);
  };

  const handleSyncPlaylist = (playlistId: string) => {
    setPlaylists((prev) =>
      prev.map((p) => (p.id === playlistId ? { ...p, lastSyncedAgo: 'Just now' } : p))
    );
    showToast('Playlist synced with Navidrome.');
  };

  const handlePingIntegration = (integrationId: string) => {
    setIntegrations((prev) =>
      prev.map((svc) =>
        svc.id === integrationId
          ? {
              ...svc,
              status: 'Connected',
              latencyMs: Math.max(8, Math.round(svc.latencyMs * 0.7)),
            }
          : svc
      )
    );
    showToast('Integration health check passed.');
  };

  const navLinkClass = (id: NavSectionId) =>
    activeSection === id
      ? 'w-full flex items-center justify-between px-gutter-sm py-gutter-sm rounded-sm bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-lg transition-colors'
      : 'w-full flex items-center justify-between px-gutter-sm py-gutter-xs rounded-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low font-label text-label-lg transition-colors';

  const totalStationsDisplay = Math.max(18, stations.length + 6);
  const pipelineBadgeCount = 12 + Math.max(0, pipelineJobs.length - 5);
  const downloadingBadgeCount = Math.max(4, pipelineJobs.filter((j) => j.stage === 'Downloading').length);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* Persistent Sidebar */}
      <aside
        id="app-sidebar"
        className="w-full lg:w-60 shrink-0 min-h-0 lg:min-h-screen bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-b lg:border-b-0 lg:border-r border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between"
      >
        <div>
          {/* Brand Header */}
          <div className="h-14 px-gutter-lg flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant">
            <button
              type="button"
              onClick={() => setActiveSection('overview')}
              className="flex items-center gap-gutter-sm text-left"
            >
              <span className="w-7 h-7 rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center">
                <Radio className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                Aircheck
              </span>
            </button>
            <span className="font-mono text-mono-sm px-gutter-xs py-gutter-xs rounded-xs bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant">
              v2.4
            </span>
          </div>

          {/* Navigation Groups */}
          <nav className="p-gutter-md flex flex-col gap-gutter-lg" aria-label="Primary">
            <div>
              <button
                type="button"
                onClick={() => setActiveSection('overview')}
                className={navLinkClass('overview')}
              >
                <span className="flex items-center gap-gutter-sm">
                  <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                  <span>Overview</span>
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <div className="px-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider">
                Radio
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('stations')}
                className={navLinkClass('stations')}
              >
                <span className="flex items-center gap-gutter-sm">
                  <TowerControl className="w-4 h-4" aria-hidden="true" />
                  <span>Stations</span>
                </span>
                <span className="font-mono text-mono-sm tabular-nums">{totalStationsDisplay}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveSection('live-activity')}
                className={navLinkClass('live-activity')}
              >
                <span className="flex items-center gap-gutter-sm">
                  <Activity className="w-4 h-4" aria-hidden="true" />
                  <span>Live Activity</span>
                </span>
                <span
                  className={`w-2 h-2 rounded-full ${
                    sseConnected
                      ? 'bg-light-secondary dark:bg-dark-secondary'
                      : 'bg-light-outline dark:bg-dark-outline'
                  }`}
                  aria-label={sseConnected ? 'Live stream connected' : 'Live stream paused'}
                />
              </button>
              <button
                type="button"
                onClick={() => setActiveSection('play-history')}
                className={navLinkClass('play-history')}
              >
                <span className="flex items-center gap-gutter-sm">
                  <History className="w-4 h-4" aria-hidden="true" />
                  <span>Play History</span>
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <div className="px-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider">
                Discovery
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('charts')}
                className={navLinkClass('charts')}
              >
                <span className="flex items-center gap-gutter-sm">
                  <TrendingUp className="w-4 h-4" aria-hidden="true" />
                  <span>Charts</span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => setActiveSection('analytics')}
                className={navLinkClass('analytics')}
              >
                <span className="flex items-center gap-gutter-sm">
                  <BarChart3 className="w-4 h-4" aria-hidden="true" />
                  <span>Analytics</span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => setActiveSection('artists')}
                className={navLinkClass('artists')}
              >
                <span className="flex items-center gap-gutter-sm">
                  <Users className="w-4 h-4" aria-hidden="true" />
                  <span>Artists</span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => setActiveSection('tracks')}
                className={navLinkClass('tracks')}
              >
                <span className="flex items-center gap-gutter-sm">
                  <Music className="w-4 h-4" aria-hidden="true" />
                  <span>Tracks</span>
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <div className="px-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider">
                Acquisition
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('pipeline')}
                className={navLinkClass('pipeline')}
              >
                <span className="flex items-center gap-gutter-sm">
                  <GitBranch className="w-4 h-4" aria-hidden="true" />
                  <span>Pipeline</span>
                </span>
                <span className="font-mono text-mono-sm tabular-nums">{pipelineBadgeCount}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveSection('downloads')}
                className={navLinkClass('downloads')}
              >
                <span className="flex items-center gap-gutter-sm">
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Downloads</span>
                </span>
                <span className="font-mono text-mono-sm tabular-nums">{downloadingBadgeCount}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveSection('review-queue')}
                className={navLinkClass('review-queue')}
              >
                <span className="flex items-center gap-gutter-sm">
                  <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Review Queue</span>
                </span>
                <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-gutter-xs rounded-full bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container font-mono text-mono-sm tabular-nums">
                  {reviews.length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setActiveSection('import-history')}
                className={navLinkClass('import-history')}
              >
                <span className="flex items-center gap-gutter-sm">
                  <FolderCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Import History</span>
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <div className="px-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider">
                Library &amp; System
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('coverage')}
                className={navLinkClass('coverage')}
              >
                <span className="flex items-center gap-gutter-sm">
                  <Disc3 className="w-4 h-4" aria-hidden="true" />
                  <span>Coverage</span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => setActiveSection('playlists')}
                className={navLinkClass('playlists')}
              >
                <span className="flex items-center gap-gutter-sm">
                  <ListMusic className="w-4 h-4" aria-hidden="true" />
                  <span>Playlists</span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => setActiveSection('integrations')}
                className={navLinkClass('integrations')}
              >
                <span className="flex items-center gap-gutter-sm">
                  <Plug className="w-4 h-4" aria-hidden="true" />
                  <span>Integrations</span>
                </span>
              </button>
            </div>
          </nav>
        </div>

        {/* Bottom System Status */}
        <div className="p-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSseConnected((v) => !v)}
            className="flex items-center gap-gutter-sm text-left"
            title="Toggle SSE live connection"
          >
            <span
              className={`w-2 h-2 rounded-full ${
                sseConnected
                  ? 'bg-light-success dark:bg-dark-success'
                  : 'bg-light-warning dark:bg-dark-warning'
              }`}
              aria-hidden="true"
            />
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {sseConnected ? 'SSE Live · 12ms' : 'SSE Paused'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setDarkMode((prev) => !prev)}
            aria-label="Toggle dark mode"
            className="p-gutter-xs rounded-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors"
          >
            {darkMode ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="h-14 px-gutter-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-lg">
          <div className="flex items-center gap-gutter-md">
            <h1 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              {SECTION_TITLES[activeSection]}
            </h1>
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hidden sm:inline tabular-nums">
              Updated {secondsAgo === 0 ? 'just now' : `${secondsAgo}s ago`}
            </span>
          </div>

          <div className="flex items-center gap-gutter-sm">
            <div className="relative hidden md:block">
              <Search
                className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-dark-on-surface-variant"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tracks, stations, MBID..."
                className="w-64 pl-9 pr-3 py-1.5 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-sm text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
              />

              {activeSection === 'overview' && searchMatches.length > 0 && (
                <div className="absolute right-0 mt-1 w-80 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-sm shadow-lg z-40 divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                  {searchMatches.slice(0, 5).map((match) => (
                    <button
                      key={match.id}
                      type="button"
                      onClick={() => {
                        setSelectedTrackId(match.id);
                        setSearchQuery('');
                      }}
                      className="w-full px-gutter-md py-gutter-sm text-left hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low flex items-center justify-between gap-gutter-sm"
                    >
                      <div className="min-w-0">
                        <div className="font-label text-label-md truncate">{match.title}</div>
                        <div className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                          {match.artist}
                        </div>
                      </div>
                      <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary shrink-0">
                        {match.libraryState}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setAddStationOpen(true)}
              className="inline-flex items-center gap-gutter-sm px-gutter-md py-1.5 rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:opacity-90 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add Station</span>
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="p-gutter-xl max-w-[1440px] w-full mx-auto flex flex-col gap-gutter-xl">
          {toast && (
            <div
              role="status"
              className="px-gutter-lg py-gutter-sm rounded-sm bg-light-inverse-surface dark:bg-dark-inverse-surface text-light-inverse-on-surface dark:text-dark-inverse-on-surface font-body text-body-sm flex items-center justify-between"
            >
              <span>{toast}</span>
              <button
                type="button"
                onClick={() => setToast(null)}
                className="font-label text-label-sm underline ml-gutter-md"
              >
                Dismiss
              </button>
            </div>
          )}

          {activeSection === 'overview' && (
            <OverviewDashboard
              stations={stations}
              tracks={tracks}
              activities={activities}
              attentionItems={attentionItems}
              pipelineJobs={pipelineJobs}
              reviews={reviews}
              playsToday={playsToday}
              imported24hCount={imported24hCount}
              onNavigate={setActiveSection}
              onSelectTrack={(id) => setSelectedTrackId(id)}
            />
          )}

          {activeSection === 'stations' && (
            <StationsView
              stations={stations}
              searchQuery={searchQuery}
              onPollStation={handlePollStation}
              onTogglePause={handleToggleStationPause}
              onOpenAddModal={() => setAddStationOpen(true)}
            />
          )}

          {(activeSection === 'live-activity' || activeSection === 'play-history') && (
            <LiveActivityView
              mode={activeSection}
              activities={activities}
              searchQuery={searchQuery}
              sseConnected={sseConnected}
              onToggleSse={() => setSseConnected((v) => !v)}
              onSimulatePlay={handleSimulatePlay}
              onSelectTrack={(id) => setSelectedTrackId(id)}
            />
          )}

          {(activeSection === 'charts' ||
            activeSection === 'analytics' ||
            activeSection === 'artists' ||
            activeSection === 'tracks') && (
            <DiscoveryViews
              section={activeSection}
              tracks={tracks}
              stations={stations}
              searchQuery={searchQuery}
              onSelectTrack={(id) => setSelectedTrackId(id)}
              onQueueTrack={handleQueueTrack}
            />
          )}

          {(activeSection === 'pipeline' ||
            activeSection === 'downloads' ||
            activeSection === 'review-queue' ||
            activeSection === 'import-history') && (
            <PipelineViews
              section={activeSection}
              jobs={pipelineJobs}
              reviews={reviews}
              imports={imports}
              searchQuery={searchQuery}
              onSwitchPeer={handleSwitchPeer}
              onCompleteDownload={handleCompleteDownload}
              onApproveReview={handleApproveReview}
              onRejectReview={handleRejectReview}
              onSelectTrack={(id) => setSelectedTrackId(id)}
            />
          )}

          {(activeSection === 'coverage' ||
            activeSection === 'playlists' ||
            activeSection === 'integrations') && (
            <LibrarySystemViews
              section={activeSection}
              tracks={tracks}
              stations={stations}
              playlists={playlists}
              integrations={integrations}
              onQueueTrack={handleQueueTrack}
              onSyncPlaylist={handleSyncPlaylist}
              onPingIntegration={handlePingIntegration}
            />
          )}
        </main>
      </div>

      {/* Contextual Track Detail Drawer */}
      <TrackDrawer
        track={selectedTrack}
        onClose={() => setSelectedTrackId(null)}
        onAcquireOrInspect={handleAcquireOrInspect}
        onExclude={handleExcludeTrack}
      />

      {/* Add Station Modal */}
      <AddStationModal
        open={addStationOpen}
        onClose={() => setAddStationOpen(false)}
        onAdd={handleAddStation}
      />
    </div>
  );
}
