
import React from 'react';
import { NewsItem } from '../types';
import NewsCard from './NewsCard';

interface SchoolViewProps {
  schoolName: string;
  news: NewsItem[];
  onNewsClick: (news: NewsItem) => void;
  onBack: () => void;
}

const SchoolView: React.FC<SchoolViewProps> = ({ schoolName, news, onNewsClick, onBack }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <button 
        onClick={onBack}
        className="text-emerald-600 font-bold text-sm mb-6 flex items-center"
      >
        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
        Back to Home
      </button>

      <div className="bg-slate-900 text-white rounded-2xl p-8 mb-8">
        <h2 className="brand-font text-3xl font-black mb-2">{schoolName}</h2>
        <div className="flex space-x-2">
          <span className="text-[10px] font-bold bg-emerald-600 px-2 py-0.5 rounded">OFFICIAL PORTAL</span>
          <span className="text-[10px] font-bold bg-slate-700 px-2 py-0.5 rounded">CONNECTED</span>
        </div>
      </div>

      {news.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {news.map((item) => (
            <NewsCard key={item.id} news={item} onClick={onNewsClick} />
          ))}
        </div>
      ) : (
        <div className="py-20 text-center text-slate-400 font-medium border-2 border-dashed border-slate-100 rounded-xl">
          No institutional updates available.
        </div>
      )}
    </div>
  );
};

export default SchoolView;
