(() => {
  'use strict';

  const WHATSAPP_PHONE = '5554996355526'; // Brasil + DDD 54 + número informado
  const DEFAULT_MESSAGE = 'Olá! Gostaria de agendar um atendimento na The Barber Club. Poderia verificar os horários disponíveis?';
  const makeWhatsAppUrl = (message) => `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message || DEFAULT_MESSAGE)}`;

  // Links de agendamento: cada serviço pode fornecer sua própria mensagem.
  document.querySelectorAll('.wa-link').forEach((link) => {
    link.href = makeWhatsAppUrl(link.dataset.message || DEFAULT_MESSAGE);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  });

  // Abertura cinematográfica com saída garantida mesmo em conexões lentas.
  const preloader = document.querySelector('.preloader');
  const dismissPreloader = () => {
    if (!preloader || preloader.classList.contains('loaded')) return;
    window.setTimeout(() => preloader.classList.add('loaded'), 650);
  };
  window.addEventListener('load', dismissPreloader, { once: true });
  window.setTimeout(dismissPreloader, 2600);

  // Elementos surgem de forma suave conforme entram na área visível.
  const revealItems = document.querySelectorAll('.reveal');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('visible'));
  }

  // Menu compacto para dispositivos móveis.
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav-links');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const isOpen = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!isOpen));
      nav.classList.toggle('open', !isOpen);
    });
    nav.querySelectorAll('a').forEach((anchor) => anchor.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }));
  }

  // Avaliação: a nota e o comentário são enviados diretamente ao WhatsApp.
  let selectedRating = 0;
  const ratingButtons = [...document.querySelectorAll('[data-rating]')];
  const reviewFeedback = document.getElementById('review-feedback');
  ratingButtons.forEach((button) => {
    button.addEventListener('click', () => {
      selectedRating = Number(button.dataset.rating);
      ratingButtons.forEach((item) => {
        const active = Number(item.dataset.rating) <= selectedRating;
        item.classList.toggle('selected', active);
        item.setAttribute('aria-pressed', String(Number(item.dataset.rating) === selectedRating));
      });
      if (reviewFeedback) reviewFeedback.textContent = `${selectedRating} de 5 estrelas selecionadas.`;
    });
  });

  const sendReviewButton = document.getElementById('send-review');
  if (sendReviewButton) {
    sendReviewButton.addEventListener('click', () => {
      if (!selectedRating) {
        if (reviewFeedback) reviewFeedback.textContent = 'Selecione uma nota antes de enviar sua avaliação.';
        return;
      }
      const comment = document.getElementById('review-message')?.value.trim() || 'Sem comentário adicional.';
      const message = `Olá! Minha avaliação da The Barber Club:\nNota: ${selectedRating}/5 estrelas\nComentário: ${comment}`;
      window.open(makeWhatsAppUrl(message), '_blank', 'noopener,noreferrer');
      if (reviewFeedback) reviewFeedback.textContent = 'WhatsApp aberto para enviar sua avaliação. Obrigado por contribuir com a diretoria!';
    });
  }

  // Assinatura de partículas: as partículas formam o texto e se afastam do cursor.
  const canvas = document.getElementById('particle-signature');
  const fallback = document.querySelector('.particle-fallback');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    const pointer = { x: -1000, y: -1000, active: false };
    let particles = [];
    let canvasWidth = 0;
    let canvasHeight = 0;
    let frame = 0;
    let resizeObserver;

    const createParticles = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      canvasWidth = rect.width;
      canvasHeight = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvasWidth * dpr);
      canvas.height = Math.round(canvasHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const offscreen = document.createElement('canvas');
      offscreen.width = Math.ceil(canvasWidth);
      offscreen.height = Math.ceil(canvasHeight);
      const offCtx = offscreen.getContext('2d', { willReadFrequently: true });
      const fontSize = Math.min(74, Math.max(34, canvasWidth / 13.5));
      offCtx.clearRect(0, 0, offscreen.width, offscreen.height);
      offCtx.fillStyle = '#ffffff';
      offCtx.textAlign = 'center';
      offCtx.textBaseline = 'middle';
      offCtx.font = `600 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
      offCtx.fillText('KAUÊ CORPORATION', canvasWidth / 2, canvasHeight / 2 + 2);

      const pixels = offCtx.getImageData(0, 0, offscreen.width, offscreen.height).data;
      const gap = canvasWidth < 520 ? 5 : 4;
      const nextParticles = [];
      for (let y = 0; y < offscreen.height; y += gap) {
        for (let x = 0; x < offscreen.width; x += gap) {
          const alpha = pixels[(y * offscreen.width + x) * 4 + 3];
          if (alpha > 120) {
            const jitter = (Math.random() - 0.5) * 1.2;
            nextParticles.push({
              tx: x + jitter, ty: y + jitter,
              x: x + (Math.random() - 0.5) * 22,
              y: y + (Math.random() - 0.5) * 22,
              vx: 0, vy: 0,
              size: 0.9 + Math.random() * 0.75,
              phase: Math.random() * Math.PI * 2
            });
          }
        }
      }
      particles = nextParticles;
      if (fallback) fallback.style.opacity = '0';
    };

    const draw = () => {
      frame = requestAnimationFrame(draw);
      ctx.clearRect(0, 0, canvasWidth, canvasHeight);
      const radius = 108;
      for (const particle of particles) {
        let forceX = 0;
        let forceY = 0;
        let glow = 0;
        if (pointer.active && !reduceMotion) {
          const dx = particle.x - pointer.x;
          const dy = particle.y - pointer.y;
          const distance = Math.sqrt(dx * dx + dy * dy) || 0.001;
          if (distance < radius) {
            const power = (1 - distance / radius) * 11;
            forceX = (dx / distance) * power;
            forceY = (dy / distance) * power;
            glow = 1 - distance / radius;
          }
        }
        particle.vx = (particle.vx + (particle.tx - particle.x) * 0.075 + forceX) * 0.82;
        particle.vy = (particle.vy + (particle.ty - particle.y) * 0.075 + forceY) * 0.82;
        particle.x += particle.vx;
        particle.y += particle.vy;

        const shimmer = 0.65 + (Math.sin(performance.now() * 0.002 + particle.phase) + 1) * 0.12;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size + glow * 1.25, 0, Math.PI * 2);
        ctx.fillStyle = glow > 0.02 ? `rgba(255, 226, 163, ${Math.min(1, shimmer + glow * 0.3)})` : `rgba(214, 183, 119, ${shimmer})`;
        if (glow > 0.04) {
          ctx.shadowColor = 'rgba(245, 195, 105, .95)';
          ctx.shadowBlur = 9 + glow * 12;
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    };

    const setPointer = (event) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    };
    canvas.addEventListener('pointermove', setPointer);
    canvas.addEventListener('pointerleave', () => { pointer.active = false; });
    if ('ResizeObserver' in window) {
      resizeObserver = new ResizeObserver(() => createParticles());
      resizeObserver.observe(canvas);
    } else {
      window.addEventListener('resize', createParticles, { passive: true });
    }
    const startParticles = () => {
      createParticles();
      if (!frame) draw();
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(startParticles);
    else window.addEventListener('load', startParticles, { once: true });
  }
})();
