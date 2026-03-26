const niveis = [
  {
    label: 'Início', mode: 'static', static: true,
    threshold: 0, vel: 0, velMax: 0,
    transition: '0.30s', corHud: '#4ade80',
    padding: '20px 52px', fontSize: '1.25rem',
  },
  {
    label: 'Fuga', mode: 'fuga',
    threshold: 65, vel: 65, velMax: 130,
    transition: '0.30s', corHud: '#4ade80',
    padding: '20px 52px', fontSize: '1.25rem',
  },
  {
    label: 'Escuridão', mode: 'escuro',
    threshold: 80, vel: 68, velMax: 130,
    transition: '0.35s', corHud: '#60a5fa',
    padding: '18px 44px', fontSize: '1.1rem',
  },
  {
    label: 'Clones', mode: 'clones',
    threshold: 90, vel: 110, velMax: 200,
    transition: '0.20s', corHud: '#fb923c',
    padding: '15px 38px', fontSize: '1.05rem',
  },
  {
    label: 'Teleporte', mode: 'teleporte',
    threshold: 90, vel: 78, velMax: 155,
    transition: '0.15s', corHud: '#a78bfa',
    padding: '15px 38px', fontSize: '1.05rem',
    teleporteMs: 480,
  },
  {
    label: 'Chefe', mode: 'boss',
    threshold: 0, vel: 0, velMax: 0,
    transition: '0.09s', corHud: '#dc2626',
    padding: '14px 22px', fontSize: '2rem',
    hp: 10,
  },
];

const btn        = document.getElementById('btn-continuar');
const telaVit    = document.getElementById('tela-vitoria');
const btnRestart = document.getElementById('btn-restart');
const hudNivel   = document.getElementById('hud-nivel');
const hudTent    = document.getElementById('hud-tentativas');
const hudTimer   = document.getElementById('hud-timer');
const resTempo   = document.getElementById('res-tempo');
const resTent    = document.getElementById('res-tentativas');
const mkOverlay  = document.getElementById('mk-overlay');
const mkNumero   = document.getElementById('mk-numero');
const mkFight    = document.getElementById('mk-fight');
const mkModo     = document.getElementById('mk-modo');

const jogo = {
  fase: 'idle',
  nivel: 0,
  tentativas: 0,
  tentativasNivel: 0,
  tempoInicio: null,
  tempoAcumulado: 0,
  timerInterval: null,
  btnX: 0,
  btnY: 0,
  preso: 0,
  bossHp: 10,
  bossEmojiInterval: null,
  teleporteTimer: null,
  clonesInterval: null,
};

function nivelAtual() { return niveis[jogo.nivel]; }

function obstaculos() {
  const lista = [];
  ['.site-header', '.game-hud', '.feature-card'].forEach(sel => {
    document.querySelectorAll(sel).forEach(el => {
      if (el.classList.contains('animando')) return;
      const r = el.getBoundingClientRect();
      if (r.bottom > 0 && r.top < window.innerHeight)
        lista.push({ left: r.left - 6, top: r.top - 6, right: r.right + 6, bottom: r.bottom + 6 });
    });
  });
  return lista;
}

function bateObstaculo(x, y, obs) {
  const bw = btn.offsetWidth, bh = btn.offsetHeight;
  return obs.some(o => x < o.right && x + bw > o.left && y < o.bottom && y + bh > o.top);
}

function moverBtn() {
  btn.style.left = jogo.btnX + 'px';
  btn.style.top  = jogo.btnY + 'px';
}

function centralizarBtn() {
  const bw    = btn.offsetWidth  || 160;
  const bh    = btn.offsetHeight || 56;
  const cards = document.querySelector('.features');
  jogo.btnX   = (window.innerWidth - bw) / 2;
  jogo.btnY   = cards ? cards.getBoundingClientRect().bottom + 28 : (window.innerHeight - bh) / 2;
  moverBtn();
}

