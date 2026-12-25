'use strict';

const arena = document.querySelector('#arena');
const ctx = arena.getContext('2d');
const floor = document.createElement('canvas');
floor.width = arena.width;
floor.height = arena.height + 240;
const overlay = document.querySelector('#overlay');
const title = document.querySelector('#title');
const summary = document.querySelector('#summary');
const action = document.querySelector('#action');
const pauseButton = document.querySelector('#pause');
const notice = document.querySelector('#notice');
const reload = document.querySelector('#reload');
const bonusesLabel = document.querySelector('#bonuses');
const reviveStatus = document.querySelector('#revive-status');
const setup = document.querySelector('#setup');
const gameType = document.querySelector('#game-type');
const difficulty = document.querySelector('#difficulty');
const roundLabel = document.querySelector('#round');
const arenaLabel = document.querySelector('#arena-name');
const scoresLabel = document.querySelector('#scores');
const roundScores = document.querySelector('#round-scores');
const stick = document.querySelector('#stick');
const aimStick = document.querySelector('#aim-stick');
const mapSelect = document.querySelector('#map');
const menuButton = document.querySelector('#menu');

const WIDTH = arena.width;
const HEIGHT = 864;
const VIEW_DEPTH = .82;
const VIEW_TOP = 53;
const FIGHTER_LIFT = 17;
const RADIUS = 20;
const SHOT_INTERVAL = 3;
const SHOT_SPEED = 625;
const PLAYER_RANGE = Math.hypot(WIDTH, HEIGHT);
const STRIKE_RANGE = 74;
const STRIKE_ANGLE = Math.PI / 3;
const STRIKE_TIME = .22;
const STRIKE_INTERVAL = 1;
const JUMP_DURATION = .78;
const JUMP_HEIGHT = 86;
const JUMP_INTERVAL = .98;
const LANDING_TIME = .16;
const JUMP_PULSE_TIME = .34;
const CLEAR_NOTICE_TIME = .7;
const HIT_HEIGHT = 22;
const KNOCKOUT_GOAL = 10;
const REVIVE_SECONDS = 3;
const REVIVE_RANGE = 56;
const gameTypes = {
  knockouts: { seconds: 45, description: `Egy kiütés egy pont. Érj el ${KNOCKOUT_GOAL} pontot, és a kör végén állj egyedül az élen!` },
  survival: { seconds: 35, description: 'Aki először nyer három kört, megnyeri a meccset.' },
  points: { seconds: 60, description: 'Egy perc alatt gyűjtsd a legtöbb kiütést! Kiesés után visszatérsz.' },
  teams: { seconds: null, description: 'Három a három ellen, időkorlát nélkül. Állj három másodpercig a kiesett társad mellett, hogy feltámaszd!' }
};
const botLevels = {
  easy: { speed: 112, aimError: .40, reaction: .68 },
  normal: { speed: 146, aimError: .20, reaction: .47 },
  hard: { speed: 190, aimError: .065, reaction: .25 }
};
const WALL = { left: 30, right: WIDTH - 30, top: 58, bottom: HEIGHT - 30 };
const center = { x: WIDTH / 2, y: (WALL.top + WALL.bottom) / 2 };
const bonusTypes = [
  { id: 'magnet', name: 'Mágnes', icon: '✦', color: '#ffc0eb', detail: 'Messzebbről is felveszed a bónuszokat.' },
  { id: 'bounce', name: 'Pattanás', icon: '↗', color: '#d3b3ff', detail: 'Egyszer visszapattan a lövésed a falról.' },
  { id: 'shell', name: 'Burok', icon: '⬡', color: '#78d7ff', detail: 'Kivéd egy találatot.' },
  { id: 'rush', name: 'Lendület', icon: '»', color: '#ffe08a', detail: 'Gyorsabban mozogsz.' },
  { id: 'wave', name: 'Hullám', icon: '≈', color: '#ffa898', detail: 'Messzebbre ér a csapásod.' },
  { id: 'spring', name: 'Rugó', icon: '↯', color: '#bdf18a', detail: 'Gyakrabban térhetsz ki.' }
];
const BONUS_COUNT = 4;
const characters = [
  { id: 'pineapple', name: 'Ananász', color: '#ffc85e' },
  { id: 'pear', name: 'Körte', color: '#b7df71' },
  { id: 'blueberry', name: 'Áfonya', color: '#a4a8ff' },
  { id: 'cherry', name: 'Cseresznye', color: '#ff838e' },
  { id: 'apple', name: 'Alma', color: '#ff6860' },
  { id: 'orange', name: 'Narancs', color: '#ff9850' },
  { id: 'melon', name: 'Dinnye', color: '#65d9ad' },
  { id: 'strawberry', name: 'Eper', color: '#f369aa' },
  { id: 'donut', name: 'Fánk', color: '#f4a1db' },
  { id: 'banana', name: 'Banán', color: '#f8df71' }
];
const starts = [
  { x: 124, y: center.y },
  { x: WIDTH - 124, y: center.y },
  { x: center.x, y: 140 },
  { x: center.x, y: HEIGHT - 110 },
  { x: 158, y: 170 },
  { x: WIDTH - 158, y: HEIGHT - 150 }
];
const teams = [
  { id: 0, name: 'Kék csapat', color: '#7ccaff' },
  { id: 1, name: 'Piros csapat', color: '#ff947a' }
];
const teamStarts = [
  { x: 124, y: center.y },
  { x: 158, y: 170 },
  { x: 158, y: HEIGHT - 150 },
  { x: WIDTH - 124, y: center.y },
  { x: WIDTH - 158, y: 170 },
  { x: WIDTH - 158, y: HEIGHT - 150 }
];
const picker = document.querySelector('#character-picker');
const keys = new Set();
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const aim = { ...center, pointer: null };
let touchMove = { x: 0, y: 0 };
let stickAim = null;
let aimingStick = false;
let fighters = [];
let sparks = [];
let jumpPulses = [];
let shots = [];
let stations = [];
let bonusPool = [];
let scores = starts.map(() => 0);
let lineup = [];
let selectedCharacter = characters[0];
let matchType = gameType.value;
let botLevel = botLevels[difficulty.value];
let round = 1;
let arenaIndex = 0;
let currentArena;
let coverLayers = [];
let mode = 'menu';
let roundTime = 0;
let roundElapsed = 0;
let messageTime = 0;
let previous = 0;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function unit(x, y) {
  const magnitude = Math.hypot(x, y);
  return magnitude ? { x: x / magnitude, y: y / magnitude } : { x: 0, y: 0 };
}

function chooseLineup() {
  const available = characters.filter(character => character !== selectedCharacter);
  lineup = [selectedCharacter];
  while (lineup.length < starts.length) {
    const index = Math.floor(Math.random() * available.length);
    lineup.push(available.splice(index, 1)[0]);
  }
}

function resetArena(keepBonuses = false) {
  const nextArena = arenaMaps[arenaIndex];
  const changed = currentArena !== nextArena;
  if (changed) {
    currentArena = nextArena;
    arenaLabel.textContent = currentArena.name;
  }
  const [north, south] = currentArena.gates ?? [center.x, center.x];
  starts[2].x = north;
  starts[3].x = south;
  prepareTerrain();
  if (changed) cacheFloor();
  const previousFighters = fighters;
  fighters = lineup.map((character, id) => ({
    character, name: character.name, color: character.color, id, team: teams[id < 3 ? 0 : 1],
    bonuses: keepBonuses ? [...previousFighters[id].bonuses] : []
  }));
  fighters.forEach(fighter => spawn(fighter));
  shots = [];
  sparks = [];
  jumpPulses = [];
  stations = Array.from({ length: BONUS_COUNT }, () => ({ spot: null, wait: .6 + Math.random() * 2.2 }));
  roundTime = gameTypes[matchType].seconds;
  roundElapsed = 0;
  scoreUpdate();
}

function spawnDistance(fighter, start) {
  return Math.min(...fighters.filter(other => other !== fighter && other.life).map(other => distance(other, start)));
}

