(function () {
  const btn = document.getElementById('btn-espia');
  if (!btn) return;

  let cantoAtual = Math.floor(Math.random() * 4);
  let risada = false;

  function cantos() {
    const bw = btn.offsetWidth  || 120;
    const bh = btn.offsetHeight || 48;
    return [
      { left: 16,                           top: 72                            }, // cima-esquerda
      { left: window.innerWidth  - bw - 16, top: 72                            }, // cima-direita
      { left: 16,                           top: window.innerHeight - bh - 16  }, // baixo-esquerda
      { left: window.innerWidth  - bw - 16, top: window.innerHeight - bh - 16  }, // baixo-direita
    ];
  }

  function posicionar(idx) {
    const c = cantos()[idx];
    btn.style.left = c.left + 'px';
    btn.style.top  = c.top  + 'px';
  }

  posicionar(cantoAtual);

  document.addEventListener('mousemove', (e) => {
    const rect = btn.getBoundingClientRect();
    const cx   = rect.left + rect.width  / 2;
    const cy   = rect.top  + rect.height / 2;
    const dist = Math.sqrt((e.clientX - cx) ** 2 + (e.clientY - cy) ** 2);

    if (dist < 85 && !risada) {
      const disponiveis = [0, 1, 2, 3].filter(i => i !== cantoAtual);
      cantoAtual = disponiveis[Math.floor(Math.random() * disponiveis.length)];
      posicionar(cantoAtual);

      risada = true;
      btn.textContent = '😂';
      setTimeout(() => {
        btn.textContent = '👀';
        risada = false;
      }, 900);
    }
  });

  // clique direto também ri e foge
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (risada) return;
    const disponiveis = [0, 1, 2, 3].filter(i => i !== cantoAtual);
    cantoAtual = disponiveis[Math.floor(Math.random() * disponiveis.length)];
    posicionar(cantoAtual);
    risada = true;
    btn.textContent = '😂';
    setTimeout(() => {
      btn.textContent = '👀';
      risada = false;
    }, 900);
  });
})();