function teleportar() {
  const bw = btn.offsetWidth, bh = btn.offsetHeight;
  const obs = obstaculos();
  let x, y, i = 0;
  do {
    x = 8 + Math.random() * (window.innerWidth  - bw - 16);
    y = 8 + Math.random() * (window.innerHeight - bh - 16);
    i++;
  } while (bateObstaculo(x, y, obs) && i < 60);
  jogo.btnX = x;
  jogo.btnY = y;
  moverBtn();
}

function textoBaseBtn() {
  return nivelAtual().mode === 'boss' ? '👹' : 'Continuar →';
}

const bossEmojis = ['😈','💀','🔥','👿','😤','🤬','😡','🫣','😏','😎','👊','💥','🫦','🦷'];

function agendarBossEmoji() {
  jogo.bossEmojiInterval = setTimeout(() => {
    if (jogo.fase !== 'jogando' || nivelAtual().mode !== 'boss') return;
    if (btn.textContent !== '😵') {
      btn.textContent = bossEmojis[Math.floor(Math.random() * bossEmojis.length)];
      setTimeout(() => {
        if (jogo.fase === 'jogando' && nivelAtual().mode === 'boss' && btn.textContent !== '😵')
          btn.textContent = '👹';
      }, 500);
    }
    agendarBossEmoji();
  }, 700 + Math.floor(Math.random() * 1100));
}

function pararBossEmojis() {
  clearTimeout(jogo.bossEmojiInterval);
  jogo.bossEmojiInterval = null;
}

function atualizarBossHp() {
  const fill  = document.getElementById('boss-hpbar-fill');
  const count = document.getElementById('boss-hp-count');
  if (fill)  fill.style.width = (jogo.bossHp / 10 * 100) + '%';
  if (count) count.textContent = '❤️ ' + jogo.bossHp + ' / 10';
}

function aplicarNivel() {
  const n       = nivelAtual();
  const bossBar = document.getElementById('boss-hpbar');

  if (btn.classList.contains('estatico')) {
    hudNivel.textContent = jogo.nivel + '/5';
    hudNivel.style.color = n.corHud;
    return;
  }

  btn.style.width = btn.style.height = btn.style.overflow = '';
  btn.style.borderRadius = '8px';
  btn.classList.remove('boss');

  if (n.mode === 'boss') {
    btn.style.padding  = n.padding;
    btn.style.fontSize = n.fontSize;
    btn.classList.add('boss');
    btn.textContent = '👹';
    jogo.bossHp = n.hp;
    atualizarBossHp();
  } else {
    btn.style.padding  = n.padding  || '18px 44px';
    btn.style.fontSize = n.fontSize || '1rem';
    if (bossBar) bossBar.classList.remove('visivel');
  }

  btn.style.transition = `left ${n.transition} ease-out, top ${n.transition} ease-out, background 0.18s, transform 0.15s, box-shadow 0.18s, padding 0.35s, font-size 0.35s`;
  hudNivel.textContent = jogo.nivel + '/5';
  hudNivel.style.color = n.corHud;
}

let mkTimer = null;
const romanos   = ['', 'I', 'II', 'III', 'IV', 'V'];
const modoNomes = { escuro: '🌑 ESCURIDÃO', clones: '👥 CLONES', teleporte: '⚡ TELEPORTE' };

function anuncioRound(round, cb) {
  mkNumero.textContent = romanos[round] || String(round);
  if (mkFight) mkFight.textContent = round === 5 ? 'FINAL BOSS!' : 'FIGHT!';
  if (mkModo)  mkModo.textContent  = modoNomes[nivelAtual().mode] || '';
  mkOverlay.classList.remove('saindo');
  mkOverlay.classList.add('entrando');
  mkOverlay.style.pointerEvents = 'all';

  clearTimeout(mkTimer);
  mkTimer = setTimeout(() => {
    mkOverlay.classList.remove('entrando');
    mkOverlay.classList.add('saindo');
    mkOverlay.addEventListener('animationend', () => {
      mkOverlay.classList.remove('saindo');
      mkOverlay.style.pointerEvents = 'none';
      if (cb) cb();
    }, { once: true });
  }, 3500);
}

