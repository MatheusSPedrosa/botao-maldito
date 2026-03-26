const niveis = [
  {
    label: 'Início',
    static: true,
    threshold: 0, vel: 0, velMax: 0,
    transition: '0.30s', corHud: '#4ade80',
    padding: '20px 52px', fontSize: '1.25rem',
  },
  {
    label: 'Fácil',
    threshold: 65, vel: 65, velMax: 130,
    transition: '0.30s', corHud: '#4ade80',
    padding: '20px 52px', fontSize: '1.25rem',
  },
  {
    label: 'Médio',
    threshold: 90, vel: 120, velMax: 260,
    transition: '0.20s', corHud: '#fbbf24',
    padding: '15px 38px', fontSize: '1.05rem',
  },
  {
    label: 'Bolinha',
    threshold: 85, vel: 250, velMax: 350,
    transition: '0.09s', corHud: '#c084fc',
    shape: 'circle', shapeSize: 54,
  },
  {
    label: 'Chefe',
    threshold: 110,
    velPorHp: [{ vel: 320, velMax: 520 }, { vel: 200, velMax: 340 }, { vel: 120, velMax: 220 }],
    vel: 120, velMax: 220,
    transition: '0.09s', corHud: '#dc2626',
    shape: 'boss',
    padding: '14px 22px', fontSize: '2rem',
    hp: 3,
  },
];

const upgradePool = [
  { tipo: 'lento',    icon: '🐌', nome: 'Câmera Lenta',   desc: 'Reduz a velocidade do botão em 80% por 4 segundos.',          dur: 4000 },
  { tipo: 'congelar', icon: '❄️', nome: 'Congelar',        desc: 'Paralisa o botão completamente por 3 segundos.',             dur: 3000 },
  { tipo: 'gigante',  icon: '🔍', nome: 'Botão Gigante',   desc: 'Aumenta o botão de tamanho por 6 segundos.',                 dur: 6000 },
  { tipo: 'ima',      icon: '🧲', nome: 'Campo Magnético', desc: 'Botão só começa a fugir quando você estiver bem perto. 5s.', dur: 5000 },
  { tipo: 'ancora',   icon: '📌', nome: 'Âncora',          desc: 'Confina o botão em uma área pequena por 5 segundos.',        dur: 5000 },
  { tipo: 'tonto',    icon: '🌀', nome: 'Desorientado',    desc: 'Botão foge em direção aleatória por 3 segundos.',            dur: 3000 },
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
  upgrade: null,
  upgradeExpira: 0,
  upgradesUsados: [],
  bossHp: 3,
  bossEmojiInterval: null,
  upgradeAncorX: 0,
  upgradeAncorY: 0,
};

function nivelAtual() {
  return niveis[jogo.nivel];
}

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
  const { shape } = nivelAtual();
  if (shape === 'boss')   return '👹';
  if (shape === 'circle') return '●';
  return 'Continuar →';
}

const bossEmojis = ['😈','💀','🔥','👿','😤','🤬','😡','🫣','😏','😎','👊','💥','🫦','🦷'];

