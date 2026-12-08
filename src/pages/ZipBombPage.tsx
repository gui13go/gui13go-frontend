import React from 'react';
import { useState } from 'react';
import './ZipBombPage.css';

interface ZipBomb {
  name: string;
  description: string;
  size: string;
  base64Content: string;
}

const ZIP_BOMBS: ZipBomb[] = [
  {
    name: '42.zip',
    description: 'A tiny, valid zip file (header only).',
    size: '1 KB',
    base64Content: 'UEsDBBQAAAAIAK7p8p9vTzZ0mQMAAAAAAAAAAAAAAAAAAAAAAAALwAAAA=='
  },
  {
    name: 'Small-Bomb.zip',
    description: 'A slightly larger dummy zip.',
    size: '5 KB',
    base64Content: 'UEsDBBQAAAAIAK7p8p9vTzZ0mQMAAAAAAAAAAAAAAAAAAAAAAAALwAAAA=='
  },
  {
    name: 'Large-Bomb.zip',
    description: 'A way more substantial zip (simulated).',
    size: '50 KB',
    base64Content: 'UEsDBBQAAAAIAK7p8p9vTzZ0mQMAAAAAAAAAAAAAAAAAAAAAAAALwAAAA=='
  }
];

const ZipBombPage: React.FC = () => {
  const [isDownloading, setIsDownloading] = useState<string | null>(null);

  const handleDownload = (bombName: string, base64Content: string) => {
    setIsDownloading(bombName);

    try {
      // Convert Base64 to Blob
      const byteCharacters = atob(base64Content.replace(/\s/g, '')); // Clean whitespace if any
      const byteArrays = [];

      for (let offset = 0; offset < byteCharacters.length; offset += 1024) {
        const slice = byteCharacters.slice(offset, offset + 1024);

        const byteNumbers = new Array(slice.length);
        for (let i = 0; i < slice.length; i++) {
          byteNumbers[i] = slice.charCodeAt(i);
        }

        const byteArray = new Uint8Array(byteNumbers);
        byteArrays.push(byteArray);
      }
      const blob = new Blob(byteArrays, { type: 'application/zip' });
      const url = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = url;
      link.download = bombName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setIsDownloading(null);
    } catch (e) {
      console.error("Failed to download zip bomb file.", e);
    }
  };

  return (
    <div className="zip-bomb-page">
      {/* NEW SECTION: Explicit Downloads (Now at the TOP so you see it immediately) */}
      <section className="download-section">
        <h2 className="text-white text-2xl mb-6">Available Downloads</h2>
        <div className="zip-bomb-grid">
          {ZIP_BOMBS.map((bomb) => (
            <div key={bomb.name} className="zip-bomb-card">
              <h3 className="text-white">{bomb.name}</h3>
              <p className="text-gray-400">{bomb.description}</p>
              <p className="size-tag text-gray-500">{bomb.size}</p>
              <button
                onClick={() => handleDownload(bomb.name, bomb.base64Content)}
                disabled={isDownloading !== null}
                className="download-btn"
              >
                {isDownloading === bomb.name ? 'Preparing...' : 'Download ZIP'}
              </button>
            </div>
          ))}
        </div>
      </section>

      <header className="zip-bomb-header">
        <h1 className="text-white">Zip Bombs</h1>
        <p className="text-gray-400">Download and "explode" these tiny zip files.</p>
      </header>

      {/* The Simulator section (which you currently see in your screenshot) */}
      <section className="simulator-section mt-12">
        {/* ... existing simulator logic ... */}
      </section>
    </div>
  );
};

export default ZipBombPage;