function atualizarTextoBtn(dist) {
  if (nivelAtual().mode === 'boss') return;
  if (dist < 45) {
    btn.classList.remove('assustado'); btn.classList.add('muito-assustado');
    btn.textContent = 'Socorro! 😱';
  } else if (dist < 90) {
    btn.classList.remove('muito-assustado'); btn.classList.add('assustado');
    btn.textContent = 'Não me pega! 😨';
  } else {
    btn.classList.remove('assustado', 'muito-assustado');
    btn.textContent = 'Continuar →';
  }
}

// ── Modos de jogo ─────────────────────────────────────────────

function iniciarModo() {
  const { mode } = nivelAtual();
  if (mode === 'escuro')    iniciarEscuridao();
  if (mode === 'clones')    iniciarClones();
  if (mode === 'teleporte') iniciarTeleporte();
  if (mode === 'boss')      iniciarBoss();
}

function encerrarModo() {
  encerrarEscuridao();
  encerrarClones();
  encerrarTeleporte();
  encerrarBoss();
}

// Round II — Escuridão
function iniciarEscuridao() { document.body.classList.add('modo-escuro'); }
function encerrarEscuridao() {
  document.body.classList.remove('modo-escuro');
  const ov = document.getElementById('escuro-overlay');
  if (ov) ov.style.background = 'radial-gradient(circle 120px at -200px -200px, transparent 100px, rgba(0,0,0,0.99) 135px)';
}

// Round III — Clones
function iniciarClones() {
  const container = document.getElementById('clones-container');
  if (!container) return;
  const bw = btn.offsetWidth || 160, bh = btn.offsetHeight || 48;
  for (let i = 0; i < 22; i++) {
    const c = document.createElement('button');
    c.className = 'clone-btn';
    c.textContent = 'Continuar →';
    c.style.padding    = btn.style.padding;
    c.style.fontSize   = btn.style.fontSize;
    c.style.transition = btn.style.transition;
    c.style.left = (8 + Math.random() * (window.innerWidth  - bw - 16)) + 'px';
    c.style.top  = (8 + Math.random() * (window.innerHeight - bh - 16)) + 'px';
    c.addEventListener('click', (e) => {
      e.stopPropagation();
      if (jogo.fase !== 'jogando') return;
      jogo.tentativas++; jogo.tentativasNivel++;
      hudTent.textContent = jogo.tentativas;
      c.classList.add('clone-errado');
      setTimeout(() => c.classList.remove('clone-errado'), 400);
    });
    container.appendChild(c);
  }
  jogo.clonesInterval = setInterval(() => {
    container.querySelectorAll('.clone-btn').forEach(c => {
      const bwc = c.offsetWidth || bw, bhc = c.offsetHeight || bh;
      const nx = Math.max(8, Math.min(window.innerWidth  - bwc - 8, parseFloat(c.style.left) + (Math.random() - 0.5) * 60));
      const ny = Math.max(8, Math.min(window.innerHeight - bhc - 8, parseFloat(c.style.top)  + (Math.random() - 0.5) * 40));
      c.style.left = nx + 'px'; c.style.top = ny + 'px';
    });
    const bwb = btn.offsetWidth || bw, bhb = btn.offsetHeight || bh;
    jogo.btnX = Math.max(8, Math.min(window.innerWidth  - bwb - 8, jogo.btnX + (Math.random() - 0.5) * 60));
    jogo.btnY = Math.max(8, Math.min(window.innerHeight - bhb - 8, jogo.btnY + (Math.random() - 0.5) * 40));
    moverBtn();
  }, 2500);
}

function encerrarClones() {
  const container = document.getElementById('clones-container');
  if (container) container.innerHTML = '';
  clearInterval(jogo.clonesInterval);
  jogo.clonesInterval = null;
}

// Round IV — Teleporte
let teleporteDirX    = 1.5;
let teleporteDirY    = 1.0;
let teleporteDriftId = null;

