import { useRef, useState } from 'react';
import { motion } from 'framer-motion';

interface ImageCropModalProps {
  imageSrc: string;
  mode: 'avatar' | 'banner';
  onCancel: () => void;
  onConfirm: (croppedDataUrl: string) => void;
}

export function ImageCropModal({
  imageSrc,
  mode,
  onCancel,
  onConfirm
}: ImageCropModalProps) {
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);

  const isAvatar = mode === 'avatar';

  const handlePointerDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      ox: offset.x,
      oy: offset.y
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setOffset({
      x: dragStartRef.current.ox + dx,
      y: dragStartRef.current.oy + dy
    });
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
  };

  const handleSave = () => {
    const img = imgRef.current;
    const frame = frameRef.current;
    if (!img || !frame) {
      onConfirm(imageSrc);
      return;
    }

    const frameRect = frame.getBoundingClientRect();
    const imgRect = img.getBoundingClientRect();

    const outW = isAvatar ? 512 : 1080;
    const outH = isAvatar
      ? 512
      : Math.max(240, Math.round(outW * (frameRect.height / Math.max(frameRect.width, 1))));
    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      onConfirm(imageSrc);
      return;
    }

    // Map visible frame rect onto the natural image coordinates (1:1 aspect ratio)
    const scaleX = img.naturalWidth / imgRect.width;
    const scaleY = img.naturalHeight / imgRect.height;

    const sx = (frameRect.left - imgRect.left) * scaleX;
    const sy = (frameRect.top - imgRect.top) * scaleY;
    const sw = frameRect.width * scaleX;
    const sh = frameRect.height * scaleY;

    ctx.fillStyle = '#080412';
    ctx.fillRect(0, 0, outW, outH);
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);

    onConfirm(canvas.toDataURL('image/jpeg', 0.92));
  };

  return (
    <div
      className="fixed inset-0 z-[98] mx-auto flex max-w-[430px] flex-col justify-between bg-[#080412]/96 px-5 pb-6 pt-[max(env(safe-area-inset-top,0px),42px)] text-white backdrop-blur-xl"
      onClick={onCancel}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        onClick={(e) => e.stopPropagation()}
        className="flex flex-1 flex-col justify-between gap-4"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[0.66rem] font-extrabold uppercase tracking-widest text-purple-300">
              {isAvatar ? 'Налаштування аватара' : 'Налаштування шапки'}
            </p>
            <h2 className="text-[1.05rem] font-extrabold text-white">
              Перетягни та масштабуй фото
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-sm text-white/80 hover:text-white"
          >
            ✕
          </button>
        </div>

        {/* Interactive Drag & Zoom Stage */}
        <div className="flex flex-1 flex-col items-center justify-center">
          <div
            ref={frameRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={`relative flex cursor-grab touch-none items-center justify-center overflow-hidden border-2 border-purple-400/80 bg-black/70 shadow-[0_0_36px_rgba(139,92,246,0.4)] active:cursor-grabbing ${
              isAvatar ? 'h-60 w-60 rounded-full' : 'h-48 w-full rounded-3xl'
            }`}
          >
            <img
              ref={imgRef}
              src={imageSrc}
              alt="Crop preview"
              draggable={false}
              style={{
                transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`
              }}
              className="pointer-events-none h-auto w-full shrink-0 max-h-none max-w-none select-none"
            />
          </div>

          <p className="mt-3 text-[0.72rem] text-white/50">
            Рухай пальцем або мишкою, щоб вирівняти кадр
          </p>
        </div>

        {/* Zoom Slider + Reset + Actions */}
        <div className="tc-card space-y-3.5 p-4">
          <div className="flex items-center justify-between text-[0.74rem]">
            <span className="font-bold text-white/70">Масштаб</span>
            <div className="flex items-center gap-3">
              <span className="font-mono font-extrabold text-purple-200">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => {
                  setZoom(1);
                  setOffset({ x: 0, y: 0 });
                }}
                className="cursor-pointer rounded-full border border-white/12 bg-white/[0.05] px-2.5 py-0.5 text-[0.68rem] font-bold text-white/75 hover:text-white"
              >
                ↺ Скинути
              </button>
            </div>
          </div>

          <input
            type="range"
            min={1}
            max={3}
            step={0.02}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="w-full cursor-pointer accent-purple-500"
          />

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={onCancel}
              className="tc-btn-secondary !px-2 !tracking-normal py-2.5 text-[0.76rem]"
            >
              Скасувати
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="tc-btn-primary !px-2 !tracking-normal py-2.5 text-[0.76rem]"
            >
              Зберегти
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
