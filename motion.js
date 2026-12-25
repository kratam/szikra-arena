'use strict';

// A célzóvonal a lövedék magasságában ér véget az első akadálynál.
function drawSight(ctx, player) {
  const dx = Math.cos(player.angle);
  const dy = Math.sin(player.angle);
  let length = 14;
  while (length < PLAYER_RANGE) {
    const x = player.x + dx * length;
    const y = player.y + dy * length;
    if (x < WALL.left || x > WALL.right || y < WALL.top || y > WALL.bottom ||
        touchesCover(x, y, 5, player.jumpHeight)) break;
    length += 5;
  }
  ctx.save();
  ctx.translate(player.x, player.y - FIGHTER_LIFT - player.jumpHeight);
  ctx.rotate(player.angle);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(Math.min(length, 28), 0);
  ctx.lineTo(length, 0);
  ctx.lineWidth = 19;
  ctx.strokeStyle = player.fire ? '#ff772a67' : '#f7ffff64';
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#122036ab';
  ctx.stroke();
  ctx.setLineDash([13,9]);
  ctx.lineDashOffset = reducedMotion.matches ? 0 : -roundElapsed * 56;
  ctx.lineWidth = 3;
  ctx.strokeStyle = player.fire ? '#ffbe6e' : '#fff';
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(length,0,12,0,Math.PI*2);
  ctx.stroke();
  ctx.restore();
}

function drawAtmosphere(ctx, map, time) {
  ctx.save();
  for (const pool of map.covers) {
    if (pool.kind !== 'pool') continue;
    for (let i=0; i<10; i++) {
      const x = pool.x + 30 + (i*117 % (pool.w-60));
      const y = pool.y + 32 + (i*71 % (pool.h-64));
      if (y < WALL.top + 10 || y > WALL.bottom - 10 || x < WALL.left + 18 || x > WALL.right - 18) continue;
      const wave = .5 + .5*Math.sin(i*2.7 + time*2.5);
      ctx.globalAlpha = wave*.68;
      ellipse(ctx,x + 5*Math.sin(time+i),y,4+10*wave,1.8,'#deffff');
    }
  }
  const night = map.theme === 'moon';
  const pink = map.theme === 'spring';
  const leaf = map.theme === 'garden';
  if (pink || night || leaf) {
    for (let i=0; i<34; i++) {
      const t = time + i * 7.3;
      const x = 70 + (i * 193 + time * (night ? 3 : 19)) % 1390 + 26 * Math.sin(t);
      const y = 95 + (i * 151 + time * (night ? 3 : 23)) % 695 + 14 * Math.sin(t*.7);
      ctx.globalAlpha = .54 + .34 * Math.sin(t*2);
      if (night) {
        ellipse(ctx,x,y,10,10,'#ffe47940');
        ellipse(ctx,x,y,3,3,'#fff9aa');
      } else {
        ctx.save();
        ctx.translate(x,y);
        ctx.rotate(t * 1.4);
        ellipse(ctx,0,0,7,3.8,pink ? '#ffa4c3' : '#569e3d');
        ellipse(ctx,1,-1,5,2,pink ? '#fff1eb' : '#d4ef76');
        ctx.restore();
      }
    }
  }
  ctx.restore();
}

// A lépések fázisa a bejárt távolságtól függ.
function drawFeet(ctx, fighter, step) {
  const {x,y,jumpHeight,dash} = fighter;
  const dir = fighter.travelAngle;
  const dx = Math.cos(dir);
  const dy = Math.sin(dir);
  const lift = jumpHeight / JUMP_HEIGHT;
  ctx.save();
  ctx.translate(x, y - jumpHeight);
  if (dash && !reducedMotion.matches) {
    ctx.strokeStyle = '#c9ffffae';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (const side of [-1,0,1]) {
      ctx.beginPath();
      ctx.moveTo(-dy*side*15,-12+dx*side*15);
      ctx.lineTo(-dx*(55-side*14)-dy*side*15,-12-dy*(55-side*14)+dx*side*15);
      ctx.stroke();
    }
  }
  for (const side of [-1,1]) {
    const phase = side * step;
    const footX = side*10 + phase*dx*11 + side*lift*5;
    const footY = 9 + phase*dy*8 - Math.max(0,phase)*9 - lift*11;
    ctx.strokeStyle = '#252b42';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(side*8,-7);
    ctx.lineTo(footX,footY);
    ctx.stroke();
    ellipse(ctx,footX,footY,8,6,'#1c2438');
    ellipse(ctx,footX,footY-2,7,4.6,'#45516b');
    ellipse(ctx,footX-2,footY-4,3,1.5,'#8e9bb0');
  }
  ctx.restore();
}

function drawTarget(ctx, player) {
  if (!player.lock || !player.life) return;
  const age = (roundElapsed - player.lock.time) / .42;
  if (age >= 1) return;
  const radius = reducedMotion.matches ? 35 : 34 + 20 * (1-age) ** 3;
  ctx.save();
  ctx.translate(player.lock.x, player.lock.y);
  ctx.scale(1,1/VIEW_DEPTH);
  ctx.globalAlpha = Math.min(1, (1-age)*3);
  ctx.lineCap = 'round';
  for (let i=0;i<4;i++) {
    ctx.beginPath();
    ctx.arc(0,0,radius,.35,1.22);
    ctx.strokeStyle = '#572337';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.strokeStyle = '#ffe575';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.rotate(Math.PI/2);
  }
  ctx.restore();
}