function driftTeleporte() {
  if (jogo.fase !== 'jogando' || nivelAtual().mode !== 'teleporte') return;
  const bw = btn.offsetWidth || 150, bh = btn.offsetHeight || 48;
  const maxX = window.innerWidth  - bw - 8;
  const maxY = window.innerHeight - bh - 8;
  jogo.btnX += teleporteDirX;
  jogo.btnY += teleporteDirY;
  if (jogo.btnX >= maxX) { jogo.btnX = maxX; teleporteDirX = -Math.abs(teleporteDirX); }
  if (jogo.btnX <= 8)    { jogo.btnX = 8;    teleporteDirX =  Math.abs(teleporteDirX); }
  if (jogo.btnY >= maxY) { jogo.btnY = maxY;  teleporteDirY = -Math.abs(teleporteDirY); }
  if (jogo.btnY <= 8)    { jogo.btnY = 8;     teleporteDirY =  Math.abs(teleporteDirY); }
  moverBtn();
  teleporteDriftId = requestAnimationFrame(driftTeleporte);
}

function iniciarTeleporte() {
  teleporteDirX = (Math.random() < 0.5 ? 1.5 : -1.5);
  teleporteDirY = (Math.random() < 0.5 ? 1.0 : -1.0);
  btn.style.transition = 'background 0.18s, transform 0.15s, box-shadow 0.18s, padding 0.35s, font-size 0.35s';
  teleporteDriftId = requestAnimationFrame(driftTeleporte);
  function loop() {
    if (jogo.fase !== 'jogando' || nivelAtual().mode !== 'teleporte') return;
    btn.classList.add('vai-teleportar');
    setTimeout(() => {
      if (jogo.fase !== 'jogando' || nivelAtual().mode !== 'teleporte') return;
      btn.classList.remove('vai-teleportar');
      teleportar();
    }, 200);
    jogo.teleporteTimer = setTimeout(loop, nivelAtual().teleporteMs);
  }
  jogo.teleporteTimer = setTimeout(loop, nivelAtual().teleporteMs);
}

function encerrarTeleporte() {
  clearTimeout(jogo.teleporteTimer);
  jogo.teleporteTimer = null;
  if (teleporteDriftId) cancelAnimationFrame(teleporteDriftId);
  teleporteDriftId = null;
  btn.classList.remove('vai-teleportar');
}

// Round V — Boss
let bossPatrolDir  = 1;
let bossPatrolRafId = null;
let bossSpawnTimer  = null;

function iniciarBoss() {
  jogo.btnX = 8;
  jogo.btnY = 70;
  moverBtn();
  bossPatrolDir = 1;
  moverBossPatrulha();
  bossSpawnTimer = setTimeout(spawnBtnFugaz, 1000);
}

function moverBossPatrulha() {
  if (jogo.fase !== 'jogando' || nivelAtual().mode !== 'boss') return;
  const bw = btn.offsetWidth || 100;
  const maxX = window.innerWidth - bw - 8;
  jogo.btnX += bossPatrolDir * 3;
  if (jogo.btnX >= maxX) { jogo.btnX = maxX; bossPatrolDir = -1; }
  if (jogo.btnX <= 8)    { jogo.btnX = 8;    bossPatrolDir = 1;  }
  moverBtn();
  bossPatrolRafId = requestAnimationFrame(moverBossPatrulha);
}

function encerrarBoss() {
  if (bossPatrolRafId) cancelAnimationFrame(bossPatrolRafId);
  bossPatrolRafId = null;
  clearTimeout(bossSpawnTimer);
  bossSpawnTimer = null;
  document.querySelectorAll('.btn-fugaz').forEach(b => b.remove());
}

