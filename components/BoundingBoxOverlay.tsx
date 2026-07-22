"use client";

import { useRef, useEffect, useState } from "react";

interface BoundingBoxOverlayProps {
  imageUrl: string;
  bbox: [number, number, number, number]; // [x, y, width, height] in original image pixels
  present: boolean;
  confidence: number;
}

export default function BoundingBoxOverlay({
  imageUrl,
  bbox,
  present,
  confidence,
}: BoundingBoxOverlayProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [scale, setScale] = useState({ x: 1, y: 1 });
  const [naturalSize, setNaturalSize] = useState({ w: 0, h: 0 });

  // Recalculate scale whenever the image renders or the window resizes
  useEffect(() => {
    const recalc = () => {
      const img = imgRef.current;
      if (!img || !img.naturalWidth) return;
      setNaturalSize({ w: img.naturalWidth, h: img.naturalHeight });
      setScale({
        x: img.clientWidth / img.naturalWidth,
        y: img.clientHeight / img.naturalHeight,
      });
    };

    const img = imgRef.current;
    if (img) {
      img.addEventListener("load", recalc);
      recalc(); // in case already loaded
    }

    window.addEventListener("resize", recalc);
    return () => {
      img?.removeEventListener("load", recalc);
      window.removeEventListener("resize", recalc);
    };
  }, [imageUrl]);

  const [bx, by, bw, bh] = bbox;
  const scaledBox = {
    left: bx * scale.x,
    top: by * scale.y,
    width: bw * scale.x,
    height: bh * scale.y,
  };

  return (
    <div ref={containerRef} className="relative inline-block w-full">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={imageUrl}
        alt="Uploaded document"
        className="w-full h-auto rounded-lg object-contain"
      />

      {present && naturalSize.w > 0 && (
        <div
          className="absolute border-2 border-amber-400 bg-amber-400/10 rounded-sm pointer-events-none"
          style={{
            left: scaledBox.left,
            top: scaledBox.top,
            width: scaledBox.width,
            height: scaledBox.height,
          }}
        >
          {/* Label pinned to top of the box */}
          <span className="absolute -top-6 left-0 bg-amber-400 text-amber-950 text-xs font-semibold px-1.5 py-0.5 rounded whitespace-nowrap">
            Signature · {(confidence * 100).toFixed(0)}%
          </span>
        </div>
      )}
    </div>
  );
}