function agendarBossEmoji() {
  jogo.bossEmojiInterval = setTimeout(() => {
    if (jogo.fase !== 'jogando' || nivelAtual().shape !== 'boss') return;
    if (btn.textContent !== '😵') {
      btn.textContent = bossEmojis[Math.floor(Math.random() * bossEmojis.length)];
      setTimeout(() => {
        if (jogo.fase === 'jogando' && nivelAtual().shape === 'boss' && btn.textContent !== '😵')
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
  const fill     = document.getElementById('boss-hpbar-fill');
  const coracoes = document.querySelectorAll('.boss-coracao');
  if (fill) fill.style.width = (jogo.bossHp / 3 * 100) + '%';
  coracoes.forEach((c, i) => {
    c.textContent = i < jogo.bossHp ? '❤️' : '🖤';
    c.classList.toggle('perdido', i >= jogo.bossHp);
  });
}

function aplicarNivel() {
  const n       = nivelAtual();
  const bossBar = document.getElementById('boss-hpbar');

  if (btn.classList.contains('estatico')) {
    hudNivel.textContent = (jogo.nivel + 1) + '/5';
    hudNivel.style.color = n.corHud;
    return;
  }

  btn.style.width = btn.style.height = btn.style.overflow = '';
  btn.style.borderRadius = '8px';
  btn.classList.remove('boss');

  if (n.shape === 'boss') {
    btn.style.padding  = n.padding;
    btn.style.fontSize = n.fontSize;
    btn.classList.add('boss');
    btn.textContent = '👹';
    jogo.bossHp = n.hp;
    atualizarBossHp();
  } else if (n.shape === 'circle') {
    btn.style.padding      = '0';
    btn.style.width        = n.shapeSize + 'px';
    btn.style.height       = n.shapeSize + 'px';
    btn.style.borderRadius = '50%';
    btn.style.overflow     = 'hidden';
    btn.style.fontSize     = '0.7rem';
    if (bossBar) bossBar.classList.remove('visivel');
  } else {
    btn.style.padding  = n.padding;
    btn.style.fontSize = n.fontSize;
    if (bossBar) bossBar.classList.remove('visivel');
  }

  btn.style.transition = `left ${n.transition} ease-out, top ${n.transition} ease-out, background 0.18s, transform 0.15s, box-shadow 0.18s, padding 0.35s, font-size 0.35s, width 0.35s, height 0.35s, border-radius 0.35s`;
  hudNivel.textContent = (jogo.nivel + 1) + '/5';
  hudNivel.style.color = n.corHud;
}

let mkTimer = null;
const romanos = ['', 'I', 'II', 'III', 'IV', 'V'];

function anuncioRound(round, cb) {
  mkNumero.textContent = romanos[round];
  if (mkFight) mkFight.textContent = round === 5 ? 'FINAL BOSS!' : 'FIGHT!';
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
  const { shape } = nivelAtual();

  if (shape === 'boss') return;

  if (shape === 'circle') {
    if (dist < 45) {
      btn.classList.remove('assustado'); btn.classList.add('muito-assustado');
      btn.textContent = '😱';
    } else if (dist < 85) {
      btn.classList.remove('muito-assustado'); btn.classList.add('assustado');
      btn.textContent = '😨';
    } else {
      btn.classList.remove('assustado', 'muito-assustado');
      btn.textContent = '●';
    }
    return;
  }

  if (dist < 45) {
    btn.classList.remove('assustado');
    btn.classList.add('muito-assustado');
    btn.textContent = 'Socorro! 😱';
  } else if (dist < 90) {
    btn.classList.remove('muito-assustado');
    btn.classList.add('assustado');
    btn.textContent = 'Não me pega! 😨';
  } else {
    btn.classList.remove('assustado', 'muito-assustado');
    btn.textContent = 'Continuar →';
  }
}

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

  const bw = btn.offsetWidth, bh = btn.offsetHeight;
  const cx = jogo.btnX + bw / 2;
  const cy = jogo.btnY + bh / 2;
  const dx = e.clientX - cx;
  const dy = e.clientY - cy;
  const dist = Math.sqrt(dx * dx + dy * dy);

  const n = nivelAtual();
  const velBase = n.velPorHp ? n.velPorHp[3 - jogo.bossHp] || n.velPorHp[0] : n;
  let vel       = Math.min(velBase.vel + Math.floor(jogo.tentativasNivel / 5) * 15, velBase.velMax);
  let threshold = n.threshold;

  if (dist >= threshold) {
    btn.classList.remove('assustado', 'muito-assustado');
    if (!n.shape) btn.textContent = 'Continuar →';
    else if (n.shape === 'circle') btn.textContent = '●';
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

  if (jogo.upgrade && Date.now() < jogo.upgradeExpira) {
    if (jogo.upgrade === 'lento')   vel = Math.max(20, vel * 0.2);
    if (jogo.upgrade === 'ima')     threshold = 12;
    if (jogo.upgrade === 'congelar' && nivelAtual().shape !== 'boss') return;
    if (jogo.upgrade === 'tonto') {
      const angle = Math.random() * Math.PI * 2;
      fx = Math.cos(angle); fy = Math.sin(angle);
    }
  } else if (jogo.upgrade) {
    removerUpgrade();
  }

  const obs  = obstaculos();
  const maxX = window.innerWidth  - bw - 4;
  const maxY = window.innerHeight - bh - 4;

  // no nível do chefe o botão faz wrap lateral
  if (jogo.nivel >= 4) {
    if (jogo.btnX <= 24 && fx < 0) {
      btn.style.transition = 'none';
      jogo.btnX = maxX - 8;
      moverBtn(); requestAnimationFrame(aplicarNivel); return;
    }
    if (jogo.btnX >= maxX - 24 && fx > 0) {
      btn.style.transition = 'none';
      jogo.btnX = 8;
      moverBtn(); requestAnimationFrame(aplicarNivel); return;
    }
  }

  let nx = Math.max(4, Math.min(maxX, jogo.btnX + fx * vel));
  let ny = Math.max(4, Math.min(maxY, jogo.btnY + fy * vel));

  if (jogo.upgrade === 'ancora' && Date.now() < jogo.upgradeExpira) {
    nx = Math.max(jogo.upgradeAncorX - 180, Math.min(jogo.upgradeAncorX + 180, nx));
    ny = Math.max(jogo.upgradeAncorY - 180, Math.min(jogo.upgradeAncorY + 180, ny));
  }

  if (!bateObstaculo(nx, ny, obs))       { jogo.btnX = nx; jogo.btnY = ny; }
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
      anuncioRound(jogo.nivel + 1, () => {
        teleportar();
        btn.style.opacity = '';
        btn.style.pointerEvents = '';
      });
    }, 400);
    return;
  }

  if (jogo.fase !== 'jogando') return;

  if (n.shape === 'boss') {
    jogo.bossHp--;
    atualizarBossHp();
    btn.classList.add('hit');
    btn.textContent = '😵';
    setTimeout(() => {
      btn.classList.remove('hit');
      if (jogo.bossHp > 0) btn.textContent = '👹';
    }, 300);
    if (jogo.bossHp <= 0) { pararBossEmojis(); setTimeout(encerrar, 500); }
    return;
  }

  btn.classList.remove('assustado', 'muito-assustado');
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

    const retomar = (up) => {
      teleportar();
      btn.style.opacity = '';
      btn.style.pointerEvents = '';
      if (up) aplicarUpgrade(up.tipo, up.dur);
      if (nivelAtual().shape === 'boss') {
        const bossBar = document.getElementById('boss-hpbar');
        if (bossBar) bossBar.classList.add('visivel');
        document.body.classList.add('boss-ativo');
        agendarBossEmoji();
      }
    };

    anuncioRound(jogo.nivel + 1, () => {
      if (jogo.nivel >= 2) {
        mostrarSelecaoUpgrade((up) => retomar(up));
      } else {
        retomar(null);
      }
    });
  }, 400);
});

