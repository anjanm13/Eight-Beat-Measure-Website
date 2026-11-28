"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { Download, Copy, Check } from "lucide-react";

type ThemePreset = "print" | "brand" | "dark";

const THEMES: Record<
  ThemePreset,
  { label: string; dark: string; light: string; plate: string }
> = {
  print: {
    label: "Classic Print (Black on White)",
    dark: "#0a0a0a",
    light: "#ffffff",
    plate: "#ffffff",
  },
  brand: {
    label: "8BM Brand (Orange on Black)",
    dark: "#f76902",
    light: "#0a0a0a",
    plate: "#0a0a0a",
  },
  dark: {
    label: "Midnight (White on Black)",
    dark: "#f5f5f5",
    light: "#0a0a0a",
    plate: "#0a0a0a",
  },
};

const QUICK_PRESETS = [
  { label: "Homepage", url: "https://8beat.org" },
  { label: "Music", url: "https://8beat.org/music" },
  { label: "Members", url: "https://8beat.org/members" },
  { label: "Book Us", url: "https://8beat.org/contact" },
];

export function QrGenerator() {
  const [url, setUrl] = useState("https://8beat.org");
  const [theme, setTheme] = useState<ThemePreset>("print");
  const [includeLogo, setIncludeLogo] = useState(true);
  const [svgMarkup, setSvgMarkup] = useState<string>("");
  const [renderError, setRenderError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const trimmedUrl = url.trim();
  const error = !trimmedUrl
    ? "Enter a URL or text to generate a QR code."
    : renderError;

  useEffect(() => {
    if (!trimmedUrl) {
      return;
    }

    let cancelled = false;
    const palette = THEMES[theme];

    async function renderQr() {
      try {
        const canvas = canvasRef.current;
        if (!canvas) return;

        await QRCode.toCanvas(canvas, trimmedUrl, {
          width: 1024,
          margin: 2,
          errorCorrectionLevel: includeLogo ? "H" : "M",
          color: {
            dark: palette.dark,
            light: palette.light,
          },
        });

        if (includeLogo && !cancelled) {
          const ctx = canvas.getContext("2d");
          if (ctx) {
            const img = new window.Image();
            img.crossOrigin = "anonymous";
            img.src = "/logo.png";
            await new Promise<void>((resolve) => {
              img.onload = () => {
                if (cancelled) return resolve();
                const plateSize = canvas.width * 0.24;
                const plateX = (canvas.width - plateSize) / 2;
                const plateY = (canvas.height - plateSize) / 2;
                const radius = 24;

                ctx.fillStyle = palette.plate;
                ctx.beginPath();
                ctx.roundRect(plateX, plateY, plateSize, plateSize, radius);
                ctx.fill();

                const logoSize = plateSize * 0.78;
                const logoX = (canvas.width - logoSize) / 2;
                const logoY = (canvas.height - logoSize) / 2;
                ctx.drawImage(img, logoX, logoY, logoSize, logoSize);
                resolve();
              };
              img.onerror = () => resolve();
            });
          }
        }

        const svg = await QRCode.toString(trimmedUrl, {
          type: "svg",
          margin: 2,
          errorCorrectionLevel: includeLogo ? "H" : "M",
          color: {
            dark: palette.dark,
            light: palette.light,
          },
        });

        if (!cancelled) {
          setRenderError(null);
          setSvgMarkup(svg);
        }
      } catch (err) {
        if (!cancelled) {
          setRenderError(
            err instanceof Error ? err.message : "Could not generate QR code."
          );
        }
      }
    }

    void renderQr();
    return () => {
      cancelled = true;
    };
  }, [trimmedUrl, theme, includeLogo]);

  const slugName = () => {
    const clean = url
      .replace(/^https?:\/\//, "")
      .replace(/[^a-z0-9]+/gi, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40);
    return clean || "8beat-qr";
  };

  const downloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `${slugName()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const downloadSvg = () => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = `${slugName()}.svg`;
    link.href = objectUrl;
    link.click();
    URL.revokeObjectURL(objectUrl);
  };

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
      {/* Controls */}
      <div className="md:col-span-7 space-y-5 bg-surface border border-border-color rounded-lg p-6">
        <div>
          <label className="block text-text-secondary text-xs mb-1.5 uppercase tracking-wide">
            Target URL
          </label>
          <div className="flex gap-2">
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://8beat.org"
              className="flex-1 bg-background border border-border-color rounded px-3 py-2.5 text-text-primary text-sm placeholder:text-text-secondary/50 focus:outline-none focus:border-accent font-mono"
            />
            <button
              type="button"
              onClick={() => void copyUrl()}
              className="px-3 py-2 rounded border border-border-color hover:border-accent text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
              title="Copy URL"
            >
              {copied ? <Check size={16} className="text-accent" /> : <Copy size={16} />}
            </button>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {QUICK_PRESETS.map((preset) => (
              <button
                key={preset.url}
                type="button"
                onClick={() => setUrl(preset.url)}
                className="px-2.5 py-1 rounded border border-border-color bg-background hover:border-accent text-[11px] text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-text-secondary text-xs mb-2 uppercase tracking-wide">
            Color Style
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {(Object.keys(THEMES) as ThemePreset[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setTheme(key)}
                className={`px-3 py-2.5 rounded border text-xs text-left transition-colors cursor-pointer ${
                  theme === key
                    ? "border-accent bg-accent/10 text-text-primary font-semibold"
                    : "border-border-color bg-background text-text-secondary hover:text-text-primary"
                }`}
              >
                {THEMES[key].label}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-sm text-text-primary cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={includeLogo}
            onChange={(e) => setIncludeLogo(e.target.checked)}
            className="accent-accent"
          />
          Embed Eight Beat Measure logo in center (PNG download)
        </label>

        {error && <p className="text-xs text-red-400">{error}</p>}

        <div className="pt-3 border-t border-border-color flex flex-wrap gap-3">
          <button
            type="button"
            onClick={downloadPng}
            disabled={Boolean(error)}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-accent hover:bg-accent-hover text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
          >
            <Download size={15} />
            Download PNG (1024px)
          </button>
          <button
            type="button"
            onClick={downloadSvg}
            disabled={Boolean(error) || !svgMarkup}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded border border-border-color hover:border-accent text-text-primary text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
          >
            <Download size={15} />
            Download SVG
          </button>
        </div>
      </div>

      {/* Live Preview */}
      <div className="md:col-span-5 bg-surface border border-border-color rounded-lg p-6 flex flex-col items-center">
        <div className="w-full max-w-[300px] aspect-square rounded overflow-hidden border border-border-color bg-background flex items-center justify-center">
          <canvas
            ref={canvasRef}
            className="w-full h-full object-contain"
            aria-label={`QR code for ${url}`}
          />
        </div>
        <p className="mt-4 text-xs text-text-secondary font-mono text-center break-all">
          {url.trim() || "—"}
        </p>
      </div>
    </div>
  );
}
