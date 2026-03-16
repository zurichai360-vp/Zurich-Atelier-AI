import React, { useState, useRef, useEffect } from 'react';
import { ZoomIn, ZoomOut, Download, Maximize2, RotateCcw } from 'lucide-react';
import { cn } from '../lib/utils';

interface ImageViewerProps {
  image: string;
  logo: string | null;
  aspectRatio: '9:16' | '16:9';
}

export function ImageViewer({ image, logo, aspectRatio }: ImageViewerProps) {
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY * -0.001;
    const newScale = Math.min(Math.max(scale + delta, 0.5), 5);
    setScale(newScale);
  };

  const handleMouseDown = () => setIsDragging(true);
  const handleMouseUp = () => setIsDragging(false);
  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setPosition({
        x: position.x + e.movementX,
        y: position.y + e.movementY
      });
    }
  };

  const reset = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  const downloadImage = async () => {
    const canvas = document.createElement('canvas');
    const img = new Image();
    img.src = image;
    
    await new Promise((resolve) => {
      img.onload = resolve;
    });

    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(img, 0, 0);

    if (logo) {
      const logoImg = new Image();
      logoImg.src = logo;
      await new Promise((resolve) => {
        logoImg.onload = resolve;
      });

      const logoWidth = canvas.width * 0.15; // 15% of width
      const logoHeight = (logoImg.height / logoImg.width) * logoWidth;
      const padding = 25; // 25 pixels space

      ctx.drawImage(
        logoImg,
        canvas.width - logoWidth - padding,
        canvas.height - logoHeight - padding,
        logoWidth,
        logoHeight
      );
    }

    const link = document.createElement('a');
    link.download = `zurich-fashion-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="flex flex-col gap-4 w-full h-full">
      <div className="flex items-center justify-between px-4 py-2 bg-white border-b border-zinc-100">
        <div className="flex items-center gap-2">
          <button onClick={() => setScale(s => Math.min(s + 0.2, 5))} className="p-2 hover:bg-zinc-100 rounded-lg transition-colors">
            <ZoomIn className="w-4 h-4" />
          </button>
          <button onClick={() => setScale(s => Math.max(s - 0.2, 0.5))} className="p-2 hover:bg-zinc-100 rounded-lg transition-colors">
            <ZoomOut className="w-4 h-4" />
          </button>
          <button onClick={reset} className="p-2 hover:bg-zinc-100 rounded-lg transition-colors">
            <RotateCcw className="w-4 h-4" />
          </button>
          <span className="text-xs font-mono text-zinc-400 ml-2">{Math.round(scale * 100)}%</span>
        </div>
        <button 
          onClick={downloadImage}
          className="flex items-center gap-2 px-4 py-2 bg-zinc-900 text-white rounded-lg text-sm font-medium hover:bg-zinc-800 transition-colors"
        >
          <Download className="w-4 h-4" />
          Download Campaign
        </button>
      </div>

      <div 
        ref={containerRef}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseUp}
        className="relative flex-1 overflow-hidden bg-white cursor-grab active:cursor-grabbing flex items-center justify-center min-h-[500px]"
      >
        <div 
          style={{ 
            transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
            transition: isDragging ? 'none' : 'transform 0.1s ease-out'
          }}
          className={cn(
            "relative",
            aspectRatio === '9:16' ? "aspect-[9/16] h-full" : "aspect-[16/9] w-full"
          )}
        >
          <img 
            ref={imageRef}
            src={image} 
            alt="Generated Fashion" 
            className="w-full h-full object-cover select-none pointer-events-none"
          />
          
          {logo && (
            <div className="absolute bottom-[25px] right-[25px] w-[15%] opacity-80 pointer-events-none">
              <img src={logo} alt="Logo" className="w-full h-auto" />
            </div>
          )}
        </div>
      </div>
      
      <div className="p-4 bg-zinc-50 border-t border-zinc-100">
        <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-semibold text-center">
          Use mouse wheel to zoom • Drag to pan • High-resolution export enabled
        </p>
      </div>
    </div>
  );
}