document.addEventListener('click', (e) => {
  if (jogo.fase !== 'jogando' || e.target === btn) return;
  jogo.tentativas++;
  jogo.tentativasNivel++;
  hudTent.textContent = jogo.tentativas;
});

function encerrar() {
  jogo.fase = 'vitoria';
  clearInterval(jogo.timerInterval);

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
  jogo.fase           = 'idle';
  jogo.nivel          = 0;
  jogo.tentativas     = 0;
  jogo.tentativasNivel = 0;
  jogo.tempoInicio    = null;
  jogo.tempoAcumulado = 0;
  jogo.preso          = 0;
  jogo.upgrade        = null;
  jogo.upgradeExpira  = 0;
  jogo.upgradesUsados = [];
  jogo.bossHp         = 3;

  pararBossEmojis();
  clearInterval(jogo.timerInterval);
  document.body.classList.remove('boss-ativo');

  const bossBar = document.getElementById('boss-hpbar');
  if (bossBar) bossBar.classList.remove('visivel');
  esconderBannerUpgrade();

  telaVit.classList.remove('ativa');
  document.body.classList.remove('game-active');
  document.querySelectorAll('.confetti-piece').forEach(el => el.remove());

  hudTimer.textContent = '00:00';
  hudNivel.textContent = '1/5';
  hudNivel.style.color = '';
  hudTent.textContent  = '0';

  btn.textContent = 'Entrar na conta';
  btn.classList.remove('assustado', 'muito-assustado', 'acertou', 'boss');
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
    const el   = document.createElement('div');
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
    nivel:          jogo.nivel,
    tentativas:     jogo.tentativas,
    tentativasNivel: jogo.tentativasNivel,
    tempoMs:        jogo.tempoInicio ? Date.now() - jogo.tempoInicio : jogo.tempoAcumulado,
    fase:           jogo.fase,
    btnX:           jogo.btnX,
    btnY:           jogo.btnY,
    upgradesUsados: jogo.upgradesUsados,
    bossHp:         jogo.bossHp,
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
  jogo.upgradesUsados  = estado.upgradesUsados || [];
  jogo.bossHp          = estado.bossHp != null ? estado.bossHp : 3;

  hudTent.textContent = jogo.tentativas;
  aplicarNivel();
  moverBtn();

  if (estado.fase === 'jogando') {
    btn.classList.remove('estatico');
    iniciarJogo();
  }

  if (nivelAtual().shape === 'boss') {
    const bossBar = document.getElementById('boss-hpbar');
    if (bossBar) bossBar.classList.add('visivel');
    document.body.classList.add('boss-ativo');
    atualizarBossHp();
    agendarBossEmoji();
  }
}

