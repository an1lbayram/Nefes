import type { ShareCardText } from "@/lib/share-card";

export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1350;

const SERIF = '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, "Times New Roman", serif';
const SANS = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

const C = { paper: "#f5f1ea", ink: "#1f2a2b", soft: "#4a5556", faint: "#5c6567", green: "#2c5a4c", tint: "#e2ebe5", line: "#d9d1c4" };

/** Largest font size, up to `max`, at which `text` fits in `width`. */
function fit(ctx: CanvasRenderingContext2D, text: string, weight: string, family: string, max: number, width: number): number {
  let size = max;
  ctx.font = `${weight} ${size}px ${family}`;
  while (size > 16 && ctx.measureText(text).width > width) {
    size -= 4;
    ctx.font = `${weight} ${size}px ${family}`;
  }
  return size;
}

/** Draws the share image. Only the text passed in appears on it. */
export function drawShareCard(canvas: HTMLCanvasElement, text: ShareCardText): void {
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const pad = 96;
  const width = CARD_WIDTH - pad * 2;

  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // A soft arc in the corner, echoing the leaf mark.
  ctx.fillStyle = C.tint;
  ctx.beginPath();
  ctx.arc(CARD_WIDTH, 0, 420, 0, Math.PI * 2);
  ctx.fill();

  // Brand: leaf mark and name.
  ctx.save();
  ctx.translate(pad, pad);
  ctx.scale(3, 3);
  ctx.strokeStyle = C.green;
  ctx.lineWidth = 1.8;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke(new Path2D("M5 19c8 0 14-6 14-14C11 5 5 10 5 17v2Zm0 0c3-5 6-8 10-10"));
  ctx.restore();
  ctx.fillStyle = C.green;
  ctx.textBaseline = "middle";
  ctx.font = `700 56px ${SANS}`;
  ctx.fillText("Nefes", pad + 88, pad + 36);

  // The figure and its caption.
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = C.ink;
  fit(ctx, text.figure, "700", SERIF, 360, width);
  ctx.fillText(text.figure, pad, 640);
  const captionSize = fit(ctx, text.caption, "600", SANS, 76, width);
  ctx.fillText(text.caption, pad, 640 + Math.max(96, captionSize * 1.35));

  let y = 860;
  if (text.milestone) {
    const size = fit(ctx, text.milestone, "600", SANS, 46, width - 64);
    const w = ctx.measureText(text.milestone).width + 64;
    ctx.fillStyle = C.green;
    ctx.beginPath();
    ctx.roundRect(pad, y, w, size + 44, (size + 44) / 2);
    ctx.fill();
    ctx.fillStyle = C.paper;
    ctx.textBaseline = "middle";
    ctx.fillText(text.milestone, pad + 32, y + (size + 44) / 2 + 2);
    ctx.textBaseline = "alphabetic";
    y += size + 44 + 56;
  }
  if (text.money) {
    ctx.fillStyle = C.soft;
    fit(ctx, text.money, "500", SANS, 48, width);
    ctx.fillText(text.money, pad, y + 40);
  }

  // Footer.
  ctx.fillStyle = C.green;
  ctx.fillRect(pad, CARD_HEIGHT - pad - 64, 140, 10);
  ctx.fillStyle = C.faint;
  fit(ctx, text.footer, "500", SANS, 36, width);
  ctx.fillText(text.footer, pad, CARD_HEIGHT - pad);
}

export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), "image/png"));
}
