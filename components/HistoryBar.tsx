import React from 'react';
import { LogoVersion } from '../types';
import { Clock, RotateCcw } from 'lucide-react';

interface HistoryBarProps {
  history: LogoVersion[];
  currentIndex: number;
  onSelect: (index: number) => void;
}

export const HistoryBar: React.FC<HistoryBarProps> = ({ history, currentIndex, onSelect }) => {
  if (history.length === 0) return null;

  return (
    <div className="w-full h-32 flex flex-col justify-end pb-4 border-t border-gray-200">
      <div className="flex items-center gap-2 px-6 mb-2 text-xs uppercase tracking-widest text-gray-400 font-bold">
        <Clock className="w-3 h-3" />
        版本回溯
      </div>
      <div className="flex gap-4 overflow-x-auto px-6 pb-2 items-center">
        {history.map((item, idx) => {
          const isActive = idx === currentIndex;
          return (
            <button
              key={item.id}
              onClick={() => onSelect(idx)}
              className={`relative flex-shrink-0 group transition-all duration-300 ${isActive ? 'w-20 h-20 shadow-xl scale-110 z-10' : 'w-16 h-16 opacity-50 hover:opacity-100 hover:scale-105'}`}
            >
              <img 
                src={item.imageUrl} 
                alt={`Version ${idx}`} 
                className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
              />
              {isActive && (
                <div className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
              )}
              {idx !== history.length - 1 && isActive && (
                 <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity">
                    <RotateCcw className="text-white w-4 h-4" />
                 </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};