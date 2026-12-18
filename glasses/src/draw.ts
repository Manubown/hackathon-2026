/** Monochrome frames for the G2 image containers. White on black, no extra dependencies. */

export type MarkKind = "fall" | "ok" | "no";

export function paintIcon(ctx: CanvasRenderingContext2D, kind: MarkKind, width: number, height: number) {
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = "#fff";
  ctx.fillStyle = "#fff";
  ctx.lineWidth = Math.max(3, Math.round(width / 16));
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  if (kind === "fall") {
    ctx.beginPath();
    ctx.moveTo(width / 2, height * 0.1);
    ctx.lineTo(width * 0.9, height * 0.88);
    ctx.lineTo(width * 0.1, height * 0.88);
    ctx.closePath();
    ctx.stroke();
    const x = width / 2 - 2;
    ctx.fillRect(x, height * 0.36, 4, height * 0.28);
    ctx.fillRect(x, height * 0.72, 4, 4);
    return;
  }
  if (kind === "ok") {
    ctx.beginPath();
    ctx.moveTo(width * 0.18, height * 0.52);
    ctx.lineTo(width * 0.4, height * 0.74);
    ctx.lineTo(width * 0.82, height * 0.26);
    ctx.stroke();
    return;
  }
  ctx.beginPath();
  ctx.moveTo(width * 0.22, height * 0.22);
  ctx.lineTo(width * 0.78, height * 0.78);
  ctx.moveTo(width * 0.78, height * 0.22);
  ctx.lineTo(width * 0.22, height * 0.78);
  ctx.stroke();
}

export function paintSpark(ctx: CanvasRenderingContext2D, samples: number[], width: number, height: number) {
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, width, height);
  if (samples.length < 2) return;
  const min = Math.min(...samples);
  const max = Math.max(...samples);
  const span = max - min || 1;
  const left = 2;
  const right = width - 34;
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 2;
  ctx.beginPath();
  samples.forEach((value, index) => {
    const x = left + (index / (samples.length - 1)) * (right - left);
    const y = height - 3 - ((value - min) / span) * (height - 6);
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.fillStyle = "#fff";
  ctx.font = "bold 12px sans-serif";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillText("sim", width - 2, height / 2);
}

export function paintBlank(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, width, height);
}

function png(width: number, height: number, paint: (ctx: CanvasRenderingContext2D) => void): Promise<Uint8Array> {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return Promise.reject(new Error("no canvas"));
  paint(ctx);
  return new Promise((resolve, reject) => {
    canvas.toBlob(async (blob) => {
      if (!blob) {
        reject(new Error("toBlob failed"));
        return;
      }
      resolve(new Uint8Array(await blob.arrayBuffer()));
    }, "image/png");
  });
}

export function pngIcon(kind: MarkKind, width: number, height: number): Promise<Uint8Array> {
  return png(width, height, (ctx) => paintIcon(ctx, kind, width, height));
}

export function pngSpark(samples: number[], width: number, height: number): Promise<Uint8Array> {
  return png(width, height, (ctx) => paintSpark(ctx, samples, width, height));
}

export function pngBlank(width: number, height: number): Promise<Uint8Array> {
  return png(width, height, (ctx) => paintBlank(ctx, width, height));
}