function spawnBtnFugaz() {
  if (jogo.fase !== 'jogando' || nivelAtual().mode !== 'boss') return;
  const size = 56;
  const b = document.createElement('button');
  b.className = 'btn-fugaz';
  b.textContent = '💥';
  b.style.left = (20 + Math.random() * (window.innerWidth  - size - 40)) + 'px';
  b.style.top  = (130 + Math.random() * (window.innerHeight - size - 180)) + 'px';
  document.body.appendChild(b);
  requestAnimationFrame(() => requestAnimationFrame(() => b.classList.add('visivel')));

  let acertado = false;
  b.addEventListener('click', (e) => {
    e.stopPropagation();
    if (acertado || jogo.fase !== 'jogando') return;
    acertado = true;
    b.classList.add('acertado');
    jogo.bossHp--;
    atualizarBossHp();
    setTimeout(() => b.remove(), 300);
    if (jogo.bossHp <= 0) {
      encerrarBoss(); pararBossEmojis();
      setTimeout(encerrar, 500);
    }
  });

  const vida = 700 + Math.random() * 600;
  setTimeout(() => {
    if (!acertado) {
      b.classList.remove('visivel');
      setTimeout(() => b.remove(), 250);
    }
  }, vida);

  bossSpawnTimer = setTimeout(spawnBtnFugaz, 350 + Math.random() * 450);
}

// ──────────────────────────────────────────────────────────────

function iniciarJogo() {
  if (btn.classList.contains('estatico')) {
    const rect = btn.getBoundingClientRect();
    btn.classList.remove('estatico');
    jogo.btnX = rect.left;
    jogo.btnY = rect.top;
    moverBtn();
  }
  jogo.fase = 'jogando';
  document.body.classList.add('game-active');
  aplicarNivel();
  jogo.tempoInicio = Date.now() - jogo.tempoAcumulado;
  jogo.timerInterval = setInterval(() => {
    const s = Math.floor((Date.now() - jogo.tempoInicio) / 1000);
    hudTimer.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }, 500);
}

document.addEventListener('mousemove', (e) => {
  if (jogo.fase === 'vitoria') return;
  if (nivelAtual().static) return;

  if (document.body.classList.contains('modo-escuro')) {
    const ov = document.getElementById('escuro-overlay');
    if (ov) ov.style.background = `radial-gradient(circle 120px at ${e.clientX}px ${e.clientY}px, transparent 100px, rgba(0,0,0,0.99) 135px)`;
  }

  const n = nivelAtual();
  if (n.mode === 'boss' || n.mode === 'clones' || n.mode === 'teleporte') return;

  const bw = btn.offsetWidth, bh = btn.offsetHeight;
  const cx = jogo.btnX + bw / 2;
  const cy = jogo.btnY + bh / 2;
  const dx = e.clientX - cx;
  const dy = e.clientY - cy;
  const dist = Math.sqrt(dx * dx + dy * dy);

  let vel = Math.min(n.vel + Math.floor(jogo.tentativasNivel / 5) * 15, n.velMax);

  if (dist >= n.threshold) {
    btn.classList.remove('assustado', 'muito-assustado');
    btn.textContent = 'Continuar →';
    return;
  }

  if (jogo.fase === 'idle') iniciarJogo();

  atualizarTextoBtn(dist);

  let fx, fy;
  if (dist < 1) {
    const a = Math.random() * 2 * Math.PI;
    fx = Math.cos(a); fy = Math.sin(a);
  } else {
    fx = -dx / dist; fy = -dy / dist;
  }

  const obs  = obstaculos();
  const maxX = window.innerWidth  - bw - 4;
  const maxY = window.innerHeight - bh - 4;

  let nx = Math.max(4, Math.min(maxX, jogo.btnX + fx * vel));
  let ny = Math.max(4, Math.min(maxY, jogo.btnY + fy * vel));

  if (!bateObstaculo(nx, ny, obs))             { jogo.btnX = nx; jogo.btnY = ny; }
  else if (!bateObstaculo(nx, jogo.btnY, obs)) { jogo.btnX = nx; }
  else if (!bateObstaculo(jogo.btnX, ny, obs)) { jogo.btnY = ny; }
  else {
    jogo.preso++;
    if (jogo.preso >= 2) { teleportar(); jogo.preso = 0; return; }
  }

  moverBtn();
});