function spawn(fighter, returning = false) {
  const { id } = fighter;
  const start = returning
    ? starts.reduce((best, candidate) => spawnDistance(fighter, candidate) > spawnDistance(fighter, best) ? candidate : best)
    : (matchType === 'teams' ? teamStarts : starts)[id];
  Object.assign(fighter, {
    ...start, life: 1, angle: Math.atan2(center.y - start.y, center.x - start.x),
    fire: Math.max(fighter.fire ?? 0, id === 0 ? 0 : .65 + Math.random() * .28),
    hit: returning ? 1 : 0, dodge: 0, dash: 0, respawn: 0,
    jumpTime: 0, jumpHeight: 0, jumpDelay: 0, landing: 0, jumpClear: 0,
    strikeDelay: 0, strikeTime: 0, strikeAngle: 0, shield: fighter.bonuses.includes('shell'),
    lock: null, travelAngle: 0, stride: 0, lean: 0, strideWeight: 0, vx: 0, vy: 0, route: null, revealedUntil: 0, pushed: false, moving: false, reviver: null, reviveTime: 0, pendingAttack: null
  });
}

function updateRoundLabel() {
  if (roundTime === null) {
    roundLabel.textContent = `${round}. kör`;
    return;
  }
  const suffix = `${Math.ceil(roundTime)} mp`;
  roundLabel.textContent = matchType === 'points' ? suffix : `${round}. kör · ${suffix}`;
}

function scoreUpdate() {
  updateRoundLabel();
  renderScores(scoresLabel);
}

function renderScores(container) {
  const entries = matchType === 'teams' ? teams : fighters;
  container.replaceChildren(...entries.map((entry, index) => {
    const item = document.createElement('span');
    item.className = 'score';
    item.style.setProperty('--team', entry.color);
    const name = matchType !== 'teams' && index === 0 ? 'Te' : entry.name;
    item.innerHTML = `<i aria-hidden="true"></i>${name} <b>${scores[index]}</b>`;
    return item;
  }));
}

function showPanel(heading, detail, label) {
  title.textContent = heading;
  summary.textContent = detail;
  action.textContent = label;
  menuButton.hidden = !['paused', 'between'].includes(mode);
  document.body.dataset.mode = mode;
  setup.hidden = mode !== 'menu';
  roundScores.hidden = mode !== 'between' && mode !== 'finished';
  if (!roundScores.hidden) renderScores(roundScores);
  overlay.hidden = false;
}

function announce(text, seconds) {
  notice.textContent = text;
  notice.hidden = false;
  messageTime = seconds;
}

function beginRound(fresh) {
  if (fresh) {
    scores = starts.map(() => 0);
    bonusPool = [];
    round = 1;
    matchType = gameType.value;
    botLevel = botLevels[difficulty.value];
  } else {
    round += 1;
    arenaIndex = (arenaIndex + 1) % arenaMaps.length;
  }
  mode = 'playing';
  document.body.dataset.mode = mode;
  clearInput();
  effects.unlock();
  effects.play('start');
  resetArena(!fresh);
  overlay.hidden = true;
  setup.hidden = true;
  reload.hidden = false;
  showWeapon();
  updateBonusesLabel();
  pauseButton.disabled = false;
  action.blur();
  announce(currentArena.name + ' · A bambuszban elbújhatsz', 1.6);
}

function finishPlay(withSound = true) {
  if (withSound) effects.play('finish');
  clearInput();
  notice.hidden = true;
  pauseButton.disabled = true;
  reload.hidden = true;
  bonusesLabel.hidden = true;
  reviveStatus.hidden = true;
}

function winnerHeading(winner) {
  if (!winner) return 'Döntetlen!';
  if (matchType === 'teams') return winner.id === 0 ? 'Nyert a csapatod!' : 'Nyert a piros csapat!';
  return winner.id === 0 ? 'Te nyertél!' : `Nyertes: ${winner.name}`;
}

function finishRound(winner) {
  finishPlay();
  if (winner) scores[winner.id] += 1;
  scoreUpdate();
  const matchOver = winner && scores[winner.id] === 3;
  mode = matchOver ? 'finished' : 'between';
  const detail = matchOver
    ? `${round} kör alatt megvan a három győzelem.`
    : (winner ? 'A kör győztese kapott egy pontot.' : 'Ez a kör pont nélkül zárult.');
  showPanel(winnerHeading(winner), detail, matchOver ? 'Új meccs' : 'Következő kör');
}

function finishKnockoutRound() {
  finishPlay();
  const best = Math.max(...scores);
  const leaders = fighters.filter(fighter => scores[fighter.id] === best);
  const winner = leaders.length === 1 ? leaders[0] : null;
  const matchOver = winner && best >= KNOCKOUT_GOAL;
  mode = matchOver ? 'finished' : 'between';
  const detail = winner
    ? `${winner.id === 0 ? 'Te vezetsz' : `${winner.name} vezet`} · ${best} / ${KNOCKOUT_GOAL} pont`
    : `Holtverseny az élen · ${best} pont`;
  showPanel(matchOver ? winnerHeading(winner) : 'Kör vége', detail, matchOver ? 'Új meccs' : 'Következő kör');
}

function finishPointMatch() {
  finishPlay();
  const best = Math.max(...scores);
  const leaders = fighters.filter(fighter => scores[fighter.id] === best);
  const winner = leaders.length === 1 ? leaders[0] : null;
  mode = 'finished';
  const detail = winner ? `A győztes ${best} kiütést szerzett.` : `A legtöbb kiütés: ${best}.`;
  showPanel(winnerHeading(winner), detail, 'Új meccs');
}

function togglePause() {
  if (mode === 'playing') {
    mode = 'paused';
    clearInput();
    notice.hidden = true;
    reviveStatus.hidden = true;
    pauseButton.textContent = 'Folytatás';
    showPanel('Játék szünetel', 'Innen folytathatod a kört.', 'Folytatás');
  } else if (mode === 'paused') {
    mode = 'playing';
    document.body.dataset.mode = mode;
    overlay.hidden = true;
    pauseButton.textContent = 'Szünet';
    action.blur();
    pauseButton.blur();
  }
}

function intersectsCover(cover, x, y, radius) {
  const corner = cover.radius;
  const nearX = clamp(x, cover.x + corner, cover.x + cover.w - corner);
  const nearY = clamp(y, cover.y + corner, cover.y + cover.h - corner);
  return (x - nearX) ** 2 + (y - nearY) ** 2 < (radius + corner) ** 2;
}

function touchesCover(x, y, radius, height = -1) {
  return currentArena.covers.some(cover => height < cover.height && intersectsCover(cover, x, y, radius));
}

function move(fighter, dx, dy) {
  const beforeX = fighter.x;
  const beforeY = fighter.y;
  const x = clamp(fighter.x + dx, WALL.left + RADIUS, WALL.right - RADIUS);
  if (!touchesCover(x, fighter.y, RADIUS)) fighter.x = x;
  const y = clamp(fighter.y + dy, WALL.top + RADIUS, WALL.bottom - RADIUS);
  if (!touchesCover(fighter.x, y, RADIUS)) fighter.y = y;
  const travel = Math.hypot(fighter.x - beforeX, fighter.y - beforeY);
  fighter.moving = travel > .001;
  if (travel) fighter.travelAngle = Math.atan2(fighter.y - beforeY, fighter.x - beforeX);
  fighter.stride += travel / 11;
  fighter.lean = travel ? (fighter.x - beforeX) / travel : 0;
}

function playerMove() {
  const left = keys.has('KeyA') || keys.has('ArrowLeft');
  const right = keys.has('KeyD') || keys.has('ArrowRight');
  const up = keys.has('KeyW') || keys.has('ArrowUp');
  const down = keys.has('KeyS') || keys.has('ArrowDown');
  if (!left && !right && !up && !down) return touchMove;
  return unit(Number(right) - Number(left), Number(down) - Number(up));
}

function dodge() {
  const player = fighters[0];
  if (mode !== 'playing' || !player.life || player.dodge > 0 || player.jumpTime > 0) return;
  const direction = unit(playerMove().x, playerMove().y);
  player.dashDirection = direction.x || direction.y
    ? direction
    : { x: Math.cos(player.angle), y: Math.sin(player.angle) };
  effects.play('dodge');
  player.dash = .18;
  player.dodge = player.bonuses.includes('spring') ? .65 : 1.15;
  burst(player.x, player.y, player.color, 8);
}

function jump() {
  const player = fighters[0];
  if (mode !== 'playing' || !player.life || player.dash > 0 || player.jumpDelay > 0) return;
  effects.play('jump');
  player.jumpTime = JUMP_DURATION;
  player.jumpDelay = JUMP_INTERVAL;
  jumpPulse(player, false);
}

function jumpPulse(fighter, landing) {
  jumpPulses.push({ x: fighter.x, y: fighter.y, landing, time: JUMP_PULSE_TIME });
}

function updateJump(fighter, dt) {
  fighter.jumpDelay = Math.max(0, fighter.jumpDelay - dt);
  fighter.landing = Math.max(0, fighter.landing - dt);
  fighter.jumpClear = Math.max(0, fighter.jumpClear - dt);
  if (fighter.jumpTime === 0) return;
  fighter.jumpTime = Math.max(0, fighter.jumpTime - dt);
  const progress = fighter.jumpTime / JUMP_DURATION;
  fighter.jumpHeight = JUMP_HEIGHT * 4 * progress * (1 - progress);
  if (fighter.jumpTime === 0) {
    fighter.landing = LANDING_TIME;
    jumpPulse(fighter, true);
  }
}

function playerAim(player) {
  if (stickAim !== null) return stickAim;
  return Math.atan2(aim.y + player.jumpHeight - player.y, aim.x - player.x);
}

function fire(fighter) {
  if (!fighter.life || fighter.fire > 0) return;
  fighter.fire = SHOT_INTERVAL;
  fighter.revealedUntil = roundElapsed + 1.2;
  effects.play('fire', fighter.id === 0);
  const x = Math.cos(fighter.angle);
  const y = Math.sin(fighter.angle);
  shots.push({
    x: fighter.x + x * 14, y: fighter.y + y * 14, dx: x, dy: y,
    bounce: fighter.bonuses.includes('bounce'),
    owner: fighter.id, color: fighter.color, height: fighter.jumpHeight,
    life: fighter.id === 0 ? PLAYER_RANGE / SHOT_SPEED : .9
  });
  burst(fighter.x + x * 46, fighter.y + y * 46, '#ffdc87', 4, fighter.jumpHeight);
}

function hasClearPath(from, to, radius = 5, height = -1) {
  const steps = Math.ceil(distance(from, to) / 12);
  for (let step = 1; step <= steps; step += 1) {
    const fraction = step / steps;
    if (touchesCover(from.x + (to.x - from.x) * fraction, from.y + (to.y - from.y) * fraction, radius, height)) return false;
  }
  return true;
}

function damage(target, attackerId) {
  if (!target.life || target.hit > 0) return;
  if (target.shield) {
    effects.play('shield', target.id === 0);
    target.shield = false;
    burst(target.x, target.y, '#78d7ff', 12, target.jumpHeight);
    return;
  }
  effects.play('out', target.id === 0 || attackerId === 0);
  target.life = 0;
  target.pendingAttack = null;
  target.reviver = null;
  target.reviveTime = 0;
  burst(target.x, target.y, target.color, 26, target.jumpHeight);
  target.jumpTime = 0;
  target.jumpHeight = 0;
  if (matchType === 'points' || matchType === 'knockouts') {
    if (matchType === 'points') target.respawn = 2;
    scores[attackerId] += 1;
    scoreUpdate();
  }
  if (target.id === 0) {
    clearInput();
    const message = matchType === 'teams' ? 'Kiestél. Egy csapattárs feltámaszthat.'
      : (matchType === 'points' ? 'Mindjárt visszatérsz!' : 'Kiestél. A kör még tart.');
    announce(message, 2);
  }
}

function areOpponents(first, second) {
  return first !== second && (matchType !== 'teams' || first.team !== second.team);
}

function strikeReach(fighter) {
  return STRIKE_RANGE + (fighter.bonuses.includes('wave') ? 24 : 0);
}

function strike(fighter) {
  if (!fighter.life || fighter.strikeDelay > 0) return;
  effects.play('strike', fighter.id === 0);
  fighter.revealedUntil = roundElapsed + 1.2;
  fighter.strikeDelay = STRIKE_INTERVAL;
  fighter.strikeTime = STRIKE_TIME;
  fighter.strikeAngle = fighter.angle;
  const reach = strikeReach(fighter);
  for (const target of fighters) {
    if (!areOpponents(fighter, target) || !target.life || target.dash || distance(fighter, target) > reach) continue;
    if (Math.abs(fighter.jumpHeight - target.jumpHeight) > HIT_HEIGHT) continue;
    const angle = Math.atan2(target.y - fighter.y, target.x - fighter.x) - fighter.angle;
    if (Math.cos(angle) >= Math.cos(STRIKE_ANGLE) && hasClearPath(fighter, target)) damage(target, fighter.id);
  }
}

function strikeWithPlayer() {
  if (mode !== 'playing') return;
  const player = fighters[0];
  player.angle = playerAim(player);
  strike(player);
}

function burst(x, y, color, count, height = 0) {
  for (let index = 0; index < count; index += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 55 + Math.random() * 135;
    const life = .16 + Math.random() * .24;
    sparks.push({ x, y, dx: Math.cos(angle) * speed, dy: Math.sin(angle) * speed, color, life, height });
  }
}

function updateBonusesLabel() {
  const player = fighters[0];
  const names = player.bonuses.map(id => id === 'shell' && !player.shield
    ? 'Burok (elhasznált)'
    : bonusTypes.find(bonus => bonus.id === id).name);
  if (isHidden(player)) names.unshift('Rejtve');
  const label = names.join(' · ');
  bonusesLabel.hidden = !player.life || !label;
  if (bonusesLabel.textContent !== label) bonusesLabel.textContent = label;
}

function randomBonusSpot() {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const spot = {
      x: WALL.left + 72 + Math.random() * (WALL.right - WALL.left - 144),
      y: WALL.top + 72 + Math.random() * (WALL.bottom - WALL.top - 144)
    };
    if (touchesCover(spot.x, spot.y, 52) || onTrack(spot) || inGrove(spot)) continue;
    if (stations.some(station => station.spot && distance(station.spot, spot) < 170)) continue;
    if (fighters.some(fighter => fighter.life && distance(fighter, spot) < 65)) continue;
    return spot;
  }
  return null;
}

function drawRandomBonus() {
  if (!bonusPool.length) bonusPool = [...bonusTypes];
  const index = Math.floor(Math.random() * bonusPool.length);
  return bonusPool.splice(index, 1)[0];
}

function updateStations(dt) {
  for (const station of stations) {
    station.wait = Math.max(0, station.wait - dt);
    if (station.wait > 0) continue;
    if (!station.spot) {
      station.spot = randomBonusSpot();
      if (!station.spot) {
        station.wait = 1;
        continue;
      }
      station.bonus = drawRandomBonus();
    }
    const { bonus, spot } = station;
    let collector;
    let closest = Infinity;
    for (const fighter of fighters) {
      if (!fighter.life || fighter.jumpTime > 0 || fighter.bonuses.includes(bonus.id)) continue;
      const gap = distance(fighter, spot);
      const reach = fighter.bonuses.includes('magnet') ? 105 : 31;
      if (gap >= closest || gap >= reach || !hasClearPath(fighter, spot)) continue;
      closest = gap;
      collector = fighter;
    }
    if (!collector) continue;
    if (collector.bonuses.length === 2) {
      if (collector.bonuses.shift() === 'shell') collector.shield = false;
    }
    effects.play('pickup', collector.id === 0);
    collector.bonuses.push(bonus.id);
    if (bonus.id === 'shell') collector.shield = true;
    burst(spot.x, spot.y, bonus.color, 14);
    if (collector.id === 0) announce(`${bonus.name} · ${bonus.detail}`, 2);
    station.spot = null;
    station.wait = 7 + Math.random() * 6;
  }
}

function findRescueTarget(bot) {
  return fighters.find(teammate =>
    teammate.team === bot.team && !teammate.life &&
    (teammate.reviver === null || teammate.reviver === bot.id) &&
    distance(bot, teammate) < 330 && hasClearPath(bot, teammate));
}

function updateRevives(dt) {
  const idleFighters = fighters.filter(fighter => fighter.life && !fighter.pushed && !fighter.moving && !fighter.dash && !fighter.jumpTime);
  const assigned = new Set();
  for (const fallen of fighters) {
    if (fallen.life) continue;
    const candidates = fallen.pushed ? [] : idleFighters.filter(fighter =>
      fighter.team === fallen.team && !assigned.has(fighter.id) &&
      distance(fighter, fallen) <= REVIVE_RANGE && hasClearPath(fighter, fallen));
    const rescuer = candidates.find(fighter => fighter.id === fallen.reviver) ?? candidates[0];
    if (fallen.reviver !== (rescuer?.id ?? null)) fallen.reviveTime = 0;
    fallen.reviver = rescuer?.id ?? null;
    if (!rescuer) continue;
    assigned.add(rescuer.id);
    fallen.reviveTime += dt;
    if (fallen.reviveTime < REVIVE_SECONDS) continue;

    effects.play('revive', fallen.id === 0 || rescuer.id === 0);
    fallen.life = 1;
    fallen.hit = 0;
    fallen.dash = 0;
    fallen.strikeTime = 0;
    fallen.reviver = null;
    fallen.reviveTime = 0;
    burst(fallen.x, fallen.y, fallen.team.color, 24);
    if (fallen.id === 0) announce('Visszatértél!', 1.5);
    else if (rescuer.id === 0) announce(`${fallen.name} visszatért!`, 1.5);
  }

  const target = fighters.find(fighter => fighter.reviver === 0 || (fighter.id === 0 && fighter.reviver !== null));
  reviveStatus.hidden = !target;
  if (target) {
    const remaining = Math.ceil(REVIVE_SECONDS - target.reviveTime);
    const label = target.id === 0 ? `Feltámasztanak · ${remaining} mp` : `Feltámasztás · ${remaining} mp`;
    if (reviveStatus.textContent !== label) reviveStatus.textContent = label;
  }
}

function prepareBotAttack(fighter, target) {
  const gap = distance(fighter, target);
  const canStrike = fighter.strikeDelay === 0 && gap <= strikeReach(fighter);
  const canShoot = fighter.fire === 0 && gap < 440;
  if ((!canStrike && !canShoot) || target.dash || target.jumpHeight > HIT_HEIGHT ||
      !hasClearPath(fighter, target, 5, 0)) {
    fighter.pendingAttack = null;
    return;
  }

  const pending = fighter.pendingAttack;
  if (pending?.target === target.id && (pending.action === strike ? canStrike : canShoot)) {
    if (roundElapsed >= pending.readyAt) {
      fighter.pendingAttack = null;
      pending.action(fighter);
    }
    return;
  }
  fighter.pendingAttack = {
    target: target.id,
    action: canStrike ? strike : fire,
    readyAt: roundElapsed + botLevel.reaction
  };
}

function adaptBot(fighter, dt) {
  const opponents = fighters.filter(other => other.life && areOpponents(fighter, other) &&
    (!isHidden(other) || distance(fighter, other) < 70));
  const target = opponents.reduce((closest, other) =>
    !closest || distance(fighter, other) < distance(fighter, closest) ? other : closest, null);
  const gap = target ? distance(fighter, target) : Infinity;
  const rescue = matchType === 'teams' ? findRescueTarget(fighter) : null;
  if (rescue && (gap > 115 || distance(fighter, rescue) <= REVIVE_RANGE)) {
    fighter.pendingAttack = null;
    if (distance(fighter, rescue) > REVIVE_RANGE - 3) {
      const goal = hasClearPath(fighter, rescue, RADIUS) ? rescue : routeStep(fighter, rescue);
      const direction = unit(goal.x - fighter.x, goal.y - fighter.y);
      move(fighter, direction.x * dt * botLevel.speed, direction.y * dt * botLevel.speed);
    }
    return;
  }
  if (!target) {
    fighter.pendingAttack = null;
    const groves = currentArena.groves;
    const visit = Math.floor(roundElapsed / 8);
    const grove = groves[(fighter.id + visit) % groves.length];
    const corner = (fighter.id + Math.floor(visit / groves.length) + Math.floor(roundElapsed % 8 / 2)) % 4;
    const search = {
      x: grove.x + grove.w * (corner === 0 || corner === 3 ? .2 : .8),
      y: grove.y + grove.h * (corner < 2 ? .2 : .8)
    };
    const goal = hasClearPath(fighter, search, RADIUS) ? search : routeStep(fighter, search);
    const heading = unit(goal.x - fighter.x, goal.y - fighter.y);
    move(fighter, heading.x * dt * botLevel.speed, heading.y * dt * botLevel.speed);
    fighter.angle = Math.atan2(heading.y, heading.x);
    return;
  }
  const nearbyBonus = gap > 140 && stations.find(station =>
    station.spot && distance(fighter, station.spot) < 190 &&
    !fighter.bonuses.includes(station.bonus.id) && hasClearPath(fighter, station.spot));
  const goal = nearbyBonus ? nearbyBonus.spot : target;
  const heading = unit(goal.x - fighter.x, goal.y - fighter.y);
  const clock = roundElapsed;
  const strafe = Math.sin(clock * 2 + fighter.id * 2);
  const advance = gap > 180 || (fighter.fire > 0 && gap > 62) ? 1 : gap < 54 ? -.8 : .12;
  let direction = nearbyBonus ? heading
    : unit(heading.x * advance - heading.y * strafe, heading.y * advance + heading.x * strafe);
  if (!hasClearPath(fighter, goal, RADIUS)) {
    const next = routeStep(fighter, goal);
    direction = unit(next.x - fighter.x, next.y - fighter.y);
  } else {
    fighter.route = null;
  }
  const speed = botLevel.speed * (fighter.bonuses.includes('rush') ? 1.17 : 1);
  move(fighter, direction.x * dt * speed, direction.y * dt * speed);
  fighter.angle = Math.atan2(target.y - fighter.y, target.x - fighter.x) + Math.sin(clock * 6 + fighter.id) * botLevel.aimError;
  prepareBotAttack(fighter, target);
}

function updateShots(dt) {
  const player = fighters[0];
  shots = shots.filter(shot => {
    shot.life -= dt;
    if (shot.life <= 0) return false;
    const oldX = shot.x;
    const oldY = shot.y;
    shot.x += shot.dx * dt * SHOT_SPEED;
    shot.y += shot.dy * dt * SHOT_SPEED;
    if (shot.x < WALL.left || shot.x > WALL.right || shot.y < WALL.top || shot.y > WALL.bottom ||
        touchesCover(shot.x, shot.y, 5, shot.height)) {
      burst(shot.x, shot.y, '#ffdc87', 4, shot.height);
      if (!shot.bounce) return false;
      shot.bounce = false;
      if (shot.x < WALL.left || shot.x > WALL.right || touchesCover(shot.x, oldY, 5, shot.height)) shot.dx *= -1;
      else shot.dy *= -1;
      shot.x = oldX;
      shot.y = oldY;
      return true;
    }
    if (!shot.passedUnderPlayer && player.life && player.jumpTime &&
        player.jumpHeight - shot.height > HIT_HEIGHT &&
        areOpponents(fighters[shot.owner], player) && distance(player, shot) < RADIUS + 3) {
      shot.passedUnderPlayer = true;
      player.jumpClear = CLEAR_NOTICE_TIME;
      burst(shot.x, shot.y, '#c0f6ff', 5, shot.height);
    }
    const hit = fighters.find(fighter =>
      fighter.life && !fighter.dash && areOpponents(fighters[shot.owner], fighter) &&
      Math.abs(fighter.jumpHeight - shot.height) <= HIT_HEIGHT && distance(fighter, shot) < RADIUS + 3);
    if (!hit) return true;
    damage(hit, shot.owner);
    return false;
  });
}

function update(dt) {
  if (mode !== 'playing') return;
  roundElapsed += dt;
  for (const fighter of fighters) fighter.pushed = false;
  updateCarts(dt);
  if (roundTime !== null) {
    const lastSecond = Math.ceil(roundTime);
    roundTime = Math.max(0, roundTime - dt);
    if (Math.ceil(roundTime) !== lastSecond) updateRoundLabel();
  }
  messageTime -= dt;
  if (messageTime <= 0) notice.hidden = true;

  for (const fighter of fighters) {
    fighter.strideWeight += ((fighter.moving ? 1 : 0) - fighter.strideWeight) * (1 - Math.exp(-dt * 22));
    fighter.moving = false;
    fighter.fire = Math.max(0, fighter.fire - dt);
    if (!fighter.life) {
      if (fighter.respawn > 0) {
        fighter.respawn = Math.max(0, fighter.respawn - dt);
        if (fighter.respawn === 0) spawn(fighter, true);
      }
      continue;
    }
    fighter.strikeDelay = Math.max(0, fighter.strikeDelay - dt);
    fighter.strikeTime = Math.max(0, fighter.strikeTime - dt);
    fighter.hit = Math.max(0, fighter.hit - dt);
    fighter.dash = Math.max(0, fighter.dash - dt);
    fighter.dodge = Math.max(0, fighter.dodge - dt);
    updateJump(fighter, dt);
    if (fighter.id !== 0) {
      adaptBot(fighter, dt);
      continue;
    }
    const direction = fighter.dash ? fighter.dashDirection : playerMove();
    const speed = fighter.dash ? 540 : 230 * (fighter.bonuses.includes('rush') ? 1.17 : 1);
    const blend = fighter.dash || (!direction.x && !direction.y) ? 1 : 1 - Math.exp(-dt * 31);
    fighter.vx += (direction.x * speed - fighter.vx) * blend;
    fighter.vy += (direction.y * speed - fighter.vy) * blend;
    move(fighter, fighter.vx * dt, fighter.vy * dt);
    fighter.angle = playerAim(fighter);
    if (aim.pointer !== null) fire(fighter);
  }

  updateShots(dt);
  if (matchType === 'teams') updateRevives(dt);
  updateStations(dt);
  jumpPulses = jumpPulses.filter(pulse => {
    pulse.time -= dt;
    return pulse.time > 0;
  });
  sparks = sparks.filter(spark => {
    spark.x += spark.dx * dt;
    spark.y += spark.dy * dt;
    spark.life -= dt;
    return spark.life > 0;
  });
  const player = fighters[0];
  updateBonusesLabel();
  if (matchType === 'points') {
    if (roundTime === 0) finishPointMatch();
    return;
  }
  if (matchType === 'teams') {
    const living = [0, 0];
    for (const fighter of fighters) living[fighter.team.id] += fighter.life;
    if (living[0] === 0 || living[1] === 0) {
      const winner = living[0] === living[1] ? null : teams[living[0] > 0 ? 0 : 1];
      finishRound(winner);
    }
    return;
  }

  const alive = fighters.filter(fighter => fighter.life);
  if (matchType === 'knockouts') {
    if (alive.length <= 1 || roundTime === 0) finishKnockoutRound();
    return;
  }
  if (alive.length <= 1) {
    finishRound(alive[0]);
  } else if (roundTime === 0) {
    finishRound(null);
  }
}

function tile(x, y, width, height, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fill();
}

function polygon(color, points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  points.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath();
  ctx.fill();
}

function ellipse(context, x, y, width, height, color) {
  context.fillStyle = color;
  context.beginPath();
  context.ellipse(x, y, width, height, 0, 0, Math.PI * 2);
  context.fill();
}

function drawReviveMarker(fighter) {
  const { x, y, team, reviveTime } = fighter;
  tile(x - 15, y - 15, 30, 30, 8, '#182332');
  tile(x - 2, y - 9, 4, 18, 1, team.color);
  tile(x - 9, y - 2, 18, 4, 1, team.color);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#506275';
  ctx.beginPath();
  ctx.arc(x, y, 22, 0, Math.PI * 2);
  ctx.stroke();
  if (reviveTime > 0) {
    ctx.strokeStyle = team.color;
    ctx.beginPath();
    ctx.arc(x, y, 22, -Math.PI / 2, -Math.PI / 2 + reviveTime / REVIVE_SECONDS * Math.PI * 2);
    ctx.stroke();
  }
}

