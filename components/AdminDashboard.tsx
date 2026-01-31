
import React, { useState, useEffect } from 'react';
import { CrawlMetric, DuplicateGroup, CrawlerStatus } from '../types';
import { getCrawlerStatus, startCrawler, stopCrawler, updateCrawlerSchedule } from '../services/ingestionService';

interface AdminDashboardProps {
  metrics: CrawlMetric[];
  duplicates: DuplicateGroup[];
  onBack: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ metrics, duplicates, onBack }) => {
  const [activeTab, setActiveTab] = useState<'health' | 'duplicates' | 'crawler'>('health');
  const [crawlerStatus, setCrawlerStatus] = useState<CrawlerStatus | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const safeMetrics = metrics || [];
  const safeDuplicates = duplicates || [];

  const refreshStatus = async () => {
    const status = await getCrawlerStatus();
    setCrawlerStatus(status);
  };

  useEffect(() => {
    refreshStatus();
    const interval = setInterval(refreshStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleStart = async () => {
    setIsUpdating(true);
    await startCrawler();
    await refreshStatus();
    setIsUpdating(false);
  };

  const handleStop = async () => {
    setIsUpdating(true);
    await stopCrawler();
    await refreshStatus();
    setIsUpdating(false);
  };

  const handleScheduleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    setIsUpdating(true);
    await updateCrawlerSchedule(e.target.value);
    await refreshStatus();
    setIsUpdating(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <button 
        onClick={onBack}
        className="mb-8 flex items-center text-sm font-bold text-emerald-600 dark:text-emerald-400 group"
      >
        <svg className="w-4 h-4 mr-2 transition-transform group-hover:-translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
        </svg>
        Exit Admin Panel
      </button>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        <div className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 flex flex-wrap">
          <button 
            onClick={() => setActiveTab('health')}
            className={`px-6 py-4 text-sm font-bold transition-all ${activeTab === 'health' ? 'text-emerald-700 dark:text-emerald-400 border-b-2 border-emerald-600 dark:border-emerald-400 bg-white dark:bg-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Crawl Health
          </button>
          <button 
            onClick={() => setActiveTab('crawler')}
            className={`px-6 py-4 text-sm font-bold transition-all ${activeTab === 'crawler' ? 'text-emerald-700 dark:text-emerald-400 border-b-2 border-emerald-600 dark:border-emerald-400 bg-white dark:bg-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Crawler Engine
          </button>
          <button 
            onClick={() => setActiveTab('duplicates')}
            className={`px-6 py-4 text-sm font-bold transition-all ${activeTab === 'duplicates' ? 'text-emerald-700 dark:text-emerald-400 border-b-2 border-emerald-600 dark:border-emerald-400 bg-white dark:bg-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Duplicates ({safeDuplicates.length})
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'health' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-700">
                    <th className="pb-3 text-xs font-bold text-slate-400 uppercase tracking-widest">Institution</th>
                    <th className="pb-3 text-xs font-bold text-slate-400 uppercase tracking-widest">Status</th>
                    <th className="pb-3 text-xs font-bold text-slate-400 uppercase tracking-widest">Last Scrape</th>
                    <th className="pb-3 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">New Items</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-700/50">
                  {safeMetrics.map((m, i) => (
                    <tr key={i} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30 transition-colors">
                      <td className="py-4 font-bold text-slate-700 dark:text-slate-200">{m.institution}</td>
                      <td className="py-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          m.status === 'Success' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 
                          m.status === 'Warning' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                        }`}>
                          {m.status}
                        </span>
                      </td>
                      <td className="py-4 text-sm text-slate-500 dark:text-slate-400">{m.lastScraped}</td>
                      <td className="py-4 text-sm font-black text-slate-900 dark:text-white text-right">{m.itemsFound}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'crawler' && (
            <div className="space-y-8">
              {/* Main Controls Card */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-6 border border-slate-100 dark:border-slate-700">
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <h4 className="text-lg font-black text-slate-900 dark:text-white flex items-center">
                        Python Crawler Service
                        {crawlerStatus?.status === 'Running' && (
                          <span className="ml-3 flex h-3 w-3 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                          </span>
                        )}
                      </h4>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Managed via crawler.py script engine</p>
                    </div>
                    <div className="flex space-x-3">
                      {crawlerStatus?.status !== 'Running' ? (
                        <button 
                          onClick={handleStart}
                          disabled={isUpdating}
                          className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl shadow-lg shadow-emerald-600/20 transition-all disabled:opacity-50 flex items-center"
                        >
                          <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg>
                          Start Engine
                        </button>
                      ) : (
                        <button 
                          onClick={handleStop}
                          disabled={isUpdating}
                          className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded-xl shadow-lg shadow-red-600/20 transition-all disabled:opacity-50 flex items-center"
                        >
                          <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1H9a1 1 0 01-1-1V7z" clipRule="evenodd" /></svg>
                          Stop Engine
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Status</p>
                      <p className={`text-lg font-black mt-1 ${crawlerStatus?.status === 'Running' ? 'text-emerald-600' : 'text-slate-400'}`}>
                        {crawlerStatus?.status || 'Unknown'}
                      </p>
                    </div>
                    <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Last Scrape</p>
                      <p className="text-lg font-black text-slate-900 dark:text-white mt-1">{crawlerStatus?.lastRun || '-'}</p>
                    </div>
                    <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Sources</p>
                      <p className="text-lg font-black text-slate-900 dark:text-white mt-1">{crawlerStatus?.activeSources || 0}</p>
                    </div>
                    <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Pending Items</p>
                      <p className="text-lg font-black text-emerald-600 mt-1">{crawlerStatus?.pendingItems || 0}</p>
                    </div>
                  </div>

                  <div>
                    <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Automation Schedule</h5>
                    <div className="flex items-center space-x-4">
                      <select 
                        value={crawlerStatus?.schedule} 
                        onChange={handleScheduleChange}
                        disabled={isUpdating}
                        className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-bold rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500 transition-all flex-1"
                      >
                        <option value="Every 5 minutes">Hyper-active (Every 5 mins)</option>
                        <option value="Every 10 minutes">Standard (Every 10 mins)</option>
                        <option value="Every 30 minutes">Eco-mode (Every 30 mins)</option>
                        <option value="Every hour">Hourly Sync</option>
                        <option value="Disabled">Manual Only</option>
                      </select>
                      <button className="p-3 text-slate-400 hover:text-emerald-600 transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900 rounded-2xl p-6 flex flex-col h-[400px]">
                  <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Live Execution Logs</h5>
                  <div className="flex-1 overflow-y-auto font-mono text-[10px] text-emerald-500 space-y-2 scrollbar-thin scrollbar-thumb-slate-700">
                    {crawlerStatus?.recentLogs.map((log, i) => (
                      <div key={i} className="opacity-80 border-b border-slate-800 pb-2">
                        <span className="text-slate-600 mr-2">[{i}]</span>
                        {log}
                      </div>
                    ))}
                    {crawlerStatus?.status === 'Running' && (
                      <div className="flex items-center space-x-2 animate-pulse">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                        <span className="text-emerald-400 italic">Listening for new university board updates...</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'duplicates' && (
            <div className="space-y-4">
              {safeDuplicates.length > 0 ? safeDuplicates.map((group) => (
                <div key={group.id} className="border border-slate-200 dark:border-slate-700 rounded-xl p-4 bg-white dark:bg-slate-800 hover:border-emerald-200 dark:hover:border-emerald-600 transition-all shadow-sm">
                  <div className="flex justify-between items-start mb-3">
                    <h4 className="font-bold text-slate-900 dark:text-white">{group.title}</h4>
                    <span className="bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-[10px] font-bold px-2 py-1 rounded">
                      {group.count} Potential Duplicates
                    </span>
                  </div>
                  <div className="space-y-2 mb-4">
                    {(group.items || []).map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center text-xs p-2 bg-slate-50 dark:bg-slate-900/50 rounded">
                        <span className="text-slate-600 dark:text-slate-400 font-medium">{item.source}</span>
                        <span className="text-slate-400 dark:text-slate-500">{item.date}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex space-x-2">
                    <button className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2 rounded-xl transition-colors">Prune & Merge</button>
                    <button className="flex-1 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold py-2 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">Ignore All</button>
                  </div>
                </div>
              )) : (
                <div className="text-center py-20 bg-slate-50 dark:bg-slate-900/30 rounded-3xl border border-dashed border-slate-200 dark:border-slate-700">
                  <p className="text-slate-500 dark:text-slate-400 font-medium">No duplicate news groups detected.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
