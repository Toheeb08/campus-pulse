
export enum ViewType {
  HOME = 'HOME',
  SCHOOL = 'SCHOOL',
  STORY = 'STORY',
  ADMIN = 'ADMIN'
}

export interface NewsSource {
  title: string;
  uri: string;
}

export interface StoryDetails {
  content: string;
  whatsappSnippet: string;
  pushSnippet: string;
  keyFacts: string[];
  nextSteps: string;
}

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  date: string;
  imageUrl?: string;
  timestamp: number;
  institution?: string;
  institutionSlug?: string;
  sources: NewsSource[];
  details?: StoryDetails;
}

export interface VerificationReport {
  content: string; // The full-length, human-written news article
  reasoning: string;
  factChecks: {
    claim: string;
    status: 'Confirmed' | 'Unconfirmed';
    evidence: string;
  }[];
}

export interface CrawlerStatus {
  lastRun: string;
  activeSources: number;
  pendingItems: number;
  health: string;
  recentLogs: string[];
  status: 'Running' | 'Idle' | 'Error';
  schedule: string;
}

export interface CrawlMetric {
  institution: string;
  status: 'Success' | 'Warning' | 'Error';
  lastScraped: string;
  itemsFound: number;
}

export interface DuplicateItem {
  source: string;
  date: string;
}

export interface DuplicateGroup {
  id: string | number;
  title: string;
  count: number;
  items: DuplicateItem[];
}