btn.addEventListener('click', (e) => {
  e.stopPropagation();
  const n = nivelAtual();

  if (n.static && jogo.fase === 'idle') {
    iniciarJogo();
    btn.classList.add('acertou');
    btn.textContent = '✓';
    setTimeout(() => {
      btn.classList.remove('acertou');
      jogo.nivel++;
      jogo.tentativasNivel = 0;
      aplicarNivel();
      btn.textContent = textoBaseBtn();
      btn.style.opacity = '0';
      btn.style.pointerEvents = 'none';
      anuncioRound(jogo.nivel, () => {
        btn.style.transition = 'none';
        teleportar();
        iniciarModo();
        requestAnimationFrame(() => {
          btn.style.transition = '';
          btn.style.opacity = '';
          btn.style.pointerEvents = '';
        });
      });
    }, 400);
    return;
  }

  if (jogo.fase !== 'jogando') return;

  // boss: cliques no btn principal não fazem nada
  if (n.mode === 'boss') return;

  btn.classList.remove('assustado', 'muito-assustado');
  btn.classList.add('acertou');
  btn.textContent = '✓';

  setTimeout(() => {
    encerrarModo();
    btn.classList.remove('acertou');
    jogo.nivel++;
    jogo.tentativasNivel = 0;
    aplicarNivel();
    btn.textContent = textoBaseBtn();
    btn.style.opacity = '0';
    btn.style.pointerEvents = 'none';

    anuncioRound(jogo.nivel, () => {
      btn.style.transition = 'none';
      teleportar();
      iniciarModo();
      requestAnimationFrame(() => {
        btn.style.transition = '';
        btn.style.opacity = '';
        btn.style.pointerEvents = '';
      });
      if (nivelAtual().mode === 'boss') {
        const bossBar = document.getElementById('boss-hpbar');
        if (bossBar) bossBar.classList.add('visivel');
        document.body.classList.add('boss-ativo');
        agendarBossEmoji();
      }
    });
  }, 400);
});

document.addEventListener('click', (e) => {
  if (jogo.fase !== 'jogando' || e.target === btn) return;
  if (e.target.classList.contains('clone-btn')) return;
  if (e.target.classList.contains('btn-fugaz'))  return;
  jogo.tentativas++;
  jogo.tentativasNivel++;
  hudTent.textContent = jogo.tentativas;
});

function encerrar() {
  jogo.fase = 'vitoria';
  clearInterval(jogo.timerInterval);
  encerrarModo();
  pararBossEmojis();

  const bossBar = document.getElementById('boss-hpbar');
  if (bossBar) bossBar.classList.remove('visivel');
  document.body.classList.remove('boss-ativo');
  btn.classList.remove('boss');

  const s = Math.floor((Date.now() - jogo.tempoInicio) / 1000);
  resTempo.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  resTent.textContent  = jogo.tentativas;
  telaVit.classList.add('ativa');
  confetti();
}

btnRestart.addEventListener('click', () => {
  encerrarModo();
  pararBossEmojis();
  jogo.fase            = 'idle';
  jogo.nivel           = 0;
  jogo.tentativas      = 0;
  jogo.tentativasNivel = 0;
  jogo.tempoInicio     = null;
  jogo.tempoAcumulado  = 0;
  jogo.preso           = 0;
  jogo.bossHp          = 10;
  clearInterval(jogo.timerInterval);
  document.body.classList.remove('boss-ativo');

  const bossBar = document.getElementById('boss-hpbar');
  if (bossBar) bossBar.classList.remove('visivel');

  telaVit.classList.remove('ativa');
  document.body.classList.remove('game-active');
  document.querySelectorAll('.confetti-piece').forEach(el => el.remove());

  hudTimer.textContent = '00:00';
  hudNivel.textContent = '0/5';
  hudNivel.style.color = '';
  hudTent.textContent  = '0';

  btn.textContent = 'Entrar na conta';
  btn.classList.remove('assustado', 'muito-assustado', 'acertou', 'boss', 'vai-teleportar');
  btn.classList.add('estatico');
  btn.style.removeProperty('transition');
  btn.style.removeProperty('width');
  btn.style.removeProperty('height');
  btn.style.removeProperty('padding');
  btn.style.removeProperty('font-size');
  setTimeout(aplicarNivel, 50);
});

