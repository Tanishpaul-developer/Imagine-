import React, { useState, useRef, useEffect } from 'react';
import { MediaType } from '../types';

interface MediaDisplayProps {
  type: MediaType | null;
  src: string | null;
  onClear: () => void;
  onDownload: () => void;
  className?: string;
}

export const MediaDisplay: React.FC<MediaDisplayProps> = ({ type, src, onClear, onDownload, className }) => {
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });

  useEffect(() => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  }, [src, type]);

  if (!src || !type) return null;

  const handleWheel = (e: React.WheelEvent) => {
    if (type !== MediaType.IMAGE) return;
    
    // Zoom logic
    // Adjust sensitivity as needed
    const delta = e.deltaY * -0.002;
    const newScale = Math.min(Math.max(1, scale + delta), 8); // Max 8x zoom
    
    setScale(newScale);

    if (newScale === 1) {
      setPosition({ x: 0, y: 0 });
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (type !== MediaType.IMAGE || scale <= 1) return;
    e.preventDefault();
    setIsDragging(true);
    dragStart.current = { x: e.clientX - position.x, y: e.clientY - position.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    setPosition({
      x: e.clientX - dragStart.current.x,
      y: e.clientY - dragStart.current.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };
  
  const resetZoom = (e: React.MouseEvent) => {
      e.stopPropagation();
      setScale(1);
      setPosition({x:0, y:0});
  }

  return (
    <div className={`relative group w-full h-full flex items-center justify-center rounded-xl overflow-hidden border border-white/10 bg-black/50 ${className}`}>
      {type === MediaType.IMAGE ? (
        <div 
            className="relative w-full h-full flex items-center justify-center overflow-hidden"
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            style={{ 
                cursor: scale > 1 ? (isDragging ? 'grabbing' : 'grab') : 'zoom-in' 
            }}
        >
          <img 
            src={src} 
            alt="Generated content" 
            className="max-w-full max-h-[60vh] object-contain transition-transform duration-75 ease-out select-none" 
            style={{ 
                transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
                pointerEvents: 'none' 
            }}
          />
          
          {/* Zoom Indicator/Controls */}
          {scale > 1 && (
             <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full z-10 shadow-lg border border-white/10">
                 <button onClick={(e) => { e.stopPropagation(); setScale(Math.max(1, scale - 0.5)); }} className="p-1 hover:text-accent-400 text-white transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                      <path fillRule="evenodd" d="M4 10a.75.75 0 01.75-.75h10.5a.75.75 0 010 1.5H4.75A.75.75 0 014 10z" clipRule="evenodd" />
                    </svg>
                 </button>
                 <span className="text-xs font-mono w-10 text-center text-white">{Math.round(scale * 100)}%</span>
                 <button onClick={(e) => { e.stopPropagation(); setScale(Math.min(8, scale + 0.5)); }} className="p-1 hover:text-accent-400 text-white transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                      <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
                    </svg>
                 </button>
                 <div className="w-px h-3 bg-white/20 mx-1"></div>
                 <button onClick={resetZoom} className="text-xs hover:text-red-400 text-white font-medium transition-colors">Reset</button>
             </div>
          )}
        </div>
      ) : (
        <video src={src} controls autoPlay loop className="w-full h-auto object-contain max-h-[60vh] mx-auto" />
      )}
      
      {/* Action Buttons (Download/Clear) */}
      <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
        <button 
          onClick={onDownload}
          className="p-2 bg-black/60 hover:bg-black/80 text-white rounded-full backdrop-blur-sm transition-colors"
          title="Download"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
            <path fillRule="evenodd" d="M12 2.25a.75.75 0 01.75.75v11.69l3.22-3.22a.75.75 0 111.06 1.06l-4.5 4.5a.75.75 0 01-1.06 0l-4.5-4.5a.75.75 0 111.06-1.06l3.22 3.22V3a.75.75 0 01.75-.75zm-9 13.5a.75.75 0 01.75.75v2.25a1.5 1.5 0 001.5 1.5h13.5a1.5 1.5 0 001.5-1.5V16.5a.75.75 0 011.5 0v2.25a3 3 0 01-3 3H5.25a3 3 0 01-3-3V16.5a.75.75 0 01.75-.75z" clipRule="evenodd" />
          </svg>
        </button>
        <button 
          onClick={onClear}
          className="p-2 bg-black/60 hover:bg-red-900/80 text-white rounded-full backdrop-blur-sm transition-colors"
          title="Clear"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
            <path fillRule="evenodd" d="M5.47 5.47a.75.75 0 011.06 0L12 10.94l5.47-5.47a.75.75 0 111.06 1.06L13.06 12l5.47 5.47a.75.75 0 11-1.06 1.06L12 13.06l-5.47 5.47a.75.75 0 01-1.06-1.06L10.94 12 5.47 6.53a.75.75 0 010-1.06z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
    </div>
  );
};
