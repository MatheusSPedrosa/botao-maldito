# Portal do Cliente — Jogo do Botão

Projeto desenvolvido em HTML, CSS e JavaScript puro, sem frameworks ou bibliotecas externas.
A premissa é simples: um portal corporativo aparentemente normal, onde o botão principal não quer ser clicado.

---

## Estrutura do projeto

```
jogo-botao/
├── index.html        # página principal (onde o jogo acontece)
├── servicos.html     # central de serviços (todos indisponíveis)
├── suporte.html      # suporte técnico + formulário de contato
├── conta.html        # minha conta (suspensa por incidente)
├── css/
│   └── styles.css    # estilos globais
└── js/
    ├── script.js     # lógica completa do jogo
    └── espia.js      # botão 👀 presente nas páginas secundárias
```

---

## Como jogar

1. Abra `index.html` no navegador
2. Clique no botão **"Entrar na conta"** no canto superior direito para iniciar
3. A partir daí, o botão começa a fugir do cursor
4. O objetivo é clicar no botão e avançar pelos 5 níveis até derrotar o chefe final

---

## Níveis

| # | Nome    | Comportamento                                              |
|---|---------|-------------------------------------------------------------|
| 1 | Início  | Botão parado — primeiro clique inicia o jogo               |
| 2 | Fácil   | Botão foge devagar, reage quando o cursor se aproxima      |
| 3 | Médio   | Velocidade e distância de reação aumentadas                |
| 4 | Bolinha | Botão vira uma bolinha pequena, muito mais rápido          |
| 5 | Chefe   | Botão vermelho com emojis aleatórios, precisa de 3 cliques para ser derrotado. Faz wrap lateral na tela. |

---

## Sistema de upgrades

Ao completar os níveis 2, 3 e 4, o jogador recebe uma escolha entre **2 upgrades aleatórios** antes do próximo round começar.
Os upgrades são temporários e ficam ativos durante o round seguinte.

| Upgrade         | Efeito                                                    | Duração |
|-----------------|-----------------------------------------------------------|---------|
| 🐌 Câmera Lenta  | Reduz a velocidade do botão em 80%                             | 4s |
| ❄️ Congelar      | Paralisa o botão completamente (inativo no nível do chefe)     | 3s |
| 🔍 Botão Gigante | Aumenta o tamanho do botão                                     | 6s |
| 🧲 Campo Magnético | O botão só começa a fugir quando o cursor estiver muito perto| 5s |
| 📌 Âncora        | Confina o botão em um raio de 180px a partir da posição atual  | 5s |
| 🌀 Desorientado  | Botão foge em direção aleatória em vez de fugir do cursor      | 3s |

---

## Páginas

### index.html
Página principal do portal. Contém o jogo, a seção "Por que usar" e a faixa de empresas parceiras (geradas aleatoriamente a cada acesso). O número de usuários ativos também é sorteado entre 8.000 e 30.000.

### servicos.html
Central de serviços do portal. Todos os serviços aparecem como indisponíveis devido ao "Incidente # 2024-0314-BTN" — o evento do botão rebelde. Durante o nível do chefe, o card e o link de Serviços ficam desativados na página principal.

### suporte.html
Página de suporte com histórico do incidente e formulário de contato. O botão de enviar do formulário também foge do mouse, e ao ser clicado exibe mensagens de erro temáticas.

### conta.html
Página de perfil do usuário. A conta está suspensa por medida de segurança pelo mesmo incidente. Os campos são visíveis mas desabilitados, com CPF e telefone redigidos. O log de atividade mostra o momento exato do bloqueio.

---

## Funcionalidades técnicas

- **Estado persistente via `sessionStorage`** — o progresso do jogo é salvo antes de navegar para outras páginas e restaurado ao voltar
- **Botão estático no navbar** — antes do jogo iniciar, o botão "Entrar na conta" se comporta como um link normal na navbar; ao ser clicado, captura sua posição com `getBoundingClientRect()` e passa a ser `position: fixed`
- **Detecção de obstáculos** — o botão desvia automaticamente do header, do HUD e dos cards de navegação
- **Anúncio estilo Mortal Kombat** — entre cada round aparece um overlay com "ROUND [número] — FIGHT!"
- **Botão 👀 (espia)** — presente nas páginas secundárias; muda para 😂 e foge para um canto diferente quando o cursor se aproxima
- **Chefe com HP e emojis** — o nível final tem barra de vida, 3 corações e troca de emoji aleatória durante a luta
- **Wrap lateral** — no nível do chefe, o botão atravessa as bordas laterais da tela
- **Confetti** — ao vencer o jogo, confetes são gerados dinamicamente via JS

---

## Tecnologias

- HTML5
- CSS3 (variáveis, animações, grid, flexbox)
- JavaScript ES6+ (sem frameworks)

---

## Autor

Matheus Pedrosa