function confetti() {
  const cores = ['#2563eb','#dc2626','#16a34a','#d97706','#7c3aed','#db2777','#0891b2'];
  for (let i = 0; i < 90; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    const size = 6 + Math.random() * 9;
    el.style.cssText = `
      left:${Math.random() * 100}vw; top:-20px;
      width:${size}px; height:${size}px;
      background:${cores[Math.floor(Math.random() * cores.length)]};
      border-radius:${Math.random() > 0.4 ? '50%' : '2px'};
      animation-duration:${1.8 + Math.random() * 2.2}s;
      animation-delay:${Math.random() * 1.8}s;
    `;
    document.body.appendChild(el);
    el.addEventListener('animationend', () => el.remove());
  }
}

function salvarEstado() {
  sessionStorage.setItem('jogoEstado', JSON.stringify({
    nivel:           jogo.nivel,
    tentativas:      jogo.tentativas,
    tentativasNivel: jogo.tentativasNivel,
    tempoMs:         jogo.tempoInicio ? Date.now() - jogo.tempoInicio : jogo.tempoAcumulado,
    fase:            jogo.fase,
    btnX:            jogo.btnX,
    btnY:            jogo.btnY,
    bossHp:          jogo.bossHp,
  }));
}

function restaurarEstado() {
  const raw = sessionStorage.getItem('jogoEstado');
  if (!raw) return;
  const estado = JSON.parse(raw);
  sessionStorage.removeItem('jogoEstado');

  jogo.nivel           = estado.nivel;
  jogo.tentativas      = estado.tentativas;
  jogo.tentativasNivel = estado.tentativasNivel;
  jogo.tempoAcumulado  = estado.tempoMs;
  jogo.btnX            = estado.btnX;
  jogo.btnY            = estado.btnY;
  jogo.bossHp          = estado.bossHp != null ? estado.bossHp : 10;

  hudTent.textContent = jogo.tentativas;
  aplicarNivel();
  moverBtn();

  if (estado.fase === 'jogando') {
    btn.classList.remove('estatico');
    iniciarJogo();
    iniciarModo();
  }

  if (nivelAtual().mode === 'boss') {
    const bossBar = document.getElementById('boss-hpbar');
    if (bossBar) bossBar.classList.add('visivel');
    document.body.classList.add('boss-ativo');
    atualizarBossHp();
    agendarBossEmoji();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const temEstado = !!sessionStorage.getItem('jogoEstado');
  restaurarEstado();
  if (!temEstado) centralizarBtn();
  aplicarNivel();

  const empresasPool = [
    'Vortexia','Kloude','Stratiq','Plenova','Zyntec',
    'Brevox','Luminar','Corpify','Qubitron','Fynelo',
    'Draxton','Omniva','Trellis','Septor','Waveon',
    'Polaris','Gravio','Nexivo','Syntelo','Crestum',
    'Auriva','Fluxide','Optrova','Kadenz','Braviq',
  ];
  const logosStrip = document.getElementById('logos-strip');
  if (logosStrip) {
    const sorteadas = [...empresasPool].sort(() => Math.random() - 0.5).slice(0, 5);
    logosStrip.innerHTML = sorteadas.map(n => `<span>${n}</span>`).join('');
  }

  const statEl = document.getElementById('stat-usuarios');
  if (statEl) statEl.textContent = Math.floor(8000 + Math.random() * 22001).toLocaleString('pt-BR');

  document.querySelectorAll('.nav-links a').forEach(link => {
    if (link.getAttribute('href') === 'index.html') link.classList.add('ativo');
  });
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href');
    if (!href || href === 'index.html' || href === '#') return;
    link.addEventListener('click', (e) => {
      e.preventDefault();
      salvarEstado();
      window.location.href = href;
    });
  });

  const cards = document.querySelectorAll('.feature-card');
  if (cards[0]) cards[0].addEventListener('click', () => { salvarEstado(); window.location.href = 'servicos.html'; });
  if (cards[1]) cards[1].addEventListener('click', () => { salvarEstado(); window.location.href = 'suporte.html'; });
  if (cards[2]) cards[2].addEventListener('click', () => { salvarEstado(); window.location.href = 'conta.html'; });
});
