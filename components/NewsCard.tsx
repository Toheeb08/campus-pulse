
import React, { useState } from 'react';
import { NewsItem } from '../types';

interface NewsCardProps {
  news: NewsItem;
  onClick: (news: NewsItem) => void;
}

const NewsCard: React.FC<NewsCardProps> = ({ news, onClick }) => {
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  
  const shareUrl = news.sources && news.sources.length > 0 ? news.sources[0].uri : window.location.href;
  const shareText = encodeURIComponent(`${news.title} | CampusPulse`);

  const handleShare = (e: React.MouseEvent, platform: 'twitter' | 'facebook' | 'whatsapp') => {
    e.stopPropagation();
    let url = '';
    switch (platform) {
      case 'twitter':
        url = `https://twitter.com/intent/tweet?text=${shareText}&url=${encodeURIComponent(shareUrl)}`;
        break;
      case 'facebook':
        url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
        break;
      case 'whatsapp':
        url = `https://api.whatsapp.com/send?text=${shareText}%20${encodeURIComponent(shareUrl)}`;
        break;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // Curated highly reliable fallbacks
  const FALLBACK_URLS = [
    "https://images.unsplash.com/photo-1541339907198-e08756ebafe1?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1523050335392-93851179ae22?auto=format&fit=crop&q=80&w=800"
  ];
  
  const currentFallback = FALLBACK_URLS[news.title.length % FALLBACK_URLS.length];

  return (
    <div 
      className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 hover:shadow-md transition-all duration-300 cursor-pointer overflow-hidden flex flex-col h-full group"
      onClick={() => onClick(news)}
    >
      {/* Featured Image Container */}
      <div className="relative h-48 overflow-hidden bg-slate-100 dark:bg-slate-900">
        {/* Placeholder Background to ensure no white space */}
        <div className="absolute inset-0 bg-slate-200 dark:bg-slate-800 flex items-center justify-center">
            <svg className="w-12 h-12 text-slate-300 dark:text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
        </div>

        {/* Shimmer Placeholder */}
        {!imgLoaded && !imgError && (
          <div className="absolute inset-0 shimmer-mask bg-slate-200/50 dark:bg-slate-800/50 z-10" />
        )}
        
        <img 
          src={imgError ? currentFallback : (news.imageUrl || currentFallback)} 
          alt={news.title}
          loading="lazy"
          className={`w-full h-full object-cover transition-opacity duration-500 group-hover:scale-105 z-20 relative ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
          onLoad={() => setImgLoaded(true)}
          onError={() => {
            setImgError(true);
            setImgLoaded(true);
          }}
        />
        
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60 z-30"></div>
        
        <div className="absolute top-3 left-3 z-40">
          <span className="bg-emerald-600 text-white text-[9px] font-black px-2 py-0.5 rounded shadow-sm uppercase tracking-wider">
            {news.institution || "Campus Update"}
          </span>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            {news.date}
          </span>
          <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button 
              onClick={(e) => handleShare(e, 'whatsapp')}
              className="p-1 text-slate-400 hover:text-[#25D366] transition-colors"
              title="Share on WhatsApp"
            >
              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.72.937 3.659 1.432 5.634 1.433h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
            </button>
          </div>
        </div>
        
        <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-tight mb-2 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
          {news.title}
        </h3>
        
        <p className="text-slate-600 dark:text-slate-400 text-sm line-clamp-3 mb-4 leading-relaxed flex-1">
          {news.summary}
        </p>

        <div className="flex items-center justify-between mt-4">
          {news.institution && (
            <div className="flex items-center text-[10px] font-black uppercase tracking-tight text-slate-500 dark:text-slate-400">
              <svg className="w-3.5 h-3.5 mr-1 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011-1v5m-4 0h4" />
              </svg>
              {news.institution}
            </div>
          )}
        </div>
      </div>
      <div className="px-5 py-3 bg-slate-50 dark:bg-slate-700/50 border-t border-slate-100 dark:border-slate-700 text-emerald-600 dark:text-emerald-400 text-[10px] font-black tracking-widest text-center group-hover:bg-emerald-50 dark:group-hover:bg-emerald-900/20 transition-colors">
        OPEN FULL REPORT
      </div>
    </div>
  );
};

export default NewsCard;