function aplicarUpgrade(tipo, duracaoMs) {
  jogo.upgrade       = tipo;
  jogo.upgradeExpira = Date.now() + duracaoMs;
  if (!jogo.upgradesUsados.includes(tipo)) jogo.upgradesUsados.push(tipo);

  if (tipo === 'gigante') { btn.style.padding = '28px 70px'; btn.style.fontSize = '1.4rem'; }
  if (tipo === 'ancora')  { jogo.upgradeAncorX = jogo.btnX; jogo.upgradeAncorY = jogo.btnY; }

  mostrarBannerUpgrade(tipo, duracaoMs);
}

function removerUpgrade() {
  if (jogo.upgrade === 'gigante') aplicarNivel();
  jogo.upgrade       = null;
  jogo.upgradeExpira = 0;
  esconderBannerUpgrade();
}

let bannerInterval = null;

function mostrarBannerUpgrade(tipo, duracaoMs) {
  const banner = document.getElementById('upgrade-banner');
  if (!banner) return;

  const nomes = {
    lento: '🐌 Câmera Lenta', ima: '🧲 Ímã', congelar: '❄️ Congelar',
    gigante: '🔍 Botão Grande', ancora: '📌 Âncora', tonto: '🌀 Desorientado',
  };
  banner.querySelector('.upgrade-banner-nome').textContent = nomes[tipo] || tipo;
  banner.classList.add('visivel');

  const fill = banner.querySelector('.upgrade-barra-fill');
  clearInterval(bannerInterval);
  bannerInterval = setInterval(() => {
    const restante = jogo.upgradeExpira - Date.now();
    if (restante <= 0) { clearInterval(bannerInterval); banner.classList.remove('visivel'); return; }
    fill.style.width = (restante / duracaoMs * 100) + '%';
  }, 200);
}

function mostrarSelecaoUpgrade(callback) {
  const dois    = [...upgradePool].sort(() => Math.random() - 0.5).slice(0, 2);
  const overlay = document.getElementById('upgrade-select-overlay');
  const grid    = document.getElementById('upgrade-select-grid');

  grid.innerHTML = '';
  dois.forEach(up => {
    const card = document.createElement('div');
    card.className = 'usp-card';
    card.innerHTML = `
      <div class="usp-icon">${up.icon}</div>
      <div class="usp-nome">${up.nome}</div>
      <div class="usp-desc">${up.desc}</div>
      <div class="usp-dur">${up.dur / 1000}s</div>
    `;
    card.addEventListener('click', () => {
      card.classList.add('selecionado');
      overlay.classList.remove('visivel');
      setTimeout(() => callback(up), 350);
    }, { once: true });
    grid.appendChild(card);
  });

  overlay.classList.add('visivel');
}

function esconderBannerUpgrade() {
  clearInterval(bannerInterval);
  const banner = document.getElementById('upgrade-banner');
  if (banner) banner.classList.remove('visivel');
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
  if (statEl) {
    statEl.textContent = Math.floor(8000 + Math.random() * 22001).toLocaleString('pt-BR');
  }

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
