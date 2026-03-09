/* =====================================================
   BMR STUDIO — script.js
   Animações customizadas com Intersection Observer API
   ===================================================== */

// ── 1. NAVBAR: shrink + shadow ao rolar ──────────────
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
}, { passive: true });


// ── 2. HAMBURGER MENU ────────────────────────────────
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('nav-links');

hamburger.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  hamburger.classList.toggle('active', isOpen);
  hamburger.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
});

// Fecha ao clicar num link
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    hamburger.classList.remove('active');
  });
});


// ── 3. ACTIVE NAV LINK no scroll ─────────────────────
const sections   = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 130) current = sec.id;
  });
  navAnchors.forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === `#${current}`);
  });
}, { passive: true });


// ── 4. HERO: animação de entrada em sequência ────────
/**
 * Divide o texto em <span class="char"> individuais
 * para que cada letra possa ser animada separadamente.
 */
function splitTextToChars(element) {
  const text = element.textContent;
  element.textContent = '';
  element.setAttribute('aria-label', text);

  return [...text].map(char => {
    const span = document.createElement('span');
    span.classList.add('char');
    // Preserva espaços
    span.innerHTML = char === ' ' ? '&nbsp;' : char;
    element.appendChild(span);
    return span;
  });
}

/**
 * Anima os chars com delay escalonado.
 * @param {HTMLElement[]} chars
 * @param {number} startDelay  - delay inicial em ms
 * @param {number} charDelay   - intervalo entre cada char em ms
 * @returns {Promise} resolve quando termina
 */
function animateChars(chars, startDelay = 0, charDelay = 38) {
  return new Promise(resolve => {
    chars.forEach((char, i) => {
      setTimeout(() => {
        char.classList.add('char-visible');
        if (i === chars.length - 1) {
          setTimeout(resolve, 200);
        }
      }, startDelay + i * charDelay);
    });
  });
}

/**
 * Sequência completa da Hero:
 *  0ms  → eyebrow fade in
 *  300ms → linha 1 letra a letra
 *  após linha 1 → linha 2 letra a letra
 *  após linhas → nomes fade in escalonado
 *  depois → subtitle + actions
 */
function runHeroAnimation() {
  const eyebrow   = document.getElementById('hero-eyebrow');
  const line1El   = document.getElementById('hero-line-1');
  const line2El   = document.getElementById('hero-line-2');
  const namesWrap = document.getElementById('hero-names');
  const subtitle  = document.getElementById('hero-subtitle');
  const actions   = document.getElementById('hero-actions');

  // Textos das duas linhas (em itálico via HTML no elemento, mas o JS escreve o conteúdo)
  line1El.innerHTML = 'Três mentes,&nbsp;<em>uma&nbsp;missão.</em>';
  line2El.innerHTML = 'Design&nbsp;e&nbsp;código&nbsp;que&nbsp;<em>convertem.</em>';

  // Coleta chars de cada linha (ignora tags <em>, percorre text nodes)
  const chars1 = splitTextToChars(line1El);
  const chars2 = splitTextToChars(line2El);

  // Step 1: eyebrow
  setTimeout(() => eyebrow.classList.add('anim-in'), 100);

  // Step 2: linha 1
  setTimeout(async () => {
    await animateChars(chars1, 0, 36);

    // Step 3: linha 2 (logo após linha 1)
    await animateChars(chars2, 80, 36);

    // Step 4: nomes
    namesWrap.classList.add('anim-in');
    const names = document.querySelectorAll('.hero-name');
    const dots  = document.querySelectorAll('.hero-name-dot');

    names.forEach((name, i) => {
      const delay = parseInt(name.dataset.delay || 0);
      setTimeout(() => name.classList.add('anim-in'), delay);
    });
    // Pontos aparecem junto com os nomes
    setTimeout(() => dots.forEach(d => d.classList.add('anim-in')), 200);

    // Step 5: subtitle
    setTimeout(() => subtitle.classList.add('anim-in'), 600);

    // Step 6: actions
    setTimeout(() => actions.classList.add('anim-in'), 900);

  }, 350);
}

// Dispara quando o DOM estiver pronto
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', runHeroAnimation);
} else {
  runHeroAnimation();
}


// ── 5. SCROLL REVEAL genérico (data-reveal) ──────────
/**
 * Qualquer elemento com [data-reveal] no HTML
 * recebe fade-in + slide-up ao entrar na viewport.
 * [data-reveal-delay="120"] define delay extra em ms.
 */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      const el    = entry.target;
      const delay = parseInt(el.dataset.revealDelay || 0);

      setTimeout(() => {
        el.classList.add('is-visible');
      }, delay);

      revealObserver.unobserve(el);
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll('[data-reveal]').forEach(el => {
  revealObserver.observe(el);
});


// ── 6. SKILL BARS: anima quando o card de equipe fica visível ──
/**
 * As barras começam com transform: scaleX(0) no CSS.
 * A classe .bar-animate dispara a transição para scaleX(1).
 * Usamos um observer separado para disparar só quando
 * os cards de equipe entram na tela.
 */
const skillObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      const fills = entry.target.querySelectorAll('.skill-fill');
      fills.forEach((fill, i) => {
        setTimeout(() => fill.classList.add('bar-animate'), i * 150 + 200);
      });

      skillObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.3 }
);

document.querySelectorAll('.team-card').forEach(card => {
  skillObserver.observe(card);
});


// ── 7. MICROINTERAÇÃO: ripple nos botões ─────────────
/**
 * Ao clicar num .btn, cria um círculo que expande e some,
 * dando feedback visual de clique (efeito ripple).
 */
document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('click', function (e) {
    // Remove ripples anteriores
    const old = this.querySelector('.ripple');
    if (old) old.remove();

    const ripple = document.createElement('span');
    ripple.classList.add('ripple');

    const rect   = this.getBoundingClientRect();
    const size   = Math.max(rect.width, rect.height);
    const x      = e.clientX - rect.left - size / 2;
    const y      = e.clientY - rect.top  - size / 2;

    Object.assign(ripple.style, {
      width:    `${size}px`,
      height:   `${size}px`,
      left:     `${x}px`,
      top:      `${y}px`,
      position: 'absolute',
      borderRadius: '50%',
      background: 'rgba(255,255,255,0.18)',
      transform: 'scale(0)',
      animation: 'rippleAnim 0.55s ease-out forwards',
      pointerEvents: 'none',
    });

    this.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  });
});

// Keyframe do ripple injetado via JS (evita poluir o CSS)
const rippleStyle = document.createElement('style');
rippleStyle.textContent = `
  @keyframes rippleAnim {
    to { transform: scale(2.5); opacity: 0; }
  }
`;
document.head.appendChild(rippleStyle);


// ── 8. CURSOR MAGNÉTICO nos cards de projeto ─────────
/**
 * Quando o mouse entra num .project-card,
 * o card "segue" levemente o cursor com translate,
 * criando um efeito magnético sutil.
 */
document.querySelectorAll('.project-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect   = card.getBoundingClientRect();
    const centerX = rect.left + rect.width  / 2;
    const centerY = rect.top  + rect.height / 2;
    const dx = (e.clientX - centerX) / rect.width  * 10; // max ±10px
    const dy = (e.clientY - centerY) / rect.height * 10;

    card.style.transform = `translateY(-8px) translate(${dx}px, ${dy}px)`;
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});
