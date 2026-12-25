'use strict';

const drawCharacterModel = (() => {
  const TAU = Math.PI * 2;
  const VIEW_UP = .43;
  const VIEW_FORWARD = Math.sqrt(1 - VIEW_UP ** 2);
  const TURN_STEPS = 32;
  const SPRITE_SIZE = 80;
  const SPRITE_SCALE = 1.5;
  const ink = '#232634';
  const leaf = '#69bb73';
  const meshes = new Map();
  const sprites = new Map();
  const palette = new Map();

  function colorValues(hex) {
    if (!palette.has(hex)) {
      const value = Number.parseInt(hex.slice(1), 16);
      palette.set(hex, [(value >> 16) & 255, (value >> 8) & 255, value & 255]);
    }
    return palette.get(hex);
  }

  function surface(mesh, rows, columns, point, color) {
    const start = mesh.vertices.length;
    for (let row = 0; row <= rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        mesh.vertices.push(point(row / rows, column / columns * TAU));
      }
    }
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < columns; col += 1) {
        const first = start + row * columns + col;
        const next = start + row * columns + (col + 1) % columns;
        const material = typeof color === 'function' ? color(row, col) : color;
        mesh.faces.push({ indices: [first, first + columns, next + columns, next], color: colorValues(material) });
      }
    }
  }

  function ellipsoid(mesh, x, y, z, rx, ry, rz, color, options = {}) {
    const { rows = 8, columns = 14, tilt = 0 } = options;
    const cos = Math.cos(tilt);
    const sin = Math.sin(tilt);
    surface(mesh, rows, columns, (u, angle) => {
      const latitude = (u - .5) * Math.PI;
      const radius = Math.cos(latitude);
      const px = rx * radius * Math.cos(angle);
      const py = ry * Math.sin(latitude);
      return [x + px * cos - py * sin, y + px * sin + py * cos, z + rz * radius * Math.sin(angle)];
    }, color);
  }

  function profile(mesh, slices, color, depth = 1, columns = 16) {
    surface(mesh, slices.length - 1, columns, (u, angle) => {
      const [y, radius] = slices[Math.round(u * (slices.length - 1))];
      return [radius * Math.cos(angle), y, radius * depth * Math.sin(angle)];
    }, color);
  }

  function face(mesh, y, z, x = 0, spacing = 6) {
    for (const sign of [-1, 1]) {
      ellipsoid(mesh, x + sign * spacing, y, z, 2.85, 3.7, 2.1, ink, { rows: 5, columns: 8 });
      ellipsoid(mesh, x + sign * spacing - .6, y + 1.1, z + 1.85, .92, 1.02, .54, '#fff3da', { rows: 3, columns: 6 });
    }
    ellipsoid(mesh, x, y - 5, z, 2.3, 1.3, 1.2, ink, { rows: 4, columns: 8 });
  }

  function foliage(mesh, y) {
    ellipsoid(mesh, -3, y, 0, 2.2, 5, 2.2, '#9a6d3e', { tilt: -.35 });
    ellipsoid(mesh, 5, y + 3, 1, 8, 2.4, 4, leaf, { tilt: .32 });
  }

  const builders = {
    pineapple(mesh, color) {
      profile(mesh, [[-19, 0], [-17, 12], [-11, 17], [-3, 19], [6, 18], [13, 16], [19, 10], [20, 0]],
        (row, col) => (row + col) % 4 === 0 ? '#de9c38' : color, .86);
      for (const tilt of [-.7, -.31, .18, .66]) {
        ellipsoid(mesh, -tilt * 9, 24 - Math.abs(tilt) * 4, tilt * 5, 3.8, 10, 3.5,
          tilt < 0 ? '#559d57' : '#89c865', { tilt });
      }
      face(mesh, 1, 15.8);
    },
    pear(mesh, color) {
      profile(mesh, [[-21, 0], [-19, 11], [-14, 17], [-7, 20], [1, 17], [9, 12], [17, 10], [22, 6], [23, 0]], color, .9);
      foliage(mesh, 24);
      face(mesh, -3, 15.5);
    },
    blueberry(mesh, color) {
      ellipsoid(mesh, 0, -1, 0, 23, 18, 19, color);
      for (let index = 0; index < 5; index += 1) {
        const angle = index * TAU / 5;
        ellipsoid(mesh, Math.cos(angle) * 4.7, 16.3, Math.sin(angle) * 4.7, 2.7, 2, 2.8,
          '#555b9e', { rows: 5, columns: 8 });
      }
      face(mesh, 1, 18.3);
    },
    cherry(mesh, color) {
      ellipsoid(mesh, -8, -4, 0, 14, 15, 13, '#d65270');
      ellipsoid(mesh, 8, -5, 4, 14, 15, 13, color);
      ellipsoid(mesh, -5, 14, -.5, 1.7, 12, 1.7, '#559357', { tilt: -.56 });
      ellipsoid(mesh, 7, 14, 2, 1.7, 12, 1.7, '#559357', { tilt: .48 });
      ellipsoid(mesh, 8, 22, 2, 7, 2.3, 3.4, leaf, { tilt: .15 });
      face(mesh, -4, 16.9, 8, 4.8);
    },
    apple(mesh, color) {
      ellipsoid(mesh, -6.5, 0, 0, 16, 20, 17, color, { tilt: -.13 });
      ellipsoid(mesh, 6.5, 0, 0, 16, 20, 17, '#ff7970', { tilt: .13 });
      foliage(mesh, 20);
      face(mesh, 2, 16.9);
    },
    orange(mesh, color) {
      ellipsoid(mesh, 0, 0, 0, 20, 20, 19, color);
      foliage(mesh, 20);
      for (const [x, y] of [[-12, 3], [-12, 8], [-15, 5], [12, 3], [12, 8], [15, 5]]) {
        const z = 19 * Math.sqrt(1 - (x ** 2 + y ** 2) / 400);
        ellipsoid(mesh, x, y, z, 1.05, 1.05, .9, '#d76d36', { rows: 3, columns: 6 });
      }
      face(mesh, 0, 18.5);
    },
    melon(mesh, color) {
      ellipsoid(mesh, 0, -1, 0, 23, 17, 19, (row, column) =>
        column % 4 === 0 ? '#298e68' : color, { columns: 24 });
      face(mesh, 0, 18.3);
    },
    strawberry(mesh, color) {
      profile(mesh, [[-20, 0], [-17, 7], [-12, 12], [-4, 17], [6, 20], [13, 18], [18, 12], [20, 0]], color, .88);
      foliage(mesh, 17);
      foliage(mesh, 18);
      for (const [x, y, z] of [[-10, 8, 14], [10, 8, 14], [-12, -3, 11], [12, -3, 11], [-5, -12, 9.7], [5, -12, 9.7], [-9, 8, -15], [9, 8, -15]]) {
        ellipsoid(mesh, x, y, z, 1, 1.5, 1, '#ffe4a8', { rows: 4, columns: 6 });
      }
      face(mesh, 0, 15);
    },
    donut(mesh, color) {
      surface(mesh, 12, 24, (u, angle) => {
        const tubeAngle = u * TAU;
        const radius = 15.2 + 7.1 * Math.cos(tubeAngle);
        return [radius * Math.cos(angle), -radius * Math.sin(angle), 7.8 * Math.sin(tubeAngle)];
      }, (row, column) => row < 6
        ? (column % 7 === 0 ? '#ffb8e3' : color) : '#c9874c');
      for (const [angle, tilt, sprinkle] of [[.28, .4, '#a35dc2'], [.8, -.6, '#fff2a3'], [1.32, .9, '#70dbca'], [1.93, -.5, '#a35dc2'], [2.4, .4, '#fff2a3'], [2.83, .8, '#73d9ca'], [3.4, -.6, '#ffa95d'], [5.9, .8, '#fff2a3']]) {
        ellipsoid(mesh, 15.2 * Math.cos(angle), 15.2 * Math.sin(angle), 8, 1, 2.65, 1, sprinkle,
          { rows: 4, columns: 6, tilt });
      }
      face(mesh, -13, 7.4, 0, 4.7);
    },
    banana(mesh, color) {
      surface(mesh, 15, 12, (u, angle) => {
        const path = 3.23 + u * 2.85;
        const radius = 1.3 + 7.4 * Math.sin(Math.PI * u) ** .62;
        const outerX = Math.cos(path) * 24;
        const outerY = Math.sin(path) * 19;
        const height = 7 + u * 10;
        return [outerX + radius * Math.cos(angle) * Math.cos(path),
          outerY + height + radius * Math.cos(angle) * Math.sin(path), radius * Math.sin(angle)];
      }, (row, col) => row === 0 || row === 14 ? '#a07038' : (col % 6 === 0 ? '#dfab46' : color));
      face(mesh, -6, 8.6, -2, 4.4);
    }
  };

  function meshFor(character) {
    if (!meshes.has(character.id)) {
      const mesh = { vertices: [], faces: [] };
      builders[character.id](mesh, character.color);
      meshes.set(character.id, mesh);
    }
    return meshes.get(character.id);
  }

  function renderSprite(character, turn, flash) {
    const mesh = meshFor(character);
    const yaw = turn / TURN_STEPS * TAU;
    const cos = Math.cos(yaw);
    const sin = Math.sin(yaw);
    const points = mesh.vertices.map(([x, y, z]) => {
      const depth = z * cos - x * sin;
      return [x * cos + z * sin, depth * VIEW_UP - y * VIEW_FORWARD, depth * VIEW_FORWARD + y * VIEW_UP];
    });
    const layers = [];
    for (const { indices, color } of mesh.faces) {
      const [a, b, c, d] = indices.map(index => points[index]);
      const ux = c[0] - a[0];
      const uy = c[1] - a[1];
      const uz = c[2] - a[2];
      const vx = d[0] - b[0];
      const vy = d[1] - b[1];
      const vz = d[2] - b[2];
      const nz = uy * vx - ux * vy;
      if (nz <= .0001) continue;
      const nx = uz * vy - uy * vz;
      const ny = ux * vz - uz * vx;
      const norm = Math.hypot(nx, ny, nz);
      const keyLight = Math.max(0, (-.44 * nx - .57 * ny + .69 * nz) / norm);
      const lighting = .62 + .51 * keyLight;
      const shine = 48 * Math.pow(Math.max(0, (-.25*nx - .34*ny + .9*nz) / norm), 18);
      const rim = 28 * (1 - nz/norm) ** 3;
      const rgb = color.map(value => Math.min(255, Math.round((flash ? value * .35 + 165 : value) * lighting + rim + shine)));
      layers.push({ points: [a, b, c, d], depth: (a[2] + b[2] + c[2] + d[2]) / 4, color: `rgb(${rgb.join(',')})` });
    }
    layers.sort((first, second) => first.depth - second.depth);

    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = SPRITE_SIZE * SPRITE_SCALE;
    const ctx = canvas.getContext('2d');
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.scale(SPRITE_SCALE, SPRITE_SCALE);
    ctx.lineWidth = .55;
    ctx.lineJoin = 'round';
    for (const face of layers) {
      ctx.fillStyle = ctx.strokeStyle = face.color;
      ctx.beginPath();
      face.points.forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    // A kontúrt és a fényfoltot irányonként egyszer rajzoljuk meg.
    ctx.globalCompositeOperation = 'source-atop';
    const gloss = ctx.createRadialGradient(-8, -12, 0, -8, -12, 21);
    gloss.addColorStop(0, '#fff8c847');
    gloss.addColorStop(1, '#fff5cb00');
    ctx.fillStyle = gloss;
    ctx.fillRect(-36,-36,72,72);
    const outlined = document.createElement('canvas');
    outlined.width = outlined.height = canvas.width;
    const edge = outlined.getContext('2d');
    for (let i=0; i<8; i++) {
      const angle = TAU*i/8;
      edge.drawImage(canvas, 2.4*Math.cos(angle), 2.4*Math.sin(angle));
    }
    edge.globalCompositeOperation = 'source-in';
    edge.fillStyle = '#28182e';
    edge.fillRect(0,0,canvas.width,canvas.height);
    edge.globalCompositeOperation = 'source-over';
    edge.drawImage(canvas,0,0);
    return outlined;
  }

  return function drawCharacterModel(ctx, character, yaw, flash = false) {
    const turn = ((Math.round(yaw / TAU * TURN_STEPS) % TURN_STEPS) + TURN_STEPS) % TURN_STEPS;
    const key = `${character.id}/${turn}/${flash}`;
    if (!sprites.has(key)) sprites.set(key, renderSprite(character, turn, flash));
    const half = SPRITE_SIZE / 2;
    ctx.drawImage(sprites.get(key), -half, -half, SPRITE_SIZE, SPRITE_SIZE);
  };
})();
