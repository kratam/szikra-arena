'use strict';

const arenaArt = (() => {
  const pictures = new Map();

  // Kivágási téglalapok a két átlátszó tárgylapon.
  const sprites = {
    shrine: ['garden-props', 82, 10, 365, 480],
    bamboo: ['garden-props', 524, 15, 470, 470],
    cart: ['garden-props', 1065, 19, 414, 468],
    stone: ['garden-props', 40, 540, 423, 442],
    jam: ['garden-props', 548, 541, 435, 449],
    bush: ['garden-props', 1037, 529, 466, 452],
    toast: ['kitchen-props', 43, 35, 426, 445],
    wafer: ['kitchen-props', 566, 36, 406, 442],
    cookie: ['kitchen-props', 1046, 31, 455, 457],
    island: ['kitchen-props', 40, 543, 433, 457],
    bowl: ['kitchen-props', 531, 526, 465, 484],
    citrus: ['kitchen-props', 1034, 527, 470, 482]
  };
  sprites.rock = sprites.stone;
  const floors = ['picnic', 'garden', 'counter', 'bakery'];

  function paintCover(ctx, kind, x, y, w, h, height) {
    const [sheet, sx, sy, sw, sh] = sprites[kind];
    const image = pictures.get(sheet);
    if (!image) return false;
    const columns = Math.max(1, Math.round(w / (h * 1.24)));
    const rows = Math.max(1, Math.round(h / w));
    const width = w / columns;
    const depth = h / rows;
    const margin = kind === 'shrine' ? 10 : 4;
    ctx.save();
    ctx.fillStyle = '#18172b55';
    ctx.beginPath();
    ctx.roundRect(x + 4, y + 8, w, h, Math.min(24, w/2, h/2));
    ctx.fill();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < columns; c++) {
        ctx.drawImage(image, sx, sy, sw, sh,
          x + c*width - margin, y + r*depth - height,
          width + 2*margin, depth + height + 4);
      }
    }
    ctx.restore();
    return true;
  }

  function loadPictures(redraw) {
    for (const theme of ['spring', 'beach', 'moon', 'floors', 'garden-props', 'kitchen-props']) {
      const image = new Image();
      image.onload = () => {
        pictures.set(theme, image);
        redraw(theme);
      };
      image.src = 'art/' + theme + '.webp';
    }
  }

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

  // A pálya peremén is marad hely a magasra ugró karakternek.
  function drawBorder(ctx, map) {
    const green = ['spring', 'garden'].includes(map.theme);
    const ocean = ['beach', 'moon'].includes(map.theme);
    const colors = green ? ['#174343','#2b6b50','#50905b','#88c462'] :
      ocean ? ['#152d52','#1a4466','#296488','#489ba6'] :
      ['#442d46','#62405a','#945869','#da8b80'];
    ctx.fillStyle = colors[0];
    ctx.fillRect(0,-120,1536,1030);
    for (const [y,side] of [[99,-1],[750,1]]) {
      for (let i=0;i<165;i++) {
        const x = (i*227)%1560;
        const cy = y + side*((i*129)%205);
        const size = 20 + i%13;
        const turn = Math.sin(i*12);
        oval(ctx,x,cy,size*1.6,size,colors[0],turn);
        oval(ctx,x,cy-7,size*1.5,size*.95,colors[1],turn);
        oval(ctx,x-8,cy-13,size,size*.53,colors[2],turn);
        if (i%4 === 0) oval(ctx,x-10,cy-16,9,3,colors[3],turn);
        if (map.theme === 'spring' && i%5 === 0) {
          for (let n=0;n<5;n++) oval(ctx,x+9*Math.cos(n*1.257),cy+9*Math.sin(n*1.257),9,7,'#f195ab',n*1.257);
          oval(ctx,x,cy,5,5,'#ffec92');
        }
      }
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
    const index = floors.indexOf(map.theme);
    const image = pictures.get(index < 0 ? map.theme : 'floors');
    if (image && index >= 0) {
      const w = image.width / 2;
      const h = image.height / 2;
      ctx.drawImage(image, index % 2 * w + 3, Math.floor(index / 2) * h + 3, w - 6, h - 6, left, top, width, height);
    } else if (image) ctx.drawImage(image, left, top, width, height);
    else tileFloor(ctx, map, bounds);

    if (!image) {
      // Finom színváltások és a pálya szélei felé sötétedő felület.
      for (let i = 0; i < 32; i++) {
        const x = left + (i*271)%width;
        const y = top + (i*179)%height;
        const glow = ctx.createRadialGradient(x, y, 0, x, y, 118);
        glow.addColorStop(0, i%2 ? '#fff0bd55' : '#65435f26');
        glow.addColorStop(1, '#fff0bd00');
        ctx.fillStyle = glow;
        ctx.fillRect(x-118, y-118, 236, 236);
      }
    }
    const shade = ctx.createLinearGradient(left,0,right,0);
    shade.addColorStop(0, '#23293f52');
    shade.addColorStop(.13, '#23293f00');
    shade.addColorStop(.87, '#23293f00');
    shade.addColorStop(1, '#23293f52');
    ctx.fillStyle = shade;
    ctx.fillRect(left,top,width,height);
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
    for (const {kind, x, y, w, h, radius} of map.covers) {
      if (kind !== 'pool') continue;
      const night = map.theme === 'moon';
      box(ctx, x - 5, y - 5, w + 10, h + 10, radius + 5, night ? '#a1aadd' : '#f8dfa3');
      box(ctx, x, y, w, h, radius, night ? '#353260' : '#216372');
      const water = ctx.createLinearGradient(x, y, x + w / 3, y + h);
      water.addColorStop(0, night ? '#282456' : '#0887a4');
      water.addColorStop(1, night ? '#5878bd' : '#48ddcb');
      box(ctx, x + 3, y + 13, w - 6, h - 17, radius - 4, water);
      for (let row = 33; row < h - 16; row += 32) {
        for (let col = 25 + row % 59; col < w - 33; col += 81) {
          line(ctx, '#cefffda3', 3, x + col, y + row, x + col + 19, y + row);
          line(ctx, '#cefffd66', 2, x + col - 9, y + row + 7, x + col + 5, y + row + 7);
        }
      }
      if (night) {
        oval(ctx, x + w / 2, y + h / 2, 64, 58, '#fff0bd');
        oval(ctx, x + w / 2 - 22, y + h / 2 - 13, 57, 52, '#33386b');
      }
    }
    ctx.restore();

    for (const cover of map.covers) {
      const { x, y, w, h, radius, axis, travel } = cover;
      if (cover.kind === 'pool') continue;
      if (axis) {
        const horizontal = axis === 'x';
        ctx.save();
        ctx.translate(x + w / 2, y + h / 2);
        if (!horizontal) ctx.rotate(Math.PI / 2);
        const length = Math.abs(travel) + 32;
        for (let i = -length; i <= length; i += 28) box(ctx, i, -22, 9, 44, 3, '#61463688');
        for (const offset of [-14, 14]) {
          box(ctx, -length, offset, length * 2, 6, 2, '#473e48a0');
          box(ctx, -length, offset, length * 2, 2, 1, '#fff3c199');
        }
        ctx.restore();
        continue;
      }
      box(ctx, x + 13, y + 18, w + 9, h + 8, radius + 3, '#34312c29');
      box(ctx, x + 5, y + 8, w + 4, h + 6, radius, '#34312c38');
    }
  }

  function drawCover(ctx, { kind, x, y, w, h, radius, height }) {
    if (paintCover(ctx, kind, x, y, w, h, height)) return;
    if (kind === 'shrine' || kind === 'stone' || kind === 'cart') {
      drawProp(ctx, kind, x, y, w, h, height);
      return;
    }
    const [side, middle, light, inside] = materials[kind];
    const top = y - height;
    box(ctx, x, top + 7, w, h + height - 7, radius, side);
    box(ctx, x + 2, top + 7, w - 4, h + height - 14, radius, middle);
    box(ctx, x + 6, top + 3, w - 12, h + 6, Math.max(12, radius - 6), light);
    box(ctx, x + 9, top + 8, w - 18, h - 9, Math.max(10, radius - 9), inside);
    const glaze = ctx.createLinearGradient(x,top,x+w,top+h);
    glaze.addColorStop(0, '#ffffff49');
    glaze.addColorStop(.48, '#ffffff00');
    glaze.addColorStop(1, '#562b493c');
    box(ctx,x+5,top+6,w-10,h+2,radius,glaze);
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

  function drawProp(ctx, kind, x, y, w, h, height) {
    const top = y - height;
    if (kind === 'cart') {
      oval(ctx, x + w / 2 + 5, y + h / 2 + 12, 57, 42, '#27203959');
      for (const dx of [18, w - 18]) {
        oval(ctx, x + dx, y + h - 4, 12, 12, '#3a3038');
        oval(ctx, x + dx, y + h - 4, 6, 6, '#be9467');
      }
      box(ctx, x, top + 8, w, h + height - 14, 14, '#623b2c');
      box(ctx, x + 3, top + 5, w - 6, h + height - 20, 12, '#a3512b');
      for (const offset of [16, 29]) box(ctx, x + 3, y + h - offset, w - 6, 4, 1, '#d58a45');
      box(ctx, x, top, w, h, 13, '#ffcb75');
      box(ctx, x + 6, top + 6, w - 12, h - 12, 8, '#5b3b3a');
      for (let i = 0; i < 9; i++) {
        const cx = x + 22 + i % 3 * 28;
        const cy = top + 20 + Math.floor(i / 3) * 22;
        oval(ctx, cx, cy, 14, 13, '#cb5426');
        oval(ctx, cx - 1, cy - 3, 13, 11, '#ff9c26');
        oval(ctx, cx - 4, cy - 8, 6, 3, '#ffdb69');
        oval(ctx, cx + 6, cy - 11, 6, 3, '#568345', -.5);
      }
      return;
    }
    box(ctx, x, top + 9, w, h + height - 9, 21, '#384857');
    box(ctx, x + 2, top + 5, w - 4, h + height - 15, 20, '#647682');
    box(ctx, x, top, w, h, 21, '#c6c7ad');
    box(ctx, x + 5, top + 7, w - 10, h - 10, 18, '#9ca7a1');
    if (kind === 'stone') {
      const count = Math.ceil(Math.max(w, h) / 60);
      const stone = ctx.createLinearGradient(x,top,x+w*.35,top+h);
      stone.addColorStop(0,'#e1e3cc');
      stone.addColorStop(1,'#849b92');
      box(ctx,x+6,top+5,w-12,h-11,14,stone);
      for (let n = 1; n < count; n++) {
        const dx = x + w * n / count;
        const dy = top + h * n / count;
        if (w > h) line(ctx, '#596d73', 4, dx, top + 1, dx, y + h - 3);
        else line(ctx, '#596d73', 4, x, dy, x + w, dy);
      }
      for (let i = 0; i < 8; i++) {
        const dx = x + 18 + i * 31 % (w - 30);
        const dy = top + 16 + i * 29 % (h - 28);
        oval(ctx, dx, dy, 13, 8, '#53764c');
        oval(ctx, dx - 3, dy - 3, 10, 6, '#8eaf53');
      }
      return;
    }
    const cx = x + w / 2;
    const cy = top + h / 2;
    box(ctx, x + 12, top + 17, w - 24, h - 8, 10, '#733935');
    box(ctx, x + 18, top + 17, w - 36, h - 16, 8, '#b04431');
    ctx.save();
    ctx.shadowColor = '#ffae45';
    ctx.shadowBlur = 12;
    box(ctx, cx - 16, cy + 24, 32, 29, 4, '#ffda78');
    ctx.restore();
    line(ctx, '#a85730', 3, cx, cy + 24, cx, cy + 53);
    line(ctx, '#a85730', 3, cx - 16, cy + 38, cx + 16, cy + 38);
    for (const direction of [-1, 1]) {
      for (let i = 0; i < 7; i++) {
        const roofX = cx + direction * w * i / 14;
        const roofY = top - 4 + i * 2;
        box(ctx, roofX - 10, roofY, 20, h * .65, 8, '#233751');
        box(ctx, roofX - 9, roofY, 16, h * .6, 7, '#456582');
        box(ctx, roofX - 7, roofY + 2, 5, h * .53, 3, '#6d92a1');
      }
    }
    box(ctx, cx - 8, top - 9, 16, h * .74, 6, '#283d53');
    oval(ctx, cx, top - 6, 7, 7, '#ffcb6e');
  }

  function groveSprite({ w, h }) {
    const sprite = document.createElement('canvas');
    sprite.width = w + 32;
    sprite.height = h + 62;
    const ctx = sprite.getContext('2d');
    oval(ctx, w / 2 + 16, h / 2 + 49, w / 2, h / 2, '#28433670');
    const [sheet, sx, sy, sw, sh] = sprites.bamboo;
    const image = pictures.get(sheet);
    if (image) {
      const rows = Math.ceil(h / 72);
      const columns = Math.ceil(w / 75);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < columns; c++) {
          const bottom = 48 + (r+1)*h/rows;
          const size = h/rows + 41 + 6*Math.sin(c*4 + r);
          ctx.drawImage(image, sx, sy, sw, sh, 9 + c*w/columns, bottom - size, w/columns + 14, size);
        }
      }
      return sprite;
    }
    for (let row = 0; row < Math.ceil(h / 38); row++) {
      const depth = 1 + row;
      for (let col = 0; col < Math.floor(w / 16); col++) {
        const x = 25 + col * 16 + (row % 2) * 5 + Math.sin(col*2.7+row)*3;
        const base = 41 + depth * h / Math.ceil(h / 38);
        const height = 43 + (row * 47 + col * 23) % 33;
        const top = base - height;
        const light = (row + col) % 2 ? '#b5d74d' : '#79bd56';
        box(ctx, x - 6, top, 13, height, 5, '#126044');
        box(ctx, x - 4, top, 8, height - 2, 3, '#419748');
        box(ctx, x - 3, top, 3, height - 5, 1, light);
        for (let node = top; node < base - 4; node += 21) {
          oval(ctx, x, node + 2, 7, 3, '#215d38');
          oval(ctx, x, node, 7, 2, light);
        }
        for (const side of [-1, 1]) {
          oval(ctx, x + side * 8, top + 9, 14, 4, '#247747', side * -.7);
          oval(ctx, x + side * 7, top + 6, 10, 3, light, side * -.8);
          oval(ctx, x + side * 10, top + 16, 11, 3.4, '#73b443', side*.35);
          oval(ctx, x + side * 10, top + 15, 8, 1, '#cdeb65', side*.35);
        }
      }
    }
    return sprite;
  }

  return { drawBorder, drawFloor, drawCover, groveSprite, loadPictures };
})();
