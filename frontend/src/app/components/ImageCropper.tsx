"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  file: File;
  onDone: (blob: Blob) => void;
  onCancel: () => void;
};

export default function ImageCropper({ file, onDone, onCancel }: Props) {
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [x, setX] = useState<number>(10);
  const [y, setY] = useState<number>(10);
  const [w, setW] = useState<number>(80);
  const [h, setH] = useState<number>(80);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setImgUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const drawPreview = () => {
    const img = imgRef.current;
    const canvas = previewCanvasRef.current;
    if (!img || !canvas) return;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    if (!iw || !ih) return;
    const rx = Math.round((x / 100) * iw);
    const ry = Math.round((y / 100) * ih);
    const rw = Math.round((w / 100) * iw);
    const rh = Math.round((h / 100) * ih);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    // Scale preview to fit canvas size
    const targetW = 240;
    const targetH = 240;
    canvas.width = targetW;
    canvas.height = targetH;
    ctx.clearRect(0, 0, targetW, targetH);
    // Compute aspect fit
    const scale = Math.min(targetW / rw, targetH / rh);
    const dw = Math.round(rw * scale);
    const dh = Math.round(rh * scale);
    const dx = Math.round((targetW - dw) / 2);
    const dy = Math.round((targetH - dh) / 2);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, rx, ry, rw, rh, dx, dy, dw, dh);
  };

  useEffect(() => {
    const handler = () => drawPreview();
    const img = imgRef.current;
    if (img) img.onload = handler;
    return () => { if (img) img.onload = null; };
  }, [imgUrl]);

  useEffect(() => {
    drawPreview();
  }, [x, y, w, h]);

  const doCrop = async () => {
    const img = imgRef.current;
    if (!img) return;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const rx = Math.round((x / 100) * iw);
    const ry = Math.round((y / 100) * ih);
    const rw = Math.round((w / 100) * iw);
    const rh = Math.round((h / 100) * ih);
    const canvas = document.createElement("canvas");
    canvas.width = rw;
    canvas.height = rh;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, rx, ry, rw, rh, 0, 0, rw, rh);
    canvas.toBlob((blob) => { if (blob) onDone(blob); }, file.type);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 rounded p-4 w-[90vw] max-w-2xl shadow-lg">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border rounded p-2 flex flex-col items-center gap-2">
            {imgUrl && <img ref={imgRef} src={imgUrl} alt="" className="max-h-0 w-0 opacity-0" />}
            <canvas ref={previewCanvasRef} className="border rounded bg-black/5 dark:bg-white/10" />
            <span className="text-xs opacity-70">Önizleme</span>
          </div>
          <div className="space-y-3">
            <div>
              <label className="text-sm">X%</label>
              <input type="range" min={0} max={100} value={x} onChange={(e) => setX(parseInt(e.target.value))} />
            </div>
            <div>
              <label className="text-sm">Y%</label>
              <input type="range" min={0} max={100} value={y} onChange={(e) => setY(parseInt(e.target.value))} />
            </div>
            <div>
              <label className="text-sm">Genişlik%</label>
              <input type="range" min={10} max={100} value={w} onChange={(e) => setW(parseInt(e.target.value))} />
            </div>
            <div>
              <label className="text-sm">Yükseklik%</label>
              <input type="range" min={10} max={100} value={h} onChange={(e) => setH(parseInt(e.target.value))} />
            </div>
          </div>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button className="border px-3 py-1 rounded" onClick={onCancel}>Vazgeç</button>
          <button className="border px-3 py-1 rounded" onClick={doCrop}>Kırp ve Yükle</button>
        </div>
      </div>
    </div>
  );
}