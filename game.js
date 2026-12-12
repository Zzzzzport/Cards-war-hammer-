const tg = window.Telegram && window.Telegram.WebApp;
if (tg) {
  tg.expand();
  tg.setHeaderColor('#090b0e');
  if (tg.initDataUnsafe && tg.initDataUnsafe.user) {
    document.getElementById('userName').innerText = tg.initDataUnsafe.user.first_name;
  }
}

function haptic(type = 'light') {
  if (tg && tg.HapticFeedback) tg.HapticFeedback.impactOccurred(type);
}

let save = JSON.parse(localStorage.getItem('cc_save_v1')) || {
  lvl: 1,
  coins: 250,
  plasma: 50,
  skulls: 0,
  wins: 0,
  faction: 'ultramarines',
  levels: {
    um1: 1, um2: 1, um3: 1,
    al1: 1, al2: 1, al3: 1,
    ork1: 1, ork2: 1, ork3: 1
  },
  slots: [
    { state: 'ready', rank: 14 },
    { state: 'empty', rank: 0 },
    { state: 'empty', rank: 0 },
    { state: 'empty', rank: 0 }
  ]
};

function saveData() {
  localStorage.setItem('cc_save_v1', JSON.stringify(save));
  updateHUD();
}

const FACTIONS = {
  ultramarines: {
    name: 'УЛЬТРАМАРИНЫ',
    style: 'player',
    cards: [
      { id: 'um1', name: 'Такт. Десантник', img: 'um_marine.jpg', icon: '🛡️', hp: 85, melee: 20, ranged: 30, psychic: 5 },
      { id: 'um2', name: 'Капитан Титус', img: 'um_captain.jpg', icon: '⚔️', hp: 120, melee: 35, ranged: 35, psychic: 10 },
      { id: 'um3', name: 'Библиарий', img: 'um_librarian.jpg', icon: '🔮', hp: 80, melee: 15, ranged: 20, psychic: 40 }
    ]
  },
  alpha: {
    name: 'АЛЬФА-ЛЕГИОН',
    style: 'alpha',
    cards: [
      { id: 'al1', name: 'Диверсант', img: 'al_infiltrator.jpg', icon: '🗡️', hp: 80, melee: 32, ranged: 25, psychic: 10 },
      { id: 'al2', name: 'Омегон-Тень', img: 'al_lord.jpg', icon: '🐍', hp: 115, melee: 40, ranged: 30, psychic: 20 },
      { id: 'al3', name: 'Снайпер-Лерней', img: 'al_sniper.jpg', icon: '🎯', hp: 75, melee: 18, ranged: 42, psychic: 10 }
    ]
  },
  orks: {
    name: 'ОРКИ',
    style: 'enemy',
    cards: [
      { id: 'ork1', name: 'Рубака', img: 'ork_boy.jpg', icon: '🪓', hp: 95, melee: 36, ranged: 12, psychic: 0 },
      { id: 'ork2', name: 'Варбосс Граз', img: 'ork_warboss.jpg', icon: '👹', hp: 140, melee: 48, ranged: 20, psychic: 5 },
      { id: 'ork3', name: 'Чудила-Бойз', img: 'ork_weirdboy.jpg', icon: '⚡', hp: 75, melee: 15, ranged: 10, psychic: 42 }
    ]
  }
};

const MODES = ['ОБЫЧНЫЙ РЕЖИМ', 'КАМПАНИЯ: УЛЕЙ', 'РЕЙТИНГОВЫЙ БОЙ'];
let currentModeIdx = 0;

function switchMode(dir) {
  haptic('light');
  currentModeIdx = (currentModeIdx + dir + MODES.length) % MODES.length;
  document.getElementById('modeTitle').innerText = MODES[currentModeIdx];
  document.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i === currentModeIdx));
}

function openTab(tabId, navEl) {
  haptic('light');
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  document.getElementById(tabId).classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  navEl.classList.add('active');
  if (tabId === 'tabCards') renderCollection();
}

function updateHUD() {
  document.getElementById('playerLvl').innerText = save.lvl;
  document.getElementById('coinsVal').innerText = save.coins;
  document.getElementById('plasmaVal').innerText = save.plasma;
  document.getElementById('statWins').innerText = save.wins;

  const ranks = ['РАЗВЕДЧИК', 'БОЕВОЙ БРАТ', 'СЕРЖАНТ', 'КАПИТАН', 'МАГИСТР'];
  document.getElementById('userRank').innerText = ranks[Math.min(ranks.length - 1, Math.floor(save.wins / 3))];

  const skullProg = save.skulls % 5;
  document.getElementById('skullBarFill').style.width = (skullProg / 5 * 100) + '%';
  document.getElementById('skullBarText').innerText = skullProg + '/5';

  renderSlots();
}

function renderSlots() {
  const grid = document.getElementById('skullSlotsGrid');
  grid.innerHTML = '';
  save.slots.forEach((slot, idx) => {
    if (slot.state === 'ready') {
      grid.innerHTML += `
        <div class="skull-slot ready" onclick="openSlot(${idx})">
          <div class="slot-status">ОТКРЫТЬ!</div>
          <div class="slot-icon">📦</div>
          <div class="slot-rank">КЕЙС УР.${slot.rank}</div>
        </div>`;
    } else {
      grid.innerHTML += `
        <div class="skull-slot">
          <div class="slot-status">ПУСТО</div>
          <div class="slot-icon" style="opacity:0.25;">📦</div>
          <div class="slot-rank">СЛОТ ${idx + 1}</div>
        </div>`;
    }
  });
}

function openSlot(idx) {
  if (save.slots[idx].state !== 'ready') return;
  haptic('heavy');
  const rewardCoins = 60 + save.slots[idx].rank * 5;
  save.coins += rewardCoins;
  save.slots[idx] = { state: 'empty', rank: 0 };
  saveData();
  alert(`Военный кейс открыт! Получено: +${rewardCoins} 🪙 монет`);
}
function selectFaction(fKey, el) {
  haptic('light');
  save.faction = fKey;
  document.querySelectorAll('.f-tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  saveData();
  renderCollection();
}

function getCardStats(card) {
  const lvl = save.levels[card.id] || 1;
  const mult = 1 + (lvl - 1) * 0.15;
  return {
    lvl,
    hp: Math.round(card.hp * mult),
    melee: Math.round(card.melee * mult),
    ranged: Math.round(card.ranged * mult),
    psychic: Math.round(card.psychic * mult),
    cost: lvl * 100
  };
}

function renderCollection() {
  const f = FACTIONS[save.faction];
  document.getElementById('deckHeaderTitle').innerText = `ВАШ ОТРЯД (${f.name})`;
  const grid = document.getElementById('collectionGrid');
  grid.innerHTML = '';

  f.cards.forEach(c => {
    const st = getCardStats(c);
    grid.innerHTML += `
      <div class="unit-card ${f.style}">
        <div class="unit-name">${c.name}</div>
        <div class="unit-art" style="background-image: url('${c.img}')">
          <span class="unit-lvl">УР.${st.lvl}</span>
          <span style="opacity:0.35;">${c.icon}</span>
        </div>
        <div class="unit-hp">❤️ ${st.hp}</div>
        <div class="unit-stats">
          <span>⚔️${st.melee}</span>
          <span>🔫${st.ranged}</span>
          <span>🔮${st.psychic}</span>
        </div>
        <button class="btn-upgrade" onclick="upgradeCard('${c.id}', ${st.cost})">⬆️ ${st.cost} 🪙</button>
      </div>`;
  });
}

function upgradeCard(cardId, cost) {
  if (save.coins < cost) { alert('Недостаточно монет 🪙!'); return; }
  haptic('medium');
  save.coins -= cost;
  save.levels[cardId] = (save.levels[cardId] || 1) + 1;
  saveData();
  renderCollection();
}

function buyPack(cost) {
  if (save.coins < cost) { alert('Недостаточно монет 🪙!'); return; }
  haptic('heavy');
  save.coins -= cost;
  const keys = Object.keys(save.levels);
  const randKey = keys[Math.floor(Math.random() * keys.length)];
  save.levels[randKey] += 1;
  saveData();
  alert('Кейс снабжения открыт! Один из ваших бойцов получил +1 уровень!');
}

let pUnits = [], eUnits = [], turnNum = 1, canAct = true;

function startBattle() {
  haptic('medium');
  turnNum = 1; canAct = true;
  const f = FACTIONS[save.faction];
  pUnits = f.cards.map(c => ({ ...c, ...getCardStats(c), style: f.style }));

  const enemyKeys = Object.keys(FACTIONS).filter(k => k !== save.faction);
  const eKey = enemyKeys[Math.floor(Math.random() * enemyKeys.length)];
  const ef = FACTIONS[eKey];
  eUnits = ef.cards.map((c, i) => ({ ...c, ...getCardStats(c), isWarlord: i === 1 }));

  document.getElementById('enemyTitle').innerText = 'ВРАГ: ' + ef.name;
  document.getElementById('battleLog').innerText = 'Твой ход! Выбери тип атаки.';
  document.getElementById('battleOverlay').classList.add('active');
  renderBattle();
}

function closeBattle() { document.getElementById('battleOverlay').classList.remove('active'); }

function renderBattle() {
  const eb = document.getElementById('enemyBoard');
  const pb = document.getElementById('playerBoard');
  eb.innerHTML = ''; pb.innerHTML = '';
  let sM = 0, sR = 0, sP = 0;

  eUnits.forEach((u, i) => {
    eb.innerHTML += `
      <div class="unit-card enemy ${u.hp <= 0 ? 'dead' : ''}" id="eUnit${i}">
        <div class="unit-name">${u.isWarlord ? '👑 ' : ''}${u.name}</div>
        <div class="unit-art" style="background-image: url('${u.img}')"><span style="opacity:0.35;">${u.icon}</span></div>
        <div class="unit-hp">❤️ ${u.hp}</div>
        <div class="unit-stats"><span>⚔️${u.melee}</span><span>🔫${u.ranged}</span><span>🔮${u.psychic}</span></div>
      </div>`;
  });

  pUnits.forEach((u, i) => {
    if (u.hp > 0) { sM += u.melee; sR += u.ranged; sP += u.psychic; }
    pb.innerHTML += `
      <div class="unit-card ${u.style} ${u.hp <= 0 ? 'dead' : ''}" id="pUnit${i}">
        <div class="unit-name">${u.name}</div>
        <div class="unit-art" style="background-image: url('${u.img}')"><span style="opacity:0.35;">${u.icon}</span></div>
        <div class="unit-hp">❤️ ${u.hp}</div>
        <div class="unit-stats"><span>⚔️${u.melee}</span><span>🔫${u.ranged}</span><span>🔮${u.psychic}</span></div>
      </div>`;
  });

  const mult = (save.faction === 'alpha' && turnNum === 1) ? 1.5 : 1;
  document.getElementById('totMelee').innerText = Math.round(sM * mult);
  document.getElementById('totRanged').innerText = Math.round(sR * mult);
  document.getElementById('totPsychic').innerText = Math.round(sP * mult);
  document.getElementById('cmdRow').classList.toggle('disabled', !canAct);
}

function showDmg(id, dmg) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add('shake');
  setTimeout(() => el.classList.remove('shake'), 300);
  const pop = document.createElement('div');
  pop.className = 'dmg-popup';
  pop.innerText = '-' + dmg;
  el.appendChild(pop);
  setTimeout(() => pop.remove(), 800);
}

function doTurn(type) {
  if (!canAct) return;
  canAct = false; haptic('heavy'); renderBattle();
  const mult = (save.faction === 'alpha' && turnNum === 1) ? 1.5 : 1;
  let skullsEarned = 0;

  pUnits.forEach((u, i) => {
    if (u.hp <= 0) return;
    const dmg = Math.round(u[type] * mult);
    let tIdx = eUnits[i] && eUnits[i].hp > 0 ? i : eUnits.findIndex(x => x.hp > 0);
    if (tIdx !== -1 && dmg > 0) {
      const wasAlive = eUnits[tIdx].hp > 0;
      eUnits[tIdx].hp = Math.max(0, eUnits[tIdx].hp - dmg);
      showDmg('eUnit' + tIdx, dmg);
      if (wasAlive && eUnits[tIdx].hp === 0) skullsEarned += eUnits[tIdx].isWarlord ? 2 : 1;
    }
  });

  if (skullsEarned > 0) { save.skulls += skullsEarned; saveData(); }
  renderBattle();

  if (eUnits.every(u => u.hp <= 0)) { setTimeout(() => endBattle(true), 700); return; }
  document.getElementById('battleLog').innerText = 'Ответный удар противника...';

  setTimeout(() => {
    const best = ['melee', 'ranged', 'psychic'].reduce((a, b) =>
      eUnits.reduce((s, u) => u.hp > 0 ? s + u[a] : s, 0) > eUnits.reduce((s, u) => u.hp > 0 ? s + u[b] : s, 0) ? a : b
    );
    eUnits.forEach((u, i) => {
      if (u.hp <= 0) return;
      let tIdx = pUnits[i] && pUnits[i].hp > 0 ? i : pUnits.findIndex(x => x.hp > 0);
      if (tIdx !== -1 && u[best] > 0) {
        pUnits[tIdx].hp = Math.max(0, pUnits[tIdx].hp - u[best]);
        showDmg('pUnit' + tIdx, u[best]);
      }
    });
    haptic('medium'); turnNum++; renderBattle();
    if (pUnits.every(u => u.hp <= 0)) { setTimeout(() => endBattle(false), 700); return; }
    canAct = true; renderBattle();
    document.getElementById('battleLog').innerText = 'Твой ход!';
  }, 1000);
}

function endBattle(win) {
  closeBattle();
  if (win) {
    save.wins += 1; save.coins += 40;
    if (save.wins % 3 === 0) save.lvl += 1;
    const emptySlot = save.slots.findIndex(s => s.state === 'empty');
    if (emptySlot !== -1) save.slots[emptySlot] = { state: 'ready', rank: 10 + save.lvl };
    saveData();
    alert('ПОБЕДА! +40 🪙 монет, черепа в батл-пасс и кейс в слот!');
  } else {
    saveData();
    alert('Отряд отступил, но уничтоженные враги пошли в батл-пасс!');
  }
}

const canvas = document.getElementById('fogCanvas');
const ctx = canvas.getContext('2d');
let w, h;
function resize() { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; }
window.addEventListener('resize', resize); resize();

const clouds = Array.from({ length: 22 }, () => ({
  x: Math.random() * w, y: Math.random() * h, r: Math.random() * 140 + 80,
  vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.25, alpha: Math.random() * 0.14 + 0.04
}));

function drawFog() {
  ctx.clearRect(0, 0, w, h);
  for (let p of clouds) {
    p.x += p.vx; p.y += p.vy;
    if (p.x < -p.r) p.x = w + p.r; if (p.x > w + p.r) p.x = -p.r;
    if (p.y < -p.r) p.y = h + p.r; if (p.y > h + p.r) p.y = -p.r;
    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
    g.addColorStop(0, `rgba(170, 185, 205, ${p.alpha})`);
    g.addColorStop(1, 'rgba(170, 185, 205, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  requestAnimationFrame(drawFog);
}
drawFog();
updateHUD();
