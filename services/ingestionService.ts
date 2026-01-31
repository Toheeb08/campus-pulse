
import { CrawlerStatus } from "../types";

// Mocking global state for the crawler
let currentStatus: 'Running' | 'Idle' | 'Error' = 'Running';
let currentSchedule: string = 'Every 10 minutes';
let logs: string[] = [
  "[14:20] Scanned UNILAG - Found 3 new admissions notices",
  "[14:18] Scanned ABU - 0 new items",
  "[14:15] Deduplication: Skipped 12 existing OAU links",
  "[14:10] Ingestion loop started for 10 sources"
];

export const getCrawlerStatus = async (): Promise<CrawlerStatus> => {
  // In production, this queries the backend process manager
  return {
    lastRun: new Date().toLocaleTimeString(),
    activeSources: 10,
    pendingItems: 24,
    health: currentStatus === 'Running' ? 'Optimal' : 'Paused',
    recentLogs: logs,
    status: currentStatus,
    schedule: currentSchedule
  };
};

export const startCrawler = async (): Promise<void> => {
  currentStatus = 'Running';
  logs.unshift(`[${new Date().toLocaleTimeString()}] Manual start command received.`);
  // Real implementation: POST /api/crawler/start
};

export const stopCrawler = async (): Promise<void> => {
  currentStatus = 'Idle';
  logs.unshift(`[${new Date().toLocaleTimeString()}] Manual stop command received.`);
  // Real implementation: POST /api/crawler/stop
};

export const updateCrawlerSchedule = async (schedule: string): Promise<void> => {
  currentSchedule = schedule;
  logs.unshift(`[${new Date().toLocaleTimeString()}] Schedule updated to: ${schedule}`);
  // Real implementation: PATCH /api/crawler/schedule
};
