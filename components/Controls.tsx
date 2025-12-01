"use client";

import { useState } from "react";
import { useVideoStore } from "@/lib/store";
import { recordCanvasToWebM } from "@/lib/recorder";
import { transcodeWebMToMp4 } from "@/lib/ffmpeg";

export default function Controls(props: {
  onStart: () => void;
  onWebMReady: (url: string) => void;
  onMp4Ready: (url: string) => void;
  onBusy: (busy: boolean) => void;
}) {
  const { settings, setSettings, canvas } = useVideoStore();
  const [progress, setProgress] = useState<number>(0);
  const [statusText, setStatusText] = useState<string>("");
  const [busy, setBusy] = useState(false);

  const setBusyState = (b: boolean) => {
    setBusy(b);
    props.onBusy(b);
  };

  const handleGenerateWebM = async () => {
    if (!canvas) return;
    setProgress(0);
    setStatusText("Recording...");
    setBusyState(true);
    props.onStart();
    try {
      const blob = await recordCanvasToWebM(canvas, {
        fps: settings.fps,
        durationSec: settings.durationSec
      });
      const url = URL.createObjectURL(blob);
      props.onWebMReady(url);
      setStatusText("WebM ready");
      setProgress(1);
    } catch (e) {
      console.error(e);
      setStatusText("Failed to record");
    } finally {
      setBusyState(false);
      setTimeout(() => setProgress(0), 800);
    }
  };

  const handleGenerateMp4 = async () => {
    if (!canvas) return;
    setProgress(0);
    setStatusText("Recording...");
    setBusyState(true);
    props.onStart();
    try {
      const webm = await recordCanvasToWebM(canvas, {
        fps: settings.fps,
        durationSec: settings.durationSec
      });
      setStatusText("Transcoding to MP4...");
      const mp4 = await transcodeWebMToMp4(webm, (r) => setProgress(r));
      const url = URL.createObjectURL(mp4);
      props.onMp4Ready(url);
      setStatusText("MP4 ready");
      setProgress(1);
    } catch (e) {
      console.error(e);
      setStatusText("Failed to transcode");
    } finally {
      setBusyState(false);
      setTimeout(() => setProgress(0), 800);
    }
  };

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div className="row">
        <div>
          <div className="label">Text</div>
          <input
            type="text"
            value={settings.text}
            onChange={(e) => setSettings({ text: e.target.value })}
            placeholder="Your headline..."
          />
        </div>
        <div>
          <div className="label">Font size</div>
          <input
            type="number"
            min={24}
            max={200}
            value={settings.fontSize}
            onChange={(e) => setSettings({ fontSize: Number(e.target.value || 0) })}
          />
        </div>
      </div>

      <div className="row">
        <div>
          <div className="label">Text color</div>
          <input
            type="color"
            value={settings.textColor}
            onChange={(e) => setSettings({ textColor: e.target.value })}
          />
        </div>
        <div>
          <div className="label">Particles</div>
          <input
            type="number"
            min={0}
            max={200}
            value={settings.particles}
            onChange={(e) => setSettings({ particles: Number(e.target.value || 0) })}
          />
        </div>
      </div>

      <div className="row">
        <div>
          <div className="label">Background A</div>
          <input
            type="color"
            value={settings.bg1}
            onChange={(e) => setSettings({ bg1: e.target.value })}
          />
        </div>
        <div>
          <div className="label">Background B</div>
          <input
            type="color"
            value={settings.bg2}
            onChange={(e) => setSettings({ bg2: e.target.value })}
          />
        </div>
      </div>

      <div className="row">
        <div>
          <div className="label">Resolution</div>
          <select
            value={`${settings.width}x${settings.height}`}
            onChange={(e) => {
              const [w, h] = e.target.value.split("x").map((n) => Number(n));
              setSettings({ width: w, height: h });
            }}
          >
            <option value="1280x720">1280 x 720 (HD)</option>
            <option value="1920x1080">1920 x 1080 (Full HD)</option>
            <option value="2560x1440">2560 x 1440 (QHD)</option>
            <option value="3840x2160">3840 x 2160 (4K)</option>
          </select>
        </div>
        <div>
          <div className="label">FPS</div>
          <select
            value={settings.fps}
            onChange={(e) => setSettings({ fps: Number(e.target.value) })}
          >
            <option value={30}>30</option>
            <option value={60}>60</option>
          </select>
        </div>
      </div>

      <div className="row">
        <div>
          <div className="label">Duration (sec)</div>
          <input
            type="number"
            min={1}
            max={30}
            value={settings.durationSec}
            onChange={(e) => setSettings({ durationSec: Number(e.target.value || 0) })}
          />
        </div>
        <div style={{ display: "grid", alignContent: "end", gap: 8 }}>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="ghost" onClick={handleGenerateWebM} disabled={busy}>
              Generate WebM
            </button>
            <button className="primary" onClick={handleGenerateMp4} disabled={busy}>
              Generate MP4
            </button>
          </div>
        </div>
      </div>

      <div>
        <div className="label">{statusText}</div>
        <div className="progress">
          <div style={{ width: `${Math.round(progress * 100)}%` }} />
        </div>
      </div>
    </div>
  );
}

