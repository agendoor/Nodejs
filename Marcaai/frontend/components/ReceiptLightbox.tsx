'use client';

import { useState } from 'react';
import { X, Download, ZoomIn, ZoomOut } from 'lucide-react';

interface ReceiptLightboxProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  description?: string;
}

export default function ReceiptLightbox({ isOpen, onClose, imageUrl, description }: ReceiptLightboxProps) {
  const [zoom, setZoom] = useState(1);

  if (!isOpen) return null;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `comprovante_${Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 0.25, 3));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 0.25, 0.5));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90">
      <button
        onClick={onClose}
        className="absolute top-4 right-4 p-2 text-white hover:bg-white/10 rounded-lg transition-colors"
      >
        <X size={32} />
      </button>

      <div className="absolute top-4 left-4 flex gap-2">
        <button
          onClick={handleZoomIn}
          className="p-2 text-white bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
          title="Zoom in"
        >
          <ZoomIn size={24} />
        </button>
        <button
          onClick={handleZoomOut}
          className="p-2 text-white bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
          title="Zoom out"
        >
          <ZoomOut size={24} />
        </button>
        <button
          onClick={handleDownload}
          className="p-2 text-white bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
          title="Download"
        >
          <Download size={24} />
        </button>
      </div>

      <div className="max-w-4xl max-h-[90vh] overflow-auto">
        {description && (
          <p className="text-white text-center mb-4 text-lg">{description}</p>
        )}
        <img
          src={imageUrl}
          alt="Comprovante"
          className="max-w-full h-auto rounded-lg shadow-2xl transition-transform"
          style={{ transform: `scale(${zoom})` }}
          onClick={(e) => e.stopPropagation()}
        />
      </div>
    </div>
  );
}
