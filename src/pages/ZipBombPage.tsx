import React from 'react';
import { useState } from 'react';
import './ZipBombPage.css';

interface ZipBomb {
  name: string;
  description: string;
  size: string;
}

const ZIP_BOMBS: ZipBomb[] = [
  { name: '42.zip', description: 'A small, harmless zip file.', size: '1 KB' },
  { name: 'Zip-Bomb (Small)', description: 'A tiny zip bomb or just a sample.', size: '5 KB' },
  { name: 'Zip-Bomb (Large)', description: 'A larger, more substantial zip bomb.', size: '50 KB' },
];

const ZipBombPage: React.FC = () => {
  const [isDownloading, setIsDownloading] = useState<string | null>(null);

  const handleDownload = (name: string) => {
    setIsDownloading(name);
    
    // Simulate a download delay
    setTimeout(() => {
      // Create a dummy zip content using a Blob
      // In a real app, this would be a URL to an actual file in /public/
      const dummyContent = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x00, 0x00, 0x00, 0x00, 0x08, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00]);
      const blob = new Blob([dummyContent], { type: 'application/zip' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      setIsDownloading(null);
    }, 500);
  };

  return (
    <div className="zip-bomb-page">
      <header className="zip-bomb-header">
        <h1>Zip Bombs</h1>
        <p>Select a zip bomb to download and "explode" your browser!</p>
      </header>
      
      <main className="zip-bomb-container">
        <div className="zip-bomb-grid">
          {ZIP_BOMBS.map((bomb) => (
            <div key={bomb.name} className="zip-bomb-card">
              <h3>{bomb.name}</h3>
              <p>{bomb.description}</p>
              <p className="size-tag">{bomb.size}</p>
              <button 
                onClick={() => handleDownload(bomb.name)}
                disabled={isDownloading !== null}
                className="download-btn"
              >
                {isDownloading === bomb.name ? 'Downloading...' : 'Download & Explode'}
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default ZipBombPage;
