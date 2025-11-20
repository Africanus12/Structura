import React from 'react';
import { GeneratedImage } from '../types';
import { IconDownload, IconMaximize } from './Icons';

interface ImageViewerProps {
  image: GeneratedImage;
}

const ImageViewer: React.FC<ImageViewerProps> = ({ image }) => {
  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = image.url;
    link.download = `ArchGenius-${image.type.replace(/\s+/g, '-')}-${Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFullscreen = () => {
    const win = window.open();
    if (win) {
      win.document.write(`<img src="${image.url}" style="width:100%; height:100%; object-fit:contain; background:#000;">`);
    }
  };

  return (
    <div className="group relative flex flex-col bg-arch-surface border border-arch-border overflow-hidden transition-all duration-500 hover:border-arch-accent/50">
      {/* Image Header */}
      <div className="absolute top-0 left-0 w-full z-10 p-4 flex justify-between items-start opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-b from-black/80 to-transparent">
        <span className="text-xs font-mono tracking-widest uppercase text-white/90 bg-black/50 px-2 py-1 backdrop-blur-sm">
          {image.type}
        </span>
        <div className="flex space-x-2">
           <button 
            onClick={handleFullscreen}
            className="p-2 rounded-full bg-black/50 text-white hover:bg-arch-accent hover:text-black transition-colors backdrop-blur-sm"
            title="View Fullscreen"
          >
            <IconMaximize className="w-4 h-4" />
          </button>
          <button 
            onClick={handleDownload}
            className="p-2 rounded-full bg-black/50 text-white hover:bg-arch-accent hover:text-black transition-colors backdrop-blur-sm"
            title="Download High-Res"
          >
            <IconDownload className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Image Area */}
      <div className={`relative w-full overflow-hidden bg-black ${image.aspectRatio === '1:1' ? 'aspect-square' : image.aspectRatio === '16:9' ? 'aspect-video' : 'aspect-[4/3]'}`}>
        <img 
          src={image.url} 
          alt={image.prompt} 
          className="w-full h-full object-cover transform transition-transform duration-[2s] group-hover:scale-105"
        />
      </div>

      {/* Details Footer (Visible on Hover or standard) */}
      <div className="p-4 border-t border-arch-border/50 bg-arch-surface">
        <p className="text-xs text-arch-sub font-mono line-clamp-2 leading-relaxed opacity-70 group-hover:opacity-100 transition-opacity">
          {image.prompt}
        </p>
      </div>
    </div>
  );
};

export default ImageViewer;