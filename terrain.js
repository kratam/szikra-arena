'use strict';

function prepareTerrain() {
  for (const grove of currentArena.groves) grove.sprite ??= arenaArt.groveSprite(grove);
  for (const cover of currentArena.covers) {
    if (!cover.axis) continue;
    cover[cover.axis] = cover.origin;
    cover.phase = 0;
  }
  coverLayers = currentArena.covers.filter(cover => cover.kind !== 'pool').map(cover => ({
    get depth() { return cover.y + cover.h; },
    draw: () => arenaArt.drawCover(ctx, cover)
  }));
}

function inGrove(fighter) {
  return currentArena.groves.some(grove =>
    fighter.x >= grove.x && fighter.x <= grove.x + grove.w &&
    fighter.y >= grove.y && fighter.y <= grove.y + grove.h);
}

function isHidden(fighter) {
  return fighter.life && fighter.jumpTime === 0 && roundElapsed >= fighter.revealedUntil && inGrove(fighter);
}

function onTrack(point) {
  return currentArena.covers.some(cover => {
    if (!cover.axis) return false;
    const reach = Math.abs(cover.travel);
    const left = cover.axis === 'x' ? cover.origin - reach : cover.x;
    const top = cover.axis === 'y' ? cover.origin - reach : cover.y;
    const right = cover.axis === 'x' ? cover.origin + reach + cover.w : cover.x + cover.w;
    const bottom = cover.axis === 'y' ? cover.origin + reach + cover.h : cover.y + cover.h;
    return point.x > left - 26 && point.x < right + 26 && point.y > top - 26 && point.y < bottom + 26;
  });
}

function updateCarts(dt) {
  for (const cover of currentArena.covers) {
    if (!cover.axis) continue;
    const axis = cover.axis;
    const previousPosition = cover[axis];
    cover.phase += dt * cover.speed;
    cover[axis] = cover.origin + Math.sin(cover.phase) * cover.travel;
    const delta = cover[axis] - previousPosition;
    const pushed = fighters.filter(fighter => intersectsCover(cover, fighter.x, fighter.y, RADIUS));
    for (const fighter of pushed) fighter[axis] += delta;
    const trapped = pushed.some(fighter =>
      fighter.x < WALL.left + RADIUS || fighter.x > WALL.right - RADIUS ||
      fighter.y < WALL.top + RADIUS || fighter.y > WALL.bottom - RADIUS ||
      currentArena.covers.some(other => other !== cover && intersectsCover(other, fighter.x, fighter.y, RADIUS)));
    if (trapped) {
      for (const fighter of pushed) fighter[axis] -= delta;
      cover[axis] = previousPosition;
      cover.phase = Math.PI - (cover.phase - dt * cover.speed);
    } else {
      for (const fighter of pushed) fighter.pushed = true;
    }
  }
}

// A bot a kerülő első szabad pontja felé indul, majd a csillék mozgásakor újratervez.
function routeStep(bot, goal) {
  if (bot.route && bot.route.expiry > roundElapsed && distance(bot, bot.route) > 10) return bot.route;
  const step = 26;
  const queue = [{ x: bot.x, y: bot.y }];
  const visited = new Set();
  let best = queue[0];
  for (let i = 0; i < queue.length; i++) {
    const node = queue[i];
    if (distance(node, goal) < distance(best, goal)) best = node;
    if (distance(best, goal) < step) break;
    for (const [dx, dy] of [[step, 0], [-step, 0], [0, step], [0, -step]]) {
      const x = node.x + dx;
      const y = node.y + dy;
      const key = Math.round(x) + Math.round(y) * WIDTH;
      if (visited.has(key) || x < WALL.left + RADIUS || x > WALL.right - RADIUS ||
          y < WALL.top + RADIUS || y > WALL.bottom - RADIUS) continue;
      visited.add(key);
      if (touchesCover(x, y, RADIUS + 1)) continue;
      queue.push({ x, y, previous: node });
    }
  }
  while (best.previous?.previous && !hasClearPath(bot, best, RADIUS)) best = best.previous;
  bot.route = { x: best.x, y: best.y, expiry: roundElapsed + .42 };
  return bot.route;
}
