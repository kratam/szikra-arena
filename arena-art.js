'use strict';

const arenaArt = (() => {
  const materials = {
    jam: ['#9d455a', '#c95b6c', '#f1a08a', '#b84b65'],
    toast: ['#a96343', '#c57f4d', '#f3c580', '#d58e55'],
    bush: ['#477557', '#679650', '#adcb61', '#729e56'],
    rock: ['#7a8a74', '#9ba48a', '#c8c89f', '#b5b28e'],
    citrus: ['#b57b35', '#db9a43', '#ffed99', '#f4bb51'],
    bowl: ['#7483a8', '#9895bd', '#f3e5e9', '#8f80b4'],
    island: ['#876057', '#aa7868', '#e7bd91', '#bb8c73'],
    wafer: ['#a15e5d', '#bc796c', '#efc29c', '#db9d7d'],
    cookie: ['#946449', '#b58258', '#e6bd84', '#cb965e']
  };

  function box(ctx, x, y, width, height, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fill();
  }

  function oval(ctx, x, y, width, height, color, angle = 0) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, width, height, angle, 0, Math.PI * 2);
    ctx.fill();
  }

  function line(ctx, color, width, x1, y1, x2, y2) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function tileFloor(ctx, map, bounds) {
    const { left, top, right, bottom } = bounds;
    const [base, accent, light] = map.floor;
    box(ctx, left, top, right - left, bottom - top, 26, base);
    if (map.theme === 'picnic') {
      ctx.globalAlpha = .25;
      for (let x = left + 10; x < right; x += 116) box(ctx, x, top, 53, bottom - top, 0, accent);
      for (let y = top + 8; y < bottom; y += 116) box(ctx, left, y, right - left, 53, 0, accent);
      ctx.globalAlpha = .37;
      for (let x = left + 14; x < right; x += 116) line(ctx, light, 2, x, top, x, bottom);
      for (let y = top + 12; y < bottom; y += 116) line(ctx, light, 2, left, y, right, y);
      ctx.globalAlpha = 1;
    } else if (map.theme === 'garden') {
      ctx.strokeStyle = '#dce4a7';
      ctx.lineWidth = 128;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(left + 32, top + 455);
      ctx.bezierCurveTo(left + 390, top + 310, right - 420, bottom - 110, right - 16, top + 324);
      ctx.stroke();
      for (let index = 0; index < 70; index += 1) {
        const x = left + 21 + (index * 197 % (right - left - 42));
        const y = top + 21 + (index * 113 % (bottom - top - 42));
        oval(ctx, x, y, 4 + index % 4, 2, index % 3 === 0 ? '#e5e9ad' : '#92b471', -.55);
        if (index % 7 === 0) oval(ctx, x + 7, y + 2, 2.5, 2.5, '#fff0ac');
      }
    } else if (map.theme === 'counter') {
      for (let row = 0; top + row * 116 < bottom; row += 1) {
        for (let column = 0; left + column * 116 < right; column += 1) {
          const x = left + column * 116;
          const y = top + row * 116;
          box(ctx, x + 3, y + 3, 110, 110, 8, (row + column * 3) % 4 ? '#90ccc3' : '#a2d6c6');
          if ((row + column) % 3 === 0) {
            oval(ctx, x + 58, y + 58, 12, 12, '#a9dbca');
            oval(ctx, x + 58, y + 58, 4, 4, '#73b9b3');
          }
        }
      }
    } else {
      ctx.globalAlpha = .24;
      for (let y = top + 94; y < bottom; y += 128) {
        ctx.strokeStyle = light;
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let x = left - 35; x < right + 50; x += 103) {
          ctx.quadraticCurveTo(x + 25, y + 15, x + 51, y);
          ctx.quadraticCurveTo(x + 77, y - 15, x + 103, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = .49;
      for (let index = 0; index < 53; index += 1) {
        const x = left + 24 + (index * 193 % (right - left - 48));
        const y = top + 24 + (index * 127 % (bottom - top - 48));
        oval(ctx, x, y, 6, 2, [accent, light, '#efbbb2'][index % 3], (index % 7) * .58);
      }
      ctx.globalAlpha = 1;
    }
  }

  function drawFloor(ctx, map, bounds) {
    const { left, top, right, bottom } = bounds;
    const [base, , light, rim, side] = map.floor;
    const width = right - left;
    const height = bottom - top;
    box(ctx, left - 12, top + 9, width + 24, height + 16, 29, '#101925');
    box(ctx, left - 7, top + 1, width + 14, height + 13, 27, side);
    box(ctx, left - 7, top - 7, width + 14, height + 14, 30, rim);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(left, top, width, height, 24);
    ctx.clip();
    tileFloor(ctx, map, bounds);

    const lighting = ctx.createLinearGradient(0, top, 0, bottom);
    lighting.addColorStop(0, '#fff7df34');
    lighting.addColorStop(.46, base + '00');
    lighting.addColorStop(1, side + '3d');
    ctx.fillStyle = lighting;
    ctx.fillRect(left, top, width, height);

    ctx.strokeStyle = light + 'a0';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(left + 12, top + 12, width - 24, height - 24, 16);
    ctx.stroke();
    ctx.restore();

    for (const { x, y, w, h, radius } of map.covers) {
      box(ctx, x + 13, y + 18, w + 9, h + 8, radius + 3, '#34312c29');
      box(ctx, x + 5, y + 8, w + 4, h + 6, radius, '#34312c38');
    }
  }

  function drawCover(ctx, { kind, x, y, w, h, radius, height }) {
    const [side, middle, light, inside] = materials[kind];
    const top = y - height;
    box(ctx, x, top + 7, w, h + height - 7, radius, side);
    box(ctx, x + 2, top + 7, w - 4, h + height - 14, radius, middle);
    box(ctx, x + 6, top + 3, w - 12, h + 6, Math.max(12, radius - 6), light);
    box(ctx, x + 9, top + 8, w - 18, h - 9, Math.max(10, radius - 9), inside);
    const cx = x + w / 2;
    const cy = top + h / 2;
    if (kind === 'jam' || kind === 'bowl') {
      oval(ctx, cx, cy + 2, w * .34, h * .33, kind === 'jam' ? '#e18187' : '#d4c5dc');
      oval(ctx, cx, cy + 2, w * .29, h * .28, kind === 'jam' ? '#bc4e6d' : '#a58dc0');
      for (let i = 0; i < 5; i += 1) {
        const angle = 1.1 + i * Math.PI * 2 / 5;
        oval(ctx, cx + Math.cos(angle) * w * .2, cy + Math.sin(angle) * h * .18, 5, 3.5, light + 'cf', angle);
      }
      if (kind === 'jam') {
        box(ctx, cx - w * .23, y + h - 27, w * .46, 13, 4, '#f4cba7');
        oval(ctx, cx, y + h - 20, 6, 4, '#c86d79');
      }
    } else if (kind === 'citrus') {
      oval(ctx, cx, cy, w * .34, h * .34, '#e8a747');
      for (let i = 0; i < 8; i += 1) {
        const angle = i * Math.PI / 4;
        line(ctx, '#fff0af', 2, cx, cy, cx + Math.cos(angle) * w * .33, cy + Math.sin(angle) * h * .33);
      }
      oval(ctx, cx, cy, 5, 5, '#fff0af');
    } else if (kind === 'bush') {
      const foliage = [[-.21, -.12, .23], [.02, -.19, .23], [.21, -.03, .22], [-.17, .15, .22], [.11, .13, .23]];
      for (const [dx, dy, size] of foliage) {
        oval(ctx, cx + dx * w, cy + dy * h, size * w, size * h, '#82aa56');
        oval(ctx, cx + (dx - .055) * w, cy + (dy - .055) * h, size * w * .58, size * h * .52, light);
      }
      for (const [dx, dy] of [[-.17, -.08], [.09, -.12], [.18, .16], [-.09, .18]]) {
        oval(ctx, cx + dx * w, cy + dy * h, 5, 5, '#f4c45c');
      }
    } else if (kind === 'wafer') {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x + 13, top + 11, w - 26, h - 16, 13);
      ctx.clip();
      for (let offset = -h; offset < w + h; offset += 16) {
        line(ctx, light + 'b0', 2, x + offset, top + 7, x + offset + h, top + h);
        line(ctx, middle + 'a0', 1.5, x + offset, top + h, x + offset + h, top + 7);
      }
      ctx.restore();
    } else if (kind === 'toast' || kind === 'cookie') {
      for (let index = 0; index < 11; index += 1) {
        const angle = index * 2.4;
        const distance = Math.sqrt((index + 1) / 12) * .32;
        oval(ctx, cx + Math.cos(angle) * w * distance, cy + Math.sin(angle) * h * distance,
          kind === 'cookie' ? 5 : 3.5, 2.7, kind === 'cookie' ? '#815449' : '#e5a060', angle);
      }
    } else {
      const inset = kind === 'rock' ? 14 : 11;
      box(ctx, x + inset, top + inset, w - 2 * inset, h - 2 * inset, 11, light + '79');
      if (kind === 'island') {
        const horizontal = w > h;
        for (let groove = 0; groove < 3; groove += 1) {
          const offset = (groove + 1) / 4;
          const gx = x + w * offset;
          const gy = top + h * offset;
          if (horizontal) line(ctx, middle + '80', 2, x + 18, gy, x + w - 18, gy);
          else line(ctx, middle + '80', 2, gx, top + 18, gx, top + h - 18);
        }
      }
    }
  }

  return { drawFloor, drawCover };
})();
