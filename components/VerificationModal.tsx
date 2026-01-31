
import React, { useMemo, useState } from 'react';
import { NewsItem, VerificationReport } from '../types';

interface VerificationModalProps {
  news: NewsItem | null;
  report: VerificationReport | null;
  loading: boolean;
  allNews: NewsItem[];
  onClose: () => void;
  onRelatedNewsClick: (news: NewsItem) => void;
}

const VerificationModal: React.FC<VerificationModalProps> = ({ news, report, loading, allNews, onClose, onRelatedNewsClick }) => {
  const [reported, setReported] = useState(false);

  if (!news) return null;

  // Compute related news based on institution or common keywords
  const relatedNews = useMemo(() => {
    if (!news || !allNews) return [];
    
    const keywords = ['JAMB', 'ASUU', 'UTME', 'POST-UTME', 'ADMISSION', 'RESUMPTION', 'STRIKE'];
    const titleLower = news.title.toLowerCase();
    const activeKeywords = keywords.filter(k => titleLower.includes(k.toLowerCase()));

    return allNews
      .filter(item => item.id !== news.id) // Exclude current
      .map(item => {
        let score = 0;
        if (item.institution === news.institution) score += 10;
        activeKeywords.forEach(k => {
          if (item.title.toLowerCase().includes(k.toLowerCase())) score += 5;
        });
        return { item, score };
      })
      .filter(entry => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map(entry => entry.item);
  }, [news, allNews]);

  const handleReport = () => {
    console.log(`[REPORT] Incorrect info reported for news ID: ${news.id} - "${news.title}"`);
    setReported(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl transition-colors duration-300">
        <div className="sticky top-0 bg-white dark:bg-slate-800 px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center z-10">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">News Details</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors">
            <svg className="w-6 h-6 text-slate-400 dark:text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6">
          <div className="mb-6">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">{news.title}</h3>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{news.summary}</p>
          </div>

          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center space-y-4">
              <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-slate-500 dark:text-slate-400 font-medium">Loading Editorial Data...</p>
            </div>
          ) : report ? (
            <div className="space-y-8">
              <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700">
                <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Detailed Summary</h4>
                <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed">{report.reasoning}</p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Key Highlights</h4>
                <div className="space-y-3">
                  {(report.factChecks || []).map((check, i) => (
                    <div key={i} className="p-3 border border-slate-100 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 shadow-sm text-sm">
                      <div className="font-bold text-slate-800 dark:text-slate-200 mb-1">{check.claim}</div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{check.evidence}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Report Information Section */}
              <div className="pt-4 pb-4 border-t border-slate-100 dark:border-slate-700">
                {reported ? (
                  <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl text-amber-800 dark:text-amber-200 text-xs font-bold flex items-center shadow-sm">
                    <svg className="w-4 h-4 mr-3 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Thank you for your report. Our editorial team will review this information shortly.
                  </div>
                ) : (
                  <button 
                    onClick={handleReport}
                    className="w-full py-3 px-4 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 dark:hover:bg-slate-700/50 hover:text-red-500 dark:hover:text-red-400 transition-all flex items-center justify-center space-x-2"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    <span>Report Incorrect Information</span>
                  </button>
                )}
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Primary Source</h4>
                <div className="space-y-2">
                  {(news.sources || []).map((source, i) => (
                    <a 
                      key={i} 
                      href={source.uri} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="block p-3 border border-slate-100 dark:border-slate-700 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/20 group transition-all"
                    >
                      <div className="flex justify-between items-center">
                        <div className="text-sm font-bold text-slate-800 dark:text-slate-200 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">{source.title}</div>
                        <svg className="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover:text-emerald-600 dark:group-hover:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      </div>
                      <div className="text-[10px] text-slate-400 dark:text-slate-500 truncate">{source.uri}</div>
                    </a>
                  ))}
                </div>
              </div>

              {relatedNews.length > 0 && (
                <div className="pt-6 border-t border-slate-100 dark:border-slate-700">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">Related Updates</h4>
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Similar Topics</span>
                  </div>
                  <div className="space-y-3">
                    {relatedNews.map((item) => (
                      <div 
                        key={item.id} 
                        onClick={() => onRelatedNewsClick(item)}
                        className="p-4 rounded-xl border border-slate-100 dark:border-slate-700 hover:border-emerald-200 dark:hover:border-emerald-600 hover:bg-emerald-50/20 dark:hover:bg-emerald-900/10 cursor-pointer transition-all flex justify-between items-center group bg-white dark:bg-slate-800 shadow-sm hover:shadow-md"
                      >
                        <div className="flex-1 min-w-0 pr-4">
                          <h5 className="text-sm font-bold text-slate-800 dark:text-slate-200 line-clamp-1 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors mb-2">
                            {item.title}
                          </h5>
                          <div className="flex flex-wrap items-center gap-2">
                            {item.institution && (
                              <div className="flex items-center bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-tighter border border-emerald-100 dark:border-emerald-800">
                                <svg className="w-2.5 h-2.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011-1v5m-4 0h4" />
                                </svg>
                                {item.institution}
                              </div>
                            )}
                            <div className="flex items-center text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-tight">
                              <svg className="w-2.5 h-2.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              {item.date}
                            </div>
                          </div>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-700 flex items-center justify-center group-hover:bg-emerald-100 dark:group-hover:bg-emerald-900/40 transition-colors shrink-0">
                          <svg className="w-4 h-4 text-slate-300 dark:text-slate-500 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default VerificationModal;
