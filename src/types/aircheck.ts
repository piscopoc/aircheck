export type NavSectionId =
  | 'overview'
  | 'stations'
  | 'live-activity'
  | 'play-history'
  | 'charts'
  | 'analytics'
  | 'artists'
  | 'tracks'
  | 'pipeline'
  | 'downloads'
  | 'review-queue'
  | 'import-history'
  | 'coverage'
  | 'playlists'
  | 'integrations';

export type TrackLibraryState =
  | 'In Library'
  | 'Qualifying'
  | 'Downloading'
  | 'Review'
  | 'Searching'
  | 'Excluded';

export interface TrackItem {
  id: string;
  title: string;
  artist: string;
  album: string;
  releaseYear: number;
  releaseAgeDays: number;
  artUrl?: string;
  coverAccent: string;
  mbid: string;
  duration: string;
  durationSec: number;
  plays7d: number;
  rank: number;
  rankDelta: string; // e.g. "▲2", "▲4", "—", "NEW"
  stations: string[];
  libraryState: TrackLibraryState;
  statusDetail: string;
  reason: string;
  format?: string;
  downloadProgress?: number;
  source?: 'slskd' | 'Torrent' | 'Navidrome';
}

export interface ActivityEvent {
  id: string;
  stationCode: string;
  stationName: string;
  timestampLabel: string;
  kind: 'Now Playing' | 'Reported';
  trackId: string;
  title: string;
  artist: string;
  album: string;
  artUrl?: string;
  coverAccent: string;
  badgeText: string;
  badgeTone: 'success' | 'neutral' | 'primary' | 'warning';
}

export interface Station {
  id: string;
  callSign: string;
  name: string;
  region: string;
  genre: string;
  feedType: 'Icecast ICY' | 'TuneIn API' | 'JSON Poll' | 'RDS Scraper';
  streamUrl: string;
  status: 'healthy' | 'stale' | 'paused';
  lastPollAgo: string;
  plays24h: number;
  pollInterval: string;
  errorNote?: string;
}

export interface AttentionItem {
  id: string;
  severity: 'warning' | 'error';
  title: string;
  description: string;
  actionLabel: string;
  actionTarget: NavSectionId;
  relatedId?: string;
}

export interface PipelineJob {
  id: string;
  trackId: string;
  title: string;
  artist: string;
  album: string;
  stage: 'Qualifying' | 'Searching' | 'Downloading' | 'Review' | 'Imported';
  source: 'slskd' | 'Torrent';
  peerName: string;
  alternativePeers: number;
  progress: number;
  speed: string;
  format: string;
  stalled?: boolean;
  stalledNote?: string;
  queuedAgo: string;
}

export interface ReviewItem {
  id: string;
  trackId: string;
  title: string;
  artist: string;
  album: string;
  artUrl?: string;
  coverAccent: string;
  issueType: 'Duration Mismatch' | 'Metadata Check' | 'Acoustic Fingerprint';
  expectedDuration: string;
  actualDuration: string;
  confidence: number;
  sourcePeer: string;
  format: string;
  fileSize: string;
  timeoutRemaining: string;
  details: string;
}

export interface ImportRecord {
  id: string;
  title: string;
  artist: string;
  album: string;
  format: string;
  source: 'slskd' | 'Torrent';
  navidromeId: string;
  importedAgo: string;
  verified: boolean;
}

export interface PlaylistSync {
  id: string;
  name: string;
  rule: string;
  trackCount: number;
  inLibraryCount: number;
  lastSyncedAgo: string;
  target: 'Navidrome';
}

export interface IntegrationService {
  id: string;
  name: string;
  role: string;
  endpoint: string;
  status: 'Connected' | 'Rate Limited' | 'Standby';
  latencyMs: number;
  detail: string;
}
