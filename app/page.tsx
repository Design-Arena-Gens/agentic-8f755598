"use client";

import Controls from "@/components/Controls";
import VideoCanvas from "@/components/VideoCanvas";
import { useState } from "react";

export default function Page() {
  const [downloading, setDownloading] = useState(false);
  const [webmUrl, setWebmUrl] = useState<string | null>(null);
  const [mp4Url, setMp4Url] = useState<string | null>(null);

  return (
    <div className="container">
      <div className="header" style={{ marginBottom: 16 }}>
        <div className="brand">Agentic Video Generator</div>
        <div style={{ display: "flex", gap: 8 }}>
          {webmUrl && (
            <a className="ghost" href={webmUrl} download="video.webm">
              Download WebM
            </a>
          )}
          {mp4Url && (
            <a className="primary" href={mp4Url} download="video.mp4">
              Download MP4
            </a>
          )}
        </div>
      </div>

      <div className="grid">
        <div className="card panel">
          <Controls
            onStart={() => {
              setDownloading(false);
              setWebmUrl(null);
              setMp4Url(null);
            }}
            onWebMReady={(url) => setWebmUrl(url)}
            onMp4Ready={(url) => setMp4Url(url)}
            onBusy={(busy) => setDownloading(busy)}
          />
        </div>
        <div className="card panel">
          <VideoCanvas />
        </div>
      </div>
    </div>
  );
}