function drawFighter(fighter) {
  const { x, y, color, angle, hit, dash, jumpHeight } = fighter;
  const teamColor = matchType === 'teams' ? fighter.team.color : color;
  if (!fighter.life) {
    if (matchType === 'teams') drawReviveMarker(fighter);
    else tile(x - 12, y - 7, 24, 14, 6, '#2b3c48');
    return;
  }
  if (fighter.strikeTime > 0) {
    const progress = 1 - fighter.strikeTime / STRIKE_TIME;
    const strikeAngle = fighter.strikeAngle;
    ctx.save();
    ctx.globalAlpha = 1 - progress;
    ctx.strokeStyle = '#fff3da';
    ctx.lineWidth = 6 - progress * 4;
    ctx.beginPath();
    const extension = fighter.bonuses.includes('wave') ? 24 : 0;
    ctx.arc(x, y - jumpHeight, 45 + progress * 22 + extension, strikeAngle - STRIKE_ANGLE, strikeAngle + STRIKE_ANGLE);
    ctx.stroke();
    ctx.restore();
  }
  ctx.save();
  ctx.globalAlpha = 1 - jumpHeight / (JUMP_HEIGHT * 1.8);
  ellipse(ctx, x + 7, y + 11, 24, 12, '#202c42a8');
  ellipse(ctx, x + 2, y + 7, 18, 9, '#202c42bb');
  ctx.restore();
  if (fighter.id === 0 || matchType === 'teams') {
    ctx.strokeStyle = '#152039ac';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(x, y + 10, 31, 16, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = dash ? '#fff3da' : fighter.id === 0 ? '#73ffcd' : teamColor;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.save();
  const step = reducedMotion.matches || jumpHeight ? 0 : fighter.strideWeight * Math.sin(fighter.stride);
  drawFeet(ctx, fighter, step);
  const breath = reducedMotion.matches ? 0 : Math.sin(roundElapsed * 3.8 + fighter.id) * (1 - fighter.strideWeight);
  ctx.translate(x, y - FIGHTER_LIFT - 5 - jumpHeight - Math.abs(step) * 6 - breath * 1.6);
  ctx.scale(1, 1 / VIEW_DEPTH);
  if (!reducedMotion.matches && jumpHeight > 16) {
    ctx.save();
    ctx.strokeStyle = '#d5f4ff';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.globalAlpha = Math.min(.65, jumpHeight / JUMP_HEIGHT);
    for (const [offset, drop, length] of [[-21, 12, 19], [8, 21, 23], [24, 12, 13]]) {
      ctx.beginPath();
      ctx.moveTo(offset, drop);
      ctx.lineTo(offset, drop + length);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.save();
  const swing = reducedMotion.matches || !fighter.strikeTime ? 0 : Math.sin(Math.PI * fighter.strikeTime / STRIKE_TIME);
  ctx.rotate(Math.atan2(Math.sin(angle) * VIEW_DEPTH, Math.cos(angle)) + swing * .92);
  ctx.translate(swing * 13, 0);
  if (fighter.id === 0 && !aimingStick) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.setLineDash([6, 10]);
    ctx.beginPath();
    ctx.moveTo(55, 0);
    ctx.lineTo(108, 0);
    ctx.strokeStyle = '#17233288';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.strokeStyle = fighter.fire > 0 ? '#ffffffaa' : '#ffe474';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }
  const flash = 1 - (SHOT_INTERVAL - fighter.fire) / .16;
  if (flash > 0) {
    ctx.save();
    ctx.globalAlpha = Math.sqrt(flash);
    ctx.shadowColor = '#ffae20';
    ctx.shadowBlur = 15;
    polygon('#ff8c20', [[42,0],[64,-21],[60,-7],[97,0],[60,8],[67,20]]);
    polygon('#ffffd9', [[43,0],[62,-6],[80,0],[62,6]]);
    ctx.restore();
    if (!reducedMotion.matches) ctx.translate(-7 * flash, 0);
  }
  // Az M4 játékbeli, stilizált sziluettje.
  tile(9, -6, 27, 13, 4, '#101a2b');
  tile(12, -4, 22, 9, 3, '#202b38');
  tile(21, -6, 12, 4, 2, '#758894');
  tile(33, -2, 12, 5, 2, '#202b38');
  tile(26, 4, 6, 7, 2, '#202b38');
  tile(42, -3, 5, 7, 2, '#ea9a52');
  tile(30, -3, 9, 2, 1, '#9ca7b2');
  ellipse(ctx, 22, 7, 6, 6, '#242235');
  ellipse(ctx, 22, 5, 5, 4, '#ffe4b2');
  ctx.restore();
  ctx.save();
  if (!reducedMotion.matches) {
    ctx.rotate(.09 * step + .11 * fighter.lean * fighter.strideWeight);
    const lift = .13 * jumpHeight / JUMP_HEIGHT;
    const landing = .22 * fighter.landing / LANDING_TIME;
    ctx.scale(1 - lift + landing - breath*.018, 1 + lift - landing + breath*.023);
  }
  const size = touchScreen.matches ? 1.26 : 1.12;
  ctx.scale(size, size);
  drawCharacterModel(ctx, fighter.character, Math.PI / 2 - angle, hit > .17);
  ctx.restore();
  if (fighter.shield) {
    const bubble = ctx.createRadialGradient(-5,-6,9,0,0,35);
    bubble.addColorStop(0,'#adedff09');
    bubble.addColorStop(.82,'#38bcff55');
    bubble.addColorStop(1,'#b3faffcc');
    ctx.fillStyle = bubble;
    ctx.strokeStyle = '#d5feff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  tile(-13, -43, 26, 7, 3, '#202740');
  tile(-11, -42, 22, 4, 2, teamColor);
  if (fighter.pendingAttack) {
    const progress = 1 - (fighter.pendingAttack.readyAt - roundElapsed) / botLevel.reaction;
    const radius = 3 + progress * 3;
    polygon('#ffe8a3', [[-radius, -47], [0, -47 - radius], [radius, -47], [0, -47 + radius]]);
  }
  if (fighter.id === 0) {
    ctx.fillStyle = '#73ffcd';
    ctx.translate(0, -5 + (reducedMotion.matches ? 0 : Math.sin(roundElapsed*5)*2));
    ctx.beginPath();
    ctx.moveTo(-10, -56);
    ctx.lineTo(10, -56);
    ctx.lineTo(0, -43);
    ctx.closePath();
    ctx.strokeStyle = '#162437';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fill();
  }
  ctx.restore();
}

function createPicker() {
  for (const character of characters) {
    const label = document.createElement('label');
    label.className = 'character-choice';
    label.style.setProperty('--character', character.color);
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'character';
    input.value = character.id;
    input.checked = character === selectedCharacter;
    input.addEventListener('change', () => {
      if (mode !== 'menu') return;
      selectedCharacter = character;
      chooseLineup();
      resetArena();
    });
    const option = document.createElement('span');
    option.className = 'character-option';
    const portrait = document.createElement('canvas');
    portrait.width = 64;
    portrait.height = 64;
    portrait.setAttribute('aria-hidden', 'true');
    const portraitContext = portrait.getContext('2d');
    portraitContext.translate(32, 36);
    drawCharacterModel(portraitContext, character, -.38);
    option.append(portrait, character.name);
    label.append(input, option);
    picker.append(label);
  }
}

function drawBonus({ spot: { x, y }, bonus }) {
  ellipse(ctx, x + 2, y + 4, 17, 7, '#202c428f');
  ctx.save();
  const bob = reducedMotion.matches ? 0 : Math.sin(roundElapsed * 3.8 + x);
  ctx.translate(x, y - 18 - bob * 6);
  ctx.rotate(.1 * bob);
  ctx.scale(1, 1 / VIEW_DEPTH);
  ctx.shadowColor = bonus.color;
  ctx.shadowBlur = 12;
  tile(-20, -16, 40, 40, 10, '#293241');
  tile(-20, -20, 40, 40, 10, bonus.color);
  tile(-13, -19, 20, 3, 1.5, '#ffffffcf');
  ctx.shadowBlur = 0;
  tile(-15, -15, 30, 30, 6, '#1a2636');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.fillStyle = bonus.color;
  ctx.fillText(bonus.icon, 0, 1);
  ctx.restore();
}

function drawShot(shot) {
  ctx.save();
  ctx.lineCap = 'round';
  const y = shot.y - FIGHTER_LIFT - shot.height;
  for (const [length, width, opacity, color] of [
    [shot.owner === 0 ? 72 : 40, 15, .55, '#172332'],
    [shot.owner === 0 ? 58 : 34, 10, 1, shot.owner === 0 ? '#ffae16' : '#ff6648'],
    [24, 6, 1, "#fffcd7"],
    [8, 2.5, 1, '#fff3da']
  ]) {
    ctx.beginPath();
    ctx.globalAlpha = opacity;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.moveTo(shot.x - shot.dx * length, y - shot.dy * length);
    ctx.lineTo(shot.x, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawJumpPulse(pulse) {
  const progress = 1 - pulse.time / JUMP_PULSE_TIME;
  const radius = 13 + progress * (pulse.landing ? 34 : 24);
  ctx.save();
  ctx.globalAlpha = (1 - progress) * .75;
  ctx.strokeStyle = '#bceffa';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(pulse.x, pulse.y + 6, radius, radius * .55, 0, 0, Math.PI * 2);
  ctx.stroke();
  if (!reducedMotion.matches) {
    for (const angle of [0, .85, 1.8, 2.9, 3.9, 5.2]) {
      const x = pulse.x + Math.cos(angle) * radius;
      const y = pulse.y + Math.sin(angle) * radius * .55;
      ellipse(ctx, x, y, 4 - 2 * progress, 3 - 1.5 * progress, '#e6f4e3');
    }
  }
  ctx.restore();
}

function drawJumpNotice(player) {
  if (!player.life || player.jumpClear <= 0) return;
  ctx.save();
  ctx.translate(player.x, Math.max(-20, player.y - FIGHTER_LIFT - player.jumpHeight - 52));
  ctx.scale(1, 1 / VIEW_DEPTH);
  ctx.globalAlpha = Math.min(1, player.jumpClear * 5);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 18px system-ui, sans-serif';
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#182332';
  ctx.fillStyle = '#c0f6ff';
  const text = 'Átugrottad!';
  ctx.strokeText(text, 0, 0);
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

const skillButtons = document.querySelectorAll('.touch-actions button');
const touchScreen = matchMedia('(any-pointer: coarse)');
const cameraButton = document.querySelector('#camera');
let follow = true;
let view = { x: 0, y: 0, w: WIDTH, h: arena.height };
cameraButton.onclick = () => {
  follow = !follow;
  cameraButton.textContent = follow ? 'Teljes pálya' : 'Követés';
  cameraButton.blur();
};

function updateView() {
  const player = fighters[0];
  const mobile = touchScreen.matches && mode === 'playing';
  const ratio = mobile ? arena.clientWidth / Math.max(1, arena.clientHeight) : WIDTH / arena.height;
  if (!ratio) return;
  const tracking = mobile && follow && player.life;
  const w = tracking ? Math.min(1220, 675 * ratio) : Math.max(WIDTH, arena.height * ratio);
  const h = w / ratio;
  const x = tracking ? clamp(player.x - w / 2, 24, WIDTH - 24 - w) : (WIDTH - w) / 2;
  const y = tracking ? clamp(VIEW_TOP + player.y * VIEW_DEPTH - 32 - h / 2, -105, arena.height + 56 - h) : (arena.height - h) / 2;
  view = { x, y, w, h };
  if (aim.pointer !== null) projectAim();
  if (mobile) {
    const px = (player.x - x) / w;
    const py = (VIEW_TOP + player.y * VIEW_DEPTH - y) / h;
    stick.classList.toggle('dim', py > .59 && px < .29);
    aimStick.classList.toggle('dim', py > .59 && px > .71);
    for (const button of skillButtons) button.classList.toggle('dim', py > .38 && px > .57);
  }
  ctx.fillStyle = '#131d2b';
  ctx.fillRect(0, 0, WIDTH, arena.height);
  ctx.setTransform(WIDTH / w, 0, 0, arena.height / h, -x * WIDTH / w, -y * arena.height / h);
}

function drawDirections(player) {
  if (view.w >= WIDTH || !player.life) return;
  for (const other of fighters) {
    if (!other.life || other === player || (isHidden(other) && areOpponents(player, other))) continue;
    const x = other.x - view.x;
    const y = VIEW_TOP + (other.y - FIGHTER_LIFT) * VIEW_DEPTH - view.y;
    if (x >= 0 && x <= view.w && y >= 0 && y <= view.h) continue;
    ctx.save();
    ctx.translate(view.x + clamp(x, 19, view.w - 19), view.y + clamp(y, 19, view.h - 19));
    ctx.rotate(Math.atan2((other.y - player.y) * VIEW_DEPTH, other.x - player.x));
    ctx.fillStyle = areOpponents(player, other) ? '#ff7552' : '#66dcff';
    ctx.strokeStyle = '#162537';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(-9, -12);
    ctx.lineTo(-9, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function showWeapon() {
  const player = fighters[0];
  const time = value => (Math.ceil(value * 10) / 10).toFixed(1).replace('.', ',');
  const ready = player.life && !player.fire;
  const shot = ready ? 'Lövés kész' : player.fire > SHOT_INTERVAL - .28 ? 'Lövés!' : 'Töltés ' + time(player.fire) + ' mp';
  const strike = player.strikeDelay ? time(player.strikeDelay) + ' mp' : 'kész';
  const status = player.life ? shot + ' · Csapás ' + strike :
    player.respawn ? 'Visszatérés ' + time(player.respawn) + ' mp' :
    matchType === 'teams' ? 'Élesztésre vársz' : 'Kiestél · Néző mód';
  reload.hidden = false;
  if (reload.textContent !== status) reload.textContent = status;
  const percent = player.life ? Math.floor((1 - player.fire / SHOT_INTERVAL) * 100) : 0;
  if (reload.dataset.percent !== String(percent)) {
    reload.dataset.percent = percent;
    for (const element of [reload, aimStick]) {
      element.style.setProperty('--charge', percent + '%');
      element.style.setProperty('--charge-color', ready ? '#7affc9' : '#ffbd53');
    }
  }
}

function draw() {
  ctx.save();
  updateView();
  if (mode === 'playing') showWeapon();
  ctx.drawImage(floor, 0, -120);
  ctx.save();
  ctx.translate(0, VIEW_TOP);
  ctx.scale(1, VIEW_DEPTH);
  drawAtmosphere(ctx, currentArena, reducedMotion.matches ? 0 : roundElapsed);
  jumpPulses.forEach(drawJumpPulse);
  for (const grove of currentArena.groves) {
    const nearby = fighters.some(f => f.life && f.moving && f.x > grove.x && f.x < grove.x+grove.w &&
      f.y > grove.y && f.y < grove.y+grove.h && (f.id === 0 || !isHidden(f)));
    const sway = reducedMotion.matches ? 0 : Math.sin(roundElapsed * (nearby ? 19 : 2) + grove.x) * (nearby ? 5 : 1.6);
    ctx.globalAlpha = inGrove(fighters[0]) ? .63 : 1;
    ctx.drawImage(grove.sprite, grove.x - 16 + sway, grove.y - 44);
  }
  ctx.globalAlpha = 1;
  if (aimingStick && fighters[0].life) drawSight(ctx, fighters[0]);
  const scene = [
    ...coverLayers,
    ...stations.filter(station => station.spot).map(station => ({
      depth: station.spot.y, draw: () => drawBonus(station)
    })),
    ...fighters.filter(fighter => fighter.id === 0 || !isHidden(fighter) ||
      !areOpponents(fighters[0], fighter) || distance(fighters[0], fighter) < 70)
      .map(fighter => ({ depth: fighter.y, draw: () => drawFighter(fighter) })),
    ...shots.map(shot => ({ depth: shot.y, draw: () => drawShot(shot) }))
  ];
  scene.sort((a, b) => a.depth - b.depth).forEach(layer => layer.draw());

  const player = fighters[0];
  const behindCover = currentArena.covers.some(crate => crate.height &&
    player.x >= crate.x - 24 && player.x <= crate.x + crate.w + 12 &&
    player.y < crate.y + crate.h && player.y >= crate.y - crate.height - 12);
  if (player.life && behindCover) {
    ctx.beginPath();
    ctx.strokeStyle = '#fff3da';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.ellipse(player.x, player.y + 6, 25, 16, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  for (const spark of sparks) {
    ctx.globalAlpha = Math.min(1, spark.life * 5);
    const sx = spark.x;
    const sy = spark.y - FIGHTER_LIFT - spark.height;
    const r = 2 + spark.life * 9;
    ellipse(ctx, sx, sy, r+1, r+1, '#4d284467');
    ellipse(ctx, sx, sy, r, r, spark.color);
    ellipse(ctx, sx-1, sy-1, r*.5, r*.5, '#fff7c0');
  }
  ctx.globalAlpha = 1;
  drawTarget(ctx, player);
  drawJumpNotice(player);
  ctx.restore();
  drawDirections(player);
  ctx.restore();
}

function frame(now) {
  const elapsed = Math.min((now - previous) / 1000, .04);
  previous = now;
  const steps = Math.max(1, Math.ceil(elapsed / .008));
  for (let step = 0; step < steps; step += 1) update(elapsed / steps);
  if (mode === 'playing' || (!touchScreen.matches && (mode === 'between' || mode === 'finished'))) draw();
  requestAnimationFrame(frame);
}

function updateAim(event) {
  stickAim = null;
  const bounds = arena.getBoundingClientRect();
  aim.u = (event.clientX - bounds.left) / bounds.width;
  aim.v = (event.clientY - bounds.top) / bounds.height;
  projectAim();
}

function projectAim() {
  aim.x = view.x + aim.u * view.w;
  const screenY = view.y + aim.v * view.h;
  aim.y = (screenY - VIEW_TOP) / VIEW_DEPTH + FIGHTER_LIFT;
}

arena.addEventListener('pointermove', event => {
  if (!aimStick.classList.contains('busy') && (event.pointerType === 'mouse' || event.pointerId === aim.pointer)) updateAim(event);
});
arena.addEventListener('contextmenu', event => event.preventDefault());
arena.addEventListener('mousedown', event => {
  if (event.button !== 2 || aimStick.classList.contains('busy')) return;
  updateAim(event);
  strikeWithPlayer();
});
arena.addEventListener('pointerdown', event => {
  if (event.button !== 0 || mode !== 'playing' || aim.pointer !== null || movementZone(event) || aimStick.classList.contains('busy')) return;
  updateAim(event);
  arena.setPointerCapture(event.pointerId);
  aim.pointer = event.pointerId;
  const player = fighters[0];
  player.angle = playerAim(player);
  fire(player);
});
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  arena.addEventListener(type, event => {
    if (event.pointerId === aim.pointer) aim.pointer = null;
  });
}

function quickShot(player) {
  let nearest = null;
  if (!player.life || player.fire > 0) return;
  let range = PLAYER_RANGE;
  for (const other of fighters) {
    const gap = distance(player, other);
    if (!other.life || other.hit > 0 || !areOpponents(player, other) || gap > range || other.dash ||
        (isHidden(other) && gap >= 70) || Math.abs(player.jumpHeight - other.jumpHeight) > HIT_HEIGHT ||
        !hasClearPath(player, other, 5, player.jumpHeight)) continue;
    nearest = other;
    range = gap;
  }
  if (nearest) {
    // A céljelző a lövés pillanatát rögzíti, nem követi az ellenfelet.
    player.lock = { x: nearest.x, y: nearest.y - nearest.jumpHeight - FIGHTER_LIFT, time: roundElapsed };
    stickAim = Math.atan2(nearest.y - player.y, nearest.x - player.x);
    player.angle = stickAim;
  }
  fire(player);
}

function bindStick(element, aiming) {
  const knob = element.firstElementChild;
  let pointer = null;
  let aimed = false;
  let contact;
  let origin;
  function clear() {
    pointer = null;
    knob.style.transform = '';
    element.style.transform = '';
    element.classList.remove('busy', 'cancel');
    if (aiming) aimingStick = false;
    else touchMove = { x: 0, y: 0 };
  }
  function drag(event) {
    if (event.pointerId !== pointer) return;
    const x = event.clientX - origin.x;
    const y = event.clientY - origin.y;
    if (aiming && !aimed && Math.hypot(event.clientX - contact.x, event.clientY - contact.y) < 10) return;
    const magnitude = Math.hypot(x, y);
    const direction = unit(x, y);
    const travel = Math.min(magnitude, origin.size * .32);
    knob.style.transform = `translate(${direction.x * travel}px, ${direction.y * travel}px)`;
    if (aiming) {
      aimingStick = magnitude > origin.size * (aimed ? .10 : .16);
      if (aimingStick) {
        aimed = true;
        stickAim = Math.atan2(y / VIEW_DEPTH, x);
        fighters[0].angle = stickAim;
      }
      element.classList.toggle('cancel', aimed && !aimingStick);
    } else {
      const pressure = clamp((magnitude / origin.size - .06) / .23, 0, 1);
      touchMove = { x: direction.x * pressure, y: direction.y * pressure };
    }
  }
  function start(event) {
    if (mode !== 'playing' || pointer !== null || !fighters[0].life) return;
    if (aiming) aim.pointer = null;
    aimed = false;
    contact = { x: event.clientX, y: event.clientY };
    pointer = event.pointerId;
    element.setPointerCapture(pointer);
    const box = element.getBoundingClientRect();
    origin = { x: box.left + box.width / 2, y: box.top + box.height / 2, size: box.width };
    if (event.currentTarget === arena) {
      element.style.transform = `translate(${event.clientX - origin.x}px, ${event.clientY - origin.y}px)`;
      origin.x = event.clientX;
      origin.y = event.clientY;
    }
    element.classList.add('busy');
    drag(event);
  }
  element.addEventListener('pointerdown', start);
  if (!aiming) arena.addEventListener('pointerdown', event => {
    if (movementZone(event)) start(event);
  });
  element.addEventListener('pointermove', drag);
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    element.addEventListener(type, event => {
      if (event.pointerId !== pointer) return;
      if (aiming && type === 'pointerup' && mode === 'playing' && fighters[0].life) {
        if (aimingStick) fire(fighters[0]);
        else if (!aimed) quickShot(fighters[0]);
      }
      clear();
    });
  }
  return clear;
}

function movementZone(event) {
  return touchScreen.matches && event.pointerType !== 'mouse' &&
    event.clientX < innerWidth * .42 && event.clientY > innerHeight * .48;
}

const clearMove = bindStick(stick, false);
const clearAim = bindStick(aimStick, true);
function clearInput() {
  keys.clear();
  aim.pointer = null;
  stickAim = null;
  clearMove();
  clearAim();
}

// A karok pointeres eseményei megmaradnak, csak a böngésző nagyítását tiltjuk.
function preventGameZoom(event) {
  if (mode === 'playing' && event.cancelable) event.preventDefault();
}
for (const type of ['gesturestart', 'gesturechange']) {
  document.addEventListener(type, preventGameZoom, { passive: false });
}
document.addEventListener('touchmove', event => {
  if (event.touches.length > 1) preventGameZoom(event);
}, { passive: false });
// A fejléc és a menük kattintásait hagyjuk átjutni.
for (const surface of [arena, document.querySelector('.touch-controls')]) {
  surface.addEventListener('touchend', preventGameZoom, { passive: false });
}

function suspendGame() {
  clearInput();
  if (mode === 'playing') togglePause();
}
window.addEventListener('orientationchange', suspendGame);
window.matchMedia('(orientation: landscape)').addEventListener?.('change', suspendGame);
window.addEventListener('blur', suspendGame);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) suspendGame();
});

window.addEventListener('keydown', event => {
  if (event.code === 'Escape' && !event.repeat) togglePause();
  if (mode !== 'playing') return;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault();
  keys.add(event.code);
  if (event.repeat) return;
  if (event.code === 'KeyF' && !aimingStick && aim.pointer === null) quickShot(fighters[0]);
  if (event.code === 'Space') jump();
  if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') dodge();
});
window.addEventListener('keyup', event => keys.delete(event.code));
function returnToMenu() {
  finishPlay(false);
  if (mode === 'finished') arenaIndex = (arenaIndex + 1) % arenaMaps.length;
  mode = 'menu';
  round = 1;
  pauseButton.textContent = 'Szünet';
  mapSelect.value = String(arenaIndex);
  scores = starts.map(() => 0);
  chooseLineup();
  resetArena();
  showPanel('Válassz karaktert!', gameTypes[matchType].description, 'Meccs indítása');
}

menuButton.addEventListener('click', returnToMenu);
action.addEventListener('click', () => {
  if (mode === 'paused') togglePause();
  else if (mode === 'finished') returnToMenu();
  else if (mode !== 'playing') beginRound(mode === 'menu');
});
pauseButton.addEventListener('click', togglePause);
for (const [id, handler] of [['dodge', dodge], ['jump', jump], ['strike', strikeWithPlayer]]) {
  const button = document.getElementById(id);
  button.addEventListener('pointerdown', event => {
    event.preventDefault();
    handler();
  });
  button.addEventListener('click', event => {
    if (event.detail === 0) handler();
  });
}
arenaMaps.forEach((map, index) => mapSelect.add(new Option(map.name, index)));
mapSelect.addEventListener('change', () => {
  arenaIndex = Number(mapSelect.value);
  resetArena();
});
gameType.addEventListener('change', () => {
  matchType = gameType.value;
  summary.textContent = gameTypes[matchType].description;
  resetArena();
});

function cacheFloor() {
  const ground = floor.getContext('2d');
  ground.save();
  ground.translate(0,120);
  arenaArt.drawBorder(ground, currentArena);
  ground.translate(0, VIEW_TOP);
  ground.scale(1, VIEW_DEPTH);
  arenaArt.drawFloor(ground, currentArena, WALL);
  ground.restore();
}

createPicker();
returnToMenu();
arenaArt.loadPictures(theme => {
  if (theme === 'garden-props') {
    for (const map of arenaMaps) {
      for (const grove of map.groves) grove.sprite = arenaArt.groveSprite(grove);
    }
  }
  if (theme === currentArena.theme || theme === 'floors') {
    cacheFloor();
    draw();
  }
});
requestAnimationFrame(frame);

const expand = document.querySelector('#expand');
function fullscreenState() {
  const active = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  expand.textContent = active ? '⤢' : '⛶';
  expand.title = active ? 'Kilépés a teljes képernyőből' : 'Teljes képernyő';
  expand.setAttribute('aria-label', expand.title);
  expand.setAttribute('aria-pressed', String(active));
}
expand.addEventListener('click', async () => {
  const root = document.documentElement;
  const exit = document.exitFullscreen || document.webkitExitFullscreen;
  const enter = root.requestFullscreen || root.webkitRequestFullscreen;
  try {
    if (document.fullscreenElement || document.webkitFullscreenElement) await exit.call(document);
    else if (enter) await enter.call(root);
    else throw new Error();
    fullscreenState();
  } catch {
    const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
    const text = standalone ? 'A játék már kitölti az alkalmazás ablakát.' :
      'A böngésző nem engedi a teljes képernyőt. iPhone-on a Megosztás → Főképernyőhöz adás menüvel nyisd meg webappként.';
    if (mode === 'playing') announce(text, 5);
    else {
      notice.textContent = text;
      notice.hidden = false;
      setTimeout(() => { if (notice.textContent === text) notice.hidden = true; }, 5500);
    }
  }
  expand.blur();
});
document.addEventListener('fullscreenchange', fullscreenState);
document.addEventListener('webkitfullscreenchange', fullscreenState);
