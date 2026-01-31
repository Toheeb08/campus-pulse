import React, { useState, useMemo } from 'react';
import { NewsItem, VerificationReport } from '../types';

interface StoryViewProps {
  news: NewsItem;
  report: VerificationReport | null;
  loading: boolean;
  allNews: NewsItem[];
  onBack: () => void;
  onRelatedNewsClick: (news: NewsItem) => void;
  onHideStory?: () => void;
  isAdmin?: boolean;
}

const StoryView: React.FC<StoryViewProps> = ({ news, report, loading, allNews, onBack, onRelatedNewsClick, onHideStory, isAdmin }) => {
  const [reported, setReported] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  const readingTime = useMemo(() => {
    if (!report?.content) return 0;
    const words = report.content.split(/\s+/).length;
    return Math.ceil(words / 200);
  }, [report]);

  const handleReport = () => {
    setReported(true);
    // If Admin is logged in, allow immediate removal of the incorrect story
    if (isAdmin && onHideStory) {
      setTimeout(() => {
        onHideStory();
      }, 2000);
    }
  };

  const renderContent = (content: string) => {
    if (!content) return null;
    return content.split('\n').map((line, i) => {
      const trimmed = line.trim();
      if (!trimmed) return null;
      if (trimmed.startsWith('#')) return <h3 key={i} className="brand-font text-2xl font-black text-slate-900 dark:text-white mt-10 mb-4">{trimmed.replace(/#+\s*/, '')}</h3>;
      return <p key={i} className="text-lg text-slate-700 dark:text-slate-300 leading-relaxed mb-6">{trimmed}</p>;
    });
  };

  const fallbackUrl = `https://images.unsplash.com/photo-1523050335392-93851179ae22?auto=format&fit=crop&q=80&w=1200`;

  return (
    <div className="bg-white dark:bg-slate-900 min-h-screen pb-20">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <button onClick={onBack} className="mb-10 flex items-center text-sm font-black text-emerald-600 dark:text-emerald-400 group">
          <svg className="w-4 h-4 mr-2 transition-transform group-hover:-translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path d="M15 19l-7-7 7-7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Back to Feed
        </button>

        <header className="mb-12">
          <div className="flex flex-wrap items-center gap-3 mb-8">
            <span className="bg-emerald-600 text-white text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest shadow-lg shadow-emerald-600/20">
              {news.institution || "OFFICIAL REPORT"}
            </span>
            <span className="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest">
              Verified Analysis
            </span>
            {readingTime > 0 && (
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center">
                <svg className="w-3 h-3 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {readingTime} MIN READ
              </span>
            )}
          </div>

          <h1 className="brand-font text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white leading-[1.1] mb-8 tracking-tight">
            {news.title}
          </h1>

          <div className="flex flex-col md:flex-row md:items-center justify-between pb-8 border-b border-slate-100 dark:border-slate-800 gap-8">
            <div className="flex items-center space-x-5">
              <div className="w-14 h-14 rounded-2xl bg-emerald-600 flex items-center justify-center text-white font-black text-xl shadow-xl shadow-emerald-600/20 transform -rotate-3">CP</div>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Author</span>
                <a 
                  href="https://whatsapp.com/channel/0029VbBf9CdEwEjz90WCEc2R" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="text-lg font-black text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors flex items-center group"
                >
                  Team Campus Pulse
                  <svg className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </a>
                <p className="text-xs text-slate-500 font-bold mt-1">
                  Published on <span className="text-slate-900 dark:text-white">{news.date}</span>
                </p>
              </div>
            </div>

            {reported ? (
              <div className="px-6 py-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-xs font-black rounded-2xl border border-red-100 dark:border-red-800 flex items-center">
                <svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                {isAdmin ? "Removing incorrect news..." : "Report Received: Our editors are verifying."}
              </div>
            ) : (
              <button 
                onClick={handleReport} 
                className="px-5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-[10px] font-black text-slate-400 hover:text-red-500 hover:border-red-200 transition-all uppercase tracking-widest flex items-center bg-slate-50 dark:bg-slate-800/50"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Report Incorrect Info
              </button>
            )}
          </div>
        </header>

        {loading ? (
          <div className="space-y-6 animate-pulse">
            <div className="h-80 bg-slate-100 dark:bg-slate-800 rounded-[2.5rem] w-full"></div>
            <div className="space-y-3">
              <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-full"></div>
              <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-full"></div>
              <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-3/4"></div>
            </div>
          </div>
        ) : (
          <article className="max-w-none">
            <div className="mb-14 rounded-[3rem] overflow-hidden shadow-2xl border border-slate-100 dark:border-slate-800 relative bg-slate-200 dark:bg-slate-900 min-h-[400px]">
               {!imgLoaded && !imgError && <div className="absolute inset-0 shimmer-mask" />}
               <img 
                 src={imgError ? fallbackUrl : (news.imageUrl || fallbackUrl)} 
                 alt={news.title} 
                 className={`w-full h-auto object-cover max-h-[700px] transition-all duration-1000 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
                 onLoad={() => setImgLoaded(true)}
                 onError={() => { setImgError(true); setImgLoaded(true); }}
               />
            </div>
            
            <div className="article-content prose prose-lg dark:prose-invert">
              {report ? renderContent(report.content) : <p className="text-slate-500 italic animate-pulse text-xl">Compiling intelligence report from verified sources...</p>}
            </div>

            {report && report.factChecks && report.factChecks.length > 0 && (
              <div className="mt-20 p-8 md:p-12 bg-emerald-50 dark:bg-emerald-950/20 rounded-[3rem] border border-emerald-100 dark:border-emerald-900/50">
                <h3 className="text-sm font-black text-emerald-700 dark:text-emerald-400 uppercase tracking-[0.25em] mb-10 flex items-center">
                  <span className="w-6 h-6 rounded-lg bg-emerald-600 text-white flex items-center justify-center mr-3 text-[10px]">✓</span>
                  Fact Check & Evidence
                </h3>
                <div className="space-y-6">
                  {report.factChecks.map((check, i) => (
                    <div key={i} className="bg-white dark:bg-slate-900/50 p-6 rounded-2xl shadow-sm border border-emerald-100/50 dark:border-emerald-800/30">
                      <div className="flex justify-between items-start mb-3">
                        <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100 leading-tight pr-4">{check.claim}</h4>
                        <span className="bg-emerald-600 text-white text-[9px] font-black px-2 py-0.5 rounded uppercase shrink-0">{check.status}</span>
                      </div>
                      <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{check.evidence}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </article>
        )}

        <div className="mt-20 pt-12 border-t border-slate-100 dark:border-slate-800">
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-8">Verification Sources</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {news.sources.map((s, i) => (
              <a 
                key={i} 
                href={s.uri} 
                target="_blank" 
                rel="noreferrer" 
                className="flex items-center justify-between p-5 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-emerald-600 transition-all group"
              >
                <span className="text-sm font-bold text-slate-700 dark:text-slate-200">{s.title}</span>
                <svg className="w-5 h-5 text-slate-400 group-hover:text-emerald-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StoryView;