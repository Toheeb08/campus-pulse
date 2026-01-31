
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { NewsItem, VerificationReport, ViewType } from './types';
import { fetchCampusNews, verifyNewsItem } from './services/geminiService';
import { storageService } from './services/storageService';
import NewsCard from './components/NewsCard';
import StoryView from './components/StoryView';
import AdminDashboard from './components/AdminDashboard';
import AdminAuth from './components/AdminAuth';

const Logo: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => (
  <div className="flex items-center space-x-3 group">
    <div className="relative w-10 h-10 md:w-12 md:h-12 shrink-0">
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-sm transition-transform group-hover:scale-105 duration-300">
        <path d="M10 40 L50 20 L90 40 L50 60 Z" fill={isDarkMode ? "#f8fafc" : "#002147"} />
        <path d="M30 50 V65 C30 70 40 75 50 75 C60 75 70 70 70 65 V50" fill={isDarkMode ? "#f8fafc" : "#002147"} />
        <path d="M85 42 L80 60 C80 65 78 68 76 70" stroke="#D4AF37" strokeWidth="3" fill="none" />
        <circle cx="76" cy="72" r="4" fill="#D4AF37" />
      </svg>
    </div>
    <div className="flex flex-col justify-center">
      <div className={`leading-none flex flex-col font-black tracking-tighter ${isDarkMode ? 'text-white' : 'text-[#002147]'}`}>
        <span className="text-lg md:text-xl uppercase">Campus</span>
        <span className="text-lg md:text-xl uppercase">Pulse NG</span>
      </div>
      <div className="flex items-center mt-0.5">
        <span className="text-[8px] md:text-[9px] font-bold text-[#D4AF37] uppercase tracking-wider whitespace-nowrap">University News Hub</span>
      </div>
    </div>
  </div>
);

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewType>(ViewType.HOME);
  const [newsList, setNewsList] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [institutionFilter, setInstitutionFilter] = useState<string>('all');
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [verificationReport, setVerificationReport] = useState<VerificationReport | null>(null);
  const [verifying, setVerifying] = useState<boolean>(false);
  const [hasMore, setHasMore] = useState<boolean>(true);
  
  const [pullDistance, setPullDistance] = useState(0);
  const [isPulling, setIsPulling] = useState(false);
  const startY = useRef(0);
  const loaderRef = useRef<HTMLDivElement>(null);

  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('theme') === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  useEffect(() => {
    if (isDarkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  const syncNews = useCallback(async (isLoadMore = false) => {
    if (isSyncing) return;
    setIsSyncing(true);
    try {
      const exclude = isLoadMore ? newsList.map(n => n.title) : [];
      const data = await fetchCampusNews("", exclude);
      
      setNewsList(prev => {
        const merged = isLoadMore ? [...prev, ...data] : [...data, ...prev];
        const uniqueMap = new Map();
        merged.forEach(item => {
          const key = item.title.toLowerCase().trim();
          if (!uniqueMap.has(key)) uniqueMap.set(key, item);
        });
        return Array.from(uniqueMap.values()).sort((a, b) => b.timestamp - a.timestamp);
      });
      
      if (data.length === 0 && isLoadMore) setHasMore(false);
    } catch (err) {
      console.error("Sync error:", err);
    } finally {
      setIsSyncing(false);
      setPullDistance(0);
      setIsPulling(false);
    }
  }, [newsList, isSyncing]);

  useEffect(() => {
    if (currentView !== ViewType.HOME) return;
    
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !isSyncing && hasMore) {
        syncNews(true);
      }
    }, { threshold: 0.1 });

    if (loaderRef.current) {
      observer.observe(loaderRef.current);
    }

    return () => observer.disconnect();
  }, [syncNews, isSyncing, hasMore, currentView]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (window.scrollY === 0) {
      startY.current = e.touches[0].pageY;
      setIsPulling(true);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isPulling) return;
    const currentY = e.touches[0].pageY;
    const diff = currentY - startY.current;
    if (diff > 0) {
      setPullDistance(Math.min(diff * 0.4, 80));
    }
  };

  const handleTouchEnd = () => {
    if (pullDistance > 60) {
      syncNews();
    } else {
      setPullDistance(0);
    }
    setIsPulling(false);
  };

  const loadInitialData = async () => {
    setLoading(true);
    const stored = await storageService.getAllNews();
    if (stored.length > 0) {
      setNewsList(stored.sort((a, b) => b.timestamp - a.timestamp));
      setLoading(false);
    }
    await syncNews();
    setLoading(false);
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    const handleLocation = () => {
      const path = window.location.pathname;
      if (path === '/admin-portal') { setIsAdminRoute(true); setCurrentView(ViewType.ADMIN); }
      else { setIsAdminRoute(false); if (currentView === ViewType.ADMIN) setCurrentView(ViewType.HOME); }
    };
    handleLocation();
    window.addEventListener('popstate', handleLocation);
    return () => window.removeEventListener('popstate', handleLocation);
  }, []);

  const filteredNews = useMemo(() => {
    let list = [...newsList];
    if (institutionFilter !== 'all') {
      list = list.filter(n => n.institution?.toLowerCase().includes(institutionFilter.toLowerCase()) || n.title.toLowerCase().includes(institutionFilter.toLowerCase()));
    }
    return list;
  }, [newsList, institutionFilter]);

  const handleNewsClick = async (news: NewsItem) => {
    setSelectedNews(news);
    setCurrentView(ViewType.STORY);
    setVerificationReport(null);
    setVerifying(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    try {
      const report = await verifyNewsItem(news);
      setVerificationReport(report);
    } catch (err) {
      console.error(err);
    } finally {
      setVerifying(false);
    }
  };

  if (isAdminRoute && !isAuthenticated) return <AdminAuth onAuthenticated={() => setIsAuthenticated(true)} isDarkMode={isDarkMode} />;

  const QuickFilter = ({ label, id }: { label: string, id: string }) => (
    <button 
      onClick={() => setInstitutionFilter(id)}
      className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${
        institutionFilter === id ? 'bg-emerald-600 text-white shadow-lg' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div 
      className={`min-h-screen flex flex-col ${isDarkMode ? 'bg-slate-900' : 'bg-slate-50'}`}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div 
        className="fixed top-0 left-0 w-full flex justify-center pointer-events-none z-50 overflow-hidden transition-all duration-200"
        style={{ height: `${pullDistance}px`, opacity: pullDistance / 60 }}
      >
        <div className="flex flex-col items-center justify-end pb-4">
          <div className={`w-8 h-8 rounded-full border-2 border-emerald-500 border-t-transparent ${pullDistance > 60 || isSyncing ? 'animate-spin' : ''}`}></div>
        </div>
      </div>

      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 sticky top-0 z-40 px-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center h-20">
          <div className="cursor-pointer" onClick={() => { setCurrentView(ViewType.HOME); setInstitutionFilter('all'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
            <Logo isDarkMode={isDarkMode} />
          </div>
          <div className="flex items-center space-x-4">
            <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-2.5 bg-slate-50 dark:bg-slate-900 rounded-xl text-slate-400">
              {isDarkMode ? '🌞' : '🌙'}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {currentView === ViewType.HOME ? (
          <div className="max-w-7xl mx-auto px-4 py-8 md:py-16">
            <div className="mb-12 text-center">
               <h2 className="text-4xl md:text-6xl font-black text-slate-900 dark:text-white mb-6 brand-font tracking-tight leading-none">The Pulse of Nigeria</h2>
               <p className="text-slate-500 dark:text-slate-400 max-w-lg mx-auto mb-10 text-sm md:text-base font-medium">
                 {newsList.length} verified news reports preserved in your local intelligence archive. Pull down to refresh your feed.
               </p>
               
               <div className="flex items-center justify-start md:justify-center space-x-2 overflow-x-auto pb-4 no-scrollbar">
                 <QuickFilter label="All Reports" id="all" />
                 <QuickFilter label="JAMB" id="JAMB" />
                 <QuickFilter label="ASUU" id="ASUU" />
                 <QuickFilter label="UNILAG" id="UNILAG" />
                 <QuickFilter label="LASU" id="LASU" />
               </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {loading && filteredNews.length === 0 ? (
                [...Array(6)].map((_, i) => <div key={i} className="h-96 bg-white dark:bg-slate-800 rounded-3xl animate-pulse border border-slate-100 dark:border-slate-700"></div>)
              ) : filteredNews.length > 0 ? (
                filteredNews.map(news => <NewsCard key={news.id} news={news} onClick={handleNewsClick} />)
              ) : (
                <div className="col-span-full py-20 text-center flex flex-col items-center">
                  <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-4">
                    <svg className="w-8 h-8 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" /></svg>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">Archive empty</h3>
                  <p className="text-slate-500 dark:text-slate-400 mt-2">Pull down or scroll to begin syncing.</p>
                </div>
              )}
            </div>

            <div ref={loaderRef} className="mt-20 py-12 flex flex-col items-center">
              {isSyncing && hasMore ? (
                <div className="flex flex-col items-center">
                   <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : !hasMore && filteredNews.length > 0 && (
                <div className="flex flex-col items-center">
                  <div className="w-1 h-8 bg-gradient-to-b from-slate-200 to-transparent dark:from-slate-700 mb-4"></div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.3em]">End of Archive</p>
                </div>
              )}
            </div>
          </div>
        ) : currentView === ViewType.STORY && selectedNews ? (
          <StoryView 
            news={selectedNews} 
            report={verificationReport}
            loading={verifying}
            allNews={newsList}
            onBack={() => setCurrentView(ViewType.HOME)}
            onRelatedNewsClick={handleNewsClick}
            isAdmin={isAuthenticated}
          />
        ) : currentView === ViewType.ADMIN ? (
          <AdminDashboard metrics={[]} duplicates={[]} onBack={() => setCurrentView(ViewType.HOME)} />
        ) : null}
      </main>

      <footer className="mt-20 py-16 border-t border-slate-100 dark:border-slate-800 px-4 text-center">
          <Logo isDarkMode={isDarkMode} />
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] mt-8">
            © 2025 CampusPulse Nigeria • Verified Intelligence Sync
          </p>
          <div className="flex flex-col items-center space-y-2 mt-4">
            <p className="text-[8px] font-bold text-slate-400/60 uppercase tracking-widest">
              Data Persisted Locally in CampusPulse Secure DB
            </p>
            <a 
              href="/admin.html" 
              className="text-[9px] font-black text-emerald-600/40 hover:text-emerald-600 uppercase tracking-[0.2em] transition-colors"
            >
              Staff Access Portal
            </a>
          </div>
      </footer>
    </div>
  );
};

export default App;
