
import { createClient } from '@supabase/supabase-js';
import { NewsItem, VerificationReport } from "../types";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = (supabaseUrl && supabaseKey) ? createClient(supabaseUrl, supabaseKey) : null;

// IndexedDB Database Helper
const DB_NAME = 'CampusPulseDB';
const DB_VERSION = 1;
const STORES = {
  NEWS: 'news_items',
  REPORTS: 'verification_reports'
};

const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORES.NEWS)) db.createObjectStore(STORES.NEWS, { keyPath: 'id' });
      if (!db.objectStoreNames.contains(STORES.REPORTS)) db.createObjectStore(STORES.REPORTS, { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

export const storageService = {
  /**
   * Retrieves all news items from the local database.
   */
  getAllNews: async (): Promise<NewsItem[]> => {
    try {
      const db = await initDB();
      return new Promise((resolve) => {
        const transaction = db.transaction(STORES.NEWS, 'readonly');
        const store = transaction.objectStore(STORES.NEWS);
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result || []);
      });
    } catch (e) {
      console.error("DB Error:", e);
      return [];
    }
  },

  /**
   * Persists news items to both Supabase and the local database.
   */
  saveNewsItems: async (items: NewsItem[]) => {
    try {
      const db = await initDB();
      const transaction = db.transaction(STORES.NEWS, 'readwrite');
      const store = transaction.objectStore(STORES.NEWS);
      items.forEach(item => store.put(item));
      
      if (supabase) {
        await supabase.from('discovery_cache').upsert(
          items.map(item => ({ id: item.id, data: item, timestamp: new Date().toISOString() }))
        );
      }
    } catch (e) {
      console.error("Save Error:", e);
    }
  },

  /**
   * Retrieves a verified report from the database.
   */
  getStory: async (newsId: string): Promise<VerificationReport | null> => {
    try {
      const db = await initDB();
      const localReport = await new Promise<any>((resolve) => {
        const transaction = db.transaction(STORES.REPORTS, 'readonly');
        const store = transaction.objectStore(STORES.REPORTS);
        const request = store.get(newsId);
        request.onsuccess = () => resolve(request.result);
      });

      if (localReport) return localReport.report;

      if (supabase) {
        const { data } = await supabase.from('stories').select('*').eq('id', newsId).single();
        if (data) {
          const report = {
            content: data.final_article,
            reasoning: data.report_data?.reasoning || '',
            factChecks: data.report_data?.factChecks || []
          };
          // Cache it locally for next time
          await storageService.saveStory({ id: newsId } as NewsItem, report);
          return report;
        }
      }
    } catch (e) {}
    return null;
  },

  /**
   * Saves a verified report permanently.
   */
  saveStory: async (newsItem: NewsItem, report: VerificationReport) => {
    try {
      const db = await initDB();
      const transaction = db.transaction(STORES.REPORTS, 'readwrite');
      const store = transaction.objectStore(STORES.REPORTS);
      store.put({ id: newsItem.id, report, timestamp: Date.now() });

      if (supabase) {
        await supabase.from('stories').upsert({
          id: newsItem.id,
          headline: newsItem.title,
          final_article: report.content,
          institution: newsItem.institution,
          timestamp: new Date().toISOString(),
          report_data: { reasoning: report.reasoning, factChecks: report.factChecks }
        });
      }
    } catch (e) {}
  },

  // Legacy fallback for quick cache checks
  getDiscoveryCache: async () => storageService.getAllNews()
};
