/* =========================================================
   SCRIPT.JS - Site "Feliz Aniversário, Meu Amor"
   Vanilla JS puro, sem bibliotecas externas.
   Otimizado para performance leve em iPhone/Safari.
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* =======================================================
     CONFIGURAÇÃO EDITÁVEL
     Altere a data abaixo para a data em que vocês começaram
     a namorar. Formato: 'AAAA-MM-DD'
     ======================================================= */
  const DATA_INICIO_NAMORO = '2026-06-10'; // <-- EDITE AQUI

  /* =======================================================
     1. BOTÃO "ABRIR NOSSA SURPRESA"
     ======================================================= */
  const openBtn = document.getElementById('open-surprise');
  const surpriseContent = document.getElementById('surprise-content');

  openBtn.addEventListener('click', () => {
    surpriseContent.classList.add('is-open');

    // Pequeno delay para o scroll acontecer após o conteúdo abrir
    setTimeout(() => {
      document.getElementById('gallery').scrollIntoView({ behavior: 'smooth' });
    }, 150);
  });

  /* =======================================================
     2. CARROSSEL DE FOTOS
     Funciona automaticamente com quantas fotos existirem
     dentro de #carousel-track — basta adicionar novos
     <div class="carousel-slide"> no HTML.
     ======================================================= */
  const track = document.getElementById('carousel-track');
  const slides = Array.from(track.children);
  const dotsContainer = document.getElementById('carousel-dots');
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');

  let currentSlide = 0;
  let autoplayTimer = null;

  // cria os pontinhos (dots) dinamicamente conforme o número de slides
  slides.forEach((_, index) => {
    const dot = document.createElement('button');
    dot.classList.add('dot');
    dot.setAttribute('aria-label', `Ir para foto ${index + 1}`);
    if (index === 0) dot.classList.add('active');
    dot.addEventListener('click', () => goToSlide(index));
    dotsContainer.appendChild(dot);
  });

  const dots = Array.from(dotsContainer.children);

  function updateCarousel() {
    track.style.transform = `translateX(-${currentSlide * 100}%)`;
    dots.forEach((dot, i) => dot.classList.toggle('active', i === currentSlide));
  }

  function goToSlide(index) {
    currentSlide = (index + slides.length) % slides.length;
    updateCarousel();
    resetAutoplay();
  }

  prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
  nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));

  // autoplay suave do carrossel
  function resetAutoplay() {
    clearInterval(autoplayTimer);
    autoplayTimer = setInterval(() => goToSlide(currentSlide + 1), 5000);
  }
  resetAutoplay();

  // suporte a swipe (arrastar o dedo) no iPhone
  let touchStartX = 0;
  track.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });

  track.addEventListener('touchend', (e) => {
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) goToSlide(currentSlide + 1);
      else goToSlide(currentSlide - 1);
    }
  }, { passive: true });

  /* =======================================================
     3. ANIMAÇÃO DE REVELAR AO ROLAR A PÁGINA (scroll reveal)
     Usa IntersectionObserver — leve e nativo, ótimo p/ Safari.
     ======================================================= */
  const revealElements = document.querySelectorAll('.reveal-on-scroll');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  revealElements.forEach((el) => revealObserver.observe(el));

  /* =======================================================
     5. CONTADOR DE DIAS JUNTOS
     ======================================================= */
  function atualizarContador() {
    const inicio = new Date(DATA_INICIO_NAMORO + 'T00:00:00');
    const agora = new Date();
    const diffMs = agora - inicio;

    if (diffMs < 0) {
      document.getElementById('days-counter').textContent = '0';
      return;
    }

    const totalDias = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    // calcula anos, meses e dias de forma amigável
    let anos = agora.getFullYear() - inicio.getFullYear();
    let meses = agora.getMonth() - inicio.getMonth();
    let dias = agora.getDate() - inicio.getDate();

    if (dias < 0) {
      meses -= 1;
      const mesAnterior = new Date(agora.getFullYear(), agora.getMonth(), 0);
      dias += mesAnterior.getDate();
    }
    if (meses < 0) {
      anos -= 1;
      meses += 12;
    }

    document.getElementById('days-counter').textContent = totalDias.toLocaleString('pt-BR');

    const partes = [];
    if (anos > 0) partes.push(`${anos} ano${anos > 1 ? 's' : ''}`);
    if (meses > 0) partes.push(`${meses} ${meses > 1 ? 'meses' : 'mês'}`);
    partes.push(`${dias} dia${dias !== 1 ? 's' : ''}`);

    document.getElementById('counter-details').textContent =
      `Isso equivale a ${partes.join(', ')} me sentinho especial tendo você 🌹`;
  }

  atualizarContador();

  /* =======================================================
     7. BOTÃO DE MÚSICA DE FUNDO
     ======================================================= */
  const musicBtn = document.getElementById('music-toggle');
  const bgMusic = document.getElementById('bg-music');
  let isPlaying = false;

  musicBtn.addEventListener('click', () => {
    if (isPlaying) {
      bgMusic.pause();
      musicBtn.classList.remove('playing');
    } else {
      // play() retorna uma Promise - tratamos possíveis bloqueios do Safari
      bgMusic.play().catch(() => {
        console.log('Não foi possível reproduzir automaticamente. Toque novamente no botão.');
      });
      musicBtn.classList.add('playing');
    }
    isPlaying = !isPlaying;
  });

  /* =======================================================
     BACKGROUND: PARTÍCULAS / CORAÇÕES / BRILHO (canvas leve)
     Desenha corações e brilhos discretos subindo lentamente.
     Feito com canvas 2D simples para ter bom desempenho no iPhone.
     ======================================================= */
  const bgCanvas = document.getElementById('bg-canvas');
  const bgCtx = bgCanvas.getContext('2d');

  function resizeBgCanvas() {
    bgCanvas.width = window.innerWidth;
    bgCanvas.height = window.innerHeight;
  }
  resizeBgCanvas();
  window.addEventListener('resize', resizeBgCanvas);

  // reduz a quantidade de partículas em telas pequenas para manter leve
  const numParticles = window.innerWidth < 500 ? 18 : 30;

  const particles = Array.from({ length: numParticles }, () => criarParticula());

  function criarParticula() {
    const tipo = Math.random() > 0.7 ? 'heart' : 'dot';
    return {
      x: Math.random() * bgCanvas.width,
      y: bgCanvas.height + Math.random() * bgCanvas.height,
      size: tipo === 'heart' ? 8 + Math.random() * 10 : 1.5 + Math.random() * 2.5,
      speed: 0.15 + Math.random() * 0.35,
      drift: (Math.random() - 0.5) * 0.4,
      opacity: 0.15 + Math.random() * 0.35,
      tipo,
    };
  }

  function desenharCoracao(ctx, x, y, size, opacity) {
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.fillStyle = '#ff9fb2';
    ctx.beginPath();
    const topCurveHeight = size * 0.3;
    ctx.moveTo(x, y + topCurveHeight);
    ctx.bezierCurveTo(x, y, x - size / 2, y, x - size / 2, y + topCurveHeight);
    ctx.bezierCurveTo(x - size / 2, y + (size + topCurveHeight) / 2, x, y + (size + topCurveHeight) / 1.4, x, y + size);
    ctx.bezierCurveTo(x, y + (size + topCurveHeight) / 1.4, x + size / 2, y + (size + topCurveHeight) / 2, x + size / 2, y + topCurveHeight);
    ctx.bezierCurveTo(x + size / 2, y, x, y, x, y + topCurveHeight);
    ctx.fill();
    ctx.restore();
  }

  let bgAnimationId;
  function animarFundo() {
    bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);

    particles.forEach((p) => {
      p.y -= p.speed;
      p.x += p.drift;

      if (p.y < -20) {
        p.y = bgCanvas.height + 20;
        p.x = Math.random() * bgCanvas.width;
      }

      if (p.tipo === 'heart') {
        desenharCoracao(bgCtx, p.x, p.y, p.size, p.opacity);
      } else {
        bgCtx.save();
        bgCtx.globalAlpha = p.opacity;
        bgCtx.fillStyle = '#ffd9a8';
        bgCtx.beginPath();
        bgCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        bgCtx.fill();
        bgCtx.restore();
      }
    });

    bgAnimationId = requestAnimationFrame(animarFundo);
  }
  animarFundo();

  // Pausa a animação quando a aba não está visível (economiza bateria no iPhone)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(bgAnimationId);
    } else {
      animarFundo();
    }
  });

  /* =======================================================
     CORAÇÕES FLUTUANTES (CSS) NA TELA INICIAL E FINAL
     ======================================================= */
  function criarCoracoesFlutuantes(container, quantidade) {
    for (let i = 0; i < quantidade; i++) {
      const heart = document.createElement('span');
      heart.className = 'floating-heart';
      heart.textContent = ['❤️', '💕', '💖', '🤍'][Math.floor(Math.random() * 4)];
      heart.style.left = `${Math.random() * 100}%`;
      heart.style.fontSize = `${12 + Math.random() * 16}px`;
      heart.style.setProperty('--drift', `${(Math.random() - 0.5) * 60}px`);
      heart.style.animationDuration = `${6 + Math.random() * 6}s`;
      heart.style.animationDelay = `${Math.random() * 6}s`;
      container.appendChild(heart);
    }
  }

  criarCoracoesFlutuantes(document.querySelector('.floating-hearts-intro'), 10);
  criarCoracoesFlutuantes(document.querySelector('.final-hearts'), 14);

  /* =======================================================
     9. FOGOS DE ARTIFÍCIO NA SEÇÃO FINAL
     Dispara quando a seção final entra na tela.
     ======================================================= */
  const fireworksCanvas = document.getElementById('fireworks-canvas');
  const fwCtx = fireworksCanvas.getContext('2d');
  const finalSection = document.getElementById('final');
  let fireworksStarted = false;
  let fireworkParticles = [];
  let fwAnimationId;

  function resizeFireworksCanvas() {
    fireworksCanvas.width = finalSection.offsetWidth;
    fireworksCanvas.height = finalSection.offsetHeight;
  }
  resizeFireworksCanvas();
  window.addEventListener('resize', resizeFireworksCanvas);

  function corAleatoriaFogos() {
    const cores = ['#ff7f9f', '#d94560', '#f3e0bb', '#ffffff', '#d4af7a'];
    return cores[Math.floor(Math.random() * cores.length)];
  }

  function criarExplosao(x, y) {
    const numParticulas = 28; // quantidade moderada para manter leve no iPhone
    const cor = corAleatoriaFogos();

    for (let i = 0; i < numParticulas; i++) {
      const angulo = (Math.PI * 2 * i) / numParticulas;
      const velocidade = 1.5 + Math.random() * 2.5;
      fireworkParticles.push({
        x, y,
        vx: Math.cos(angulo) * velocidade,
        vy: Math.sin(angulo) * velocidade,
        alpha: 1,
        cor,
        size: 2 + Math.random() * 1.5,
      });
    }
  }

  function animarFogos() {
    fwCtx.clearRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);

    fireworkParticles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.03; // gravidade leve
      p.alpha -= 0.015;

      fwCtx.save();
      fwCtx.globalAlpha = Math.max(p.alpha, 0);
      fwCtx.fillStyle = p.cor;
      fwCtx.beginPath();
      fwCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      fwCtx.fill();
      fwCtx.restore();
    });

    // remove partículas "mortas" para não acumular memória
    fireworkParticles = fireworkParticles.filter((p) => p.alpha > 0);

    fwAnimationId = requestAnimationFrame(animarFogos);
  }

  function dispararSequenciaFogos() {
    resizeFireworksCanvas();
    animarFogos();

    const pontos = [
      { x: fireworksCanvas.width * 0.3, y: fireworksCanvas.height * 0.35 },
      { x: fireworksCanvas.width * 0.7, y: fireworksCanvas.height * 0.3 },
      { x: fireworksCanvas.width * 0.5, y: fireworksCanvas.height * 0.45 },
    ];

    pontos.forEach((ponto, i) => {
      setTimeout(() => criarExplosao(ponto.x, ponto.y), i * 500);
    });

    // repete os fogos periodicamente enquanto a seção estiver visível
    fireworksInterval = setInterval(() => {
      const x = 60 + Math.random() * (fireworksCanvas.width - 120);
      const y = 60 + Math.random() * (fireworksCanvas.height * 0.5);
      criarExplosao(x, y);
    }, 2200);
  }

  let fireworksInterval;

  const finalObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !fireworksStarted) {
        fireworksStarted = true;
        dispararSequenciaFogos();
      } else if (!entry.isIntersecting && fireworksStarted) {
        // economiza recursos quando o usuário sai da seção
        cancelAnimationFrame(fwAnimationId);
        clearInterval(fireworksInterval);
        fireworksStarted = false;
      }
    });
  }, { threshold: 0.4 });

  finalObserver.observe(finalSection);

});
