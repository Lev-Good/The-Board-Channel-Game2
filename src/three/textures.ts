import * as THREE from 'three';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function drawChannelEmblemOn2D(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  customImg: HTMLImageElement | null
) {
  if (customImg) {
    ctx.save();
    drawRoundedRect(ctx, cx - size * 0.45, cy - size * 0.45, size * 0.9, size * 0.9, size * 0.22);
    ctx.clip();
    ctx.drawImage(customImg, cx - size * 0.45, cy - size * 0.45, size * 0.9, size * 0.9);
    ctx.restore();
    return;
  }

  const r = size * 0.45;
  ctx.save();
  const grad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  grad.addColorStop(0, '#FF6B3D');
  grad.addColorStop(0.55, '#FF4B2B');
  grad.addColorStop(1, '#F59E0B');

  drawRoundedRect(ctx, cx - r, cy - r, r * 2, r * 2, r * 0.45);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = size * 0.04;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();

  // Inner dark screen
  const sw = r * 1.44;
  const sh = r * 1.1;
  drawRoundedRect(ctx, cx - sw / 2, cy - sh / 2 - r * 0.08, sw, sh, r * 0.25);
  ctx.fillStyle = '#0F172A';
  ctx.fill();
  ctx.lineWidth = size * 0.024;
  ctx.strokeStyle = '#38BDF8';
  ctx.stroke();

  // Play triangle
  const tri = r * 0.34;
  ctx.beginPath();
  ctx.moveTo(cx - tri * 0.5, cy - r * 0.08 - tri * 0.8);
  ctx.lineTo(cx + tri * 0.95, cy - r * 0.08);
  ctx.lineTo(cx - tri * 0.5, cy - r * 0.08 + tri * 0.8);
  ctx.closePath();
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();

  // Stand bar
  drawRoundedRect(ctx, cx - sw * 0.36, cy + sh * 0.52, sw * 0.72, r * 0.14, r * 0.07);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();
}

export function createTrackTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Sleek dark slate asphalt base
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle surface grain
  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 25 + Math.floor(Math.random() * 25);
    ctx.fillStyle = `rgba(${v + 15}, ${v + 25}, ${v + 42}, 0.32)`;
    ctx.fillRect(x, y, 2, 3);
  }

  // Outer glowing sky-blue lane borders
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(10, 0, 12, 512);
  ctx.fillRect(490, 0, 12, 512);

  // 3-lane dashed dividers at 1/3 and 2/3 widths
  ctx.fillStyle = 'rgba(248, 250, 252, 0.72)';
  const dashCount = 4;
  const step = 512 / dashCount;
  for (let i = 0; i < dashCount; i++) {
    const y = i * step + 18;
    drawRoundedRect(ctx, 168, y, 10, step - 42, 4);
    ctx.fill();
    drawRoundedRect(ctx, 334, y, 10, step - 42, 4);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 10);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createBuildingFacadeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(0, 0, 256, 512);

  // Crisp modern architectural window grid
  const cols = 4;
  const rows = 10;
  const padX = 14;
  const padY = 12;
  const cellW = (256 - padX * (cols + 1)) / cols;
  const cellH = (512 - padY * (rows + 1)) / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = padX + c * (cellW + padX);
      const wy = padY + r * (cellH + padY);
      const lit = (r * 7 + c * 3) % 5 === 0;
      ctx.fillStyle = lit ? '#BAE6FD' : '#38BDF8';
      drawRoundedRect(ctx, wx, wy, cellW, cellH, 4);
      ctx.fill();

      // Window highlight reflection
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.fillRect(wx + 3, wy + 3, cellW * 0.35, cellH - 6);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createChannelEmblemTexture(
  customImg: HTMLImageElement | null,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 256, 256);
  drawChannelEmblemOn2D(ctx, 128, 128, 232, customImg);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createBillboardTexture(
  channelName: string,
  phrase: string,
  customImg: HTMLImageElement | null,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, 512, 256);
  bg.addColorStop(0, '#0F172A');
  bg.addColorStop(1, '#1E293B');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 256);

  // Subtle top/bottom accent strips
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(0, 0, 512, 10);
  ctx.fillStyle = '#FF5A36';
  ctx.fillRect(0, 246, 512, 10);

  // Channel logo on the right (RTL)
  drawChannelEmblemOn2D(ctx, 422, 128, 124, customImg);

  // Hebrew RTL typography
  ctx.save();
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 44px Rubik, system-ui, sans-serif';
  ctx.fillText(channelName || 'ערוץ הלוח', 338, 108, 305);

  ctx.fillStyle = '#38BDF8';
  ctx.font = '600 25px Heebo, system-ui, sans-serif';
  ctx.fillText(phrase, 338, 162, 305);

  ctx.fillStyle = '#F59E0B';
  ctx.font = '700 20px Heebo, system-ui, sans-serif';
  ctx.fillText('▶ תפסו את בועות הכוח!', 338, 206, 305);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.55)');
  grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.24)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
