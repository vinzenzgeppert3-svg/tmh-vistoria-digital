/* =========================================================
   TMH VISTORIA VEICULAR — script.js
   Interações: menu mobile, scroll, reveal, accordion, etc.
   ========================================================= */

(function () {
  'use strict';

  /* -------------------------------------------------------
     1. REFERÊNCIAS DE ELEMENTOS
     ------------------------------------------------------- */
  const header        = document.getElementById('header');
  const nav           = document.getElementById('nav');
  const menuToggle    = document.getElementById('menuToggle');
  const navLinks      = document.querySelectorAll('.nav__link');
  const backToTop     = document.getElementById('backToTop');
  const faqItems      = document.querySelectorAll('.faq__item');
  const revealTargets = document.querySelectorAll(
    '.service-card, .feature-card, .testimonial, .step, .info-card, ' +
    '.contact-card, .sobre__content, .sobre__info, .section__header, ' +
    '.legal-content, .map-wrap'
  );

  /* -------------------------------------------------------
     2. MENU MOBILE (HAMBURGER)
     ------------------------------------------------------- */
  if (menuToggle && nav) {
    menuToggle.addEventListener('click', function () {
      const isOpen = nav.classList.toggle('active');
      menuToggle.classList.toggle('active', isOpen);
      menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Fecha o menu ao clicar em um link
    navLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        closeMenu();
      });
    });

    // Fecha o menu ao clicar fora dele
    document.addEventListener('click', function (e) {
      if (
        nav.classList.contains('active') &&
        !nav.contains(e.target) &&
        !menuToggle.contains(e.target)
      ) {
        closeMenu();
      }
    });

    // Fecha o menu com ESC
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('active')) {
        closeMenu();
      }
    });
  }

  function closeMenu() {
    nav.classList.remove('active');
    menuToggle.classList.remove('active');
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  /* -------------------------------------------------------
     3. HEADER COM EFEITO AO ROLAR + BOTÃO VOLTAR AO TOPO
     ------------------------------------------------------- */
  function handleScroll() {
    const scrolled = window.scrollY > 60;

    if (header) {
      header.classList.toggle('scrolled', scrolled);
    }

    if (backToTop) {
      backToTop.classList.toggle('visible', window.scrollY > 500);
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // executa ao carregar

  /* -------------------------------------------------------
     4. BOTÃO VOLTAR AO TOPO
     ------------------------------------------------------- */
  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* -------------------------------------------------------
     5. SCROLL SUAVE NOS LINKS ÂNCORA
     (fallback para navegadores sem scroll-behavior nativo)
     ------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || targetId.length < 2) return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      const headerOffset = header ? header.offsetHeight : 0;
      const targetTop =
        target.getBoundingClientRect().top + window.pageYOffset - headerOffset + 2;

      window.scrollTo({ top: targetTop, behavior: 'smooth' });

      // Atualiza URL sem rolar novamente
      if (history.pushState) {
        history.pushState(null, '', targetId);
      }
    });
  });

  /* -------------------------------------------------------
     6. REVEAL ON SCROLL (IntersectionObserver)
     ------------------------------------------------------- */
  if ('IntersectionObserver' in window && revealTargets.length) {
    revealTargets.forEach(function (el) {
      el.classList.add('reveal');
    });

    const revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealTargets.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* -------------------------------------------------------
     7. FAQ — ACCORDION (fecha os outros ao abrir um)
     ------------------------------------------------------- */
  faqItems.forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (item.open) {
        faqItems.forEach(function (other) {
          if (other !== item && other.open) {
            other.open = false;
          }
        });
      }
    });
  });

  /* -------------------------------------------------------
     8. ANO AUTOMÁTICO NO FOOTER
     ------------------------------------------------------- */
  const yearEl = document.querySelector('.footer__bottom p');
  if (yearEl) {
    const currentYear = new Date().getFullYear();
    yearEl.innerHTML = yearEl.innerHTML.replace(/\d{4}/, currentYear);
  }

  /* -------------------------------------------------------
     9. LINK ATIVO NO MENU CONFORME SEÇÃO VISÍVEL
     ------------------------------------------------------- */
  const sections = document.querySelectorAll('section[id]');

  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    const navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach(function (link) {
              const isActive = link.getAttribute('href') === '#' + id;
              link.classList.toggle('active', isActive);
            });
          }
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );

    sections.forEach(function (section) {
      navObserver.observe(section);
    });
  }

  /* -------------------------------------------------------
     10. LAZY LOAD DO MAPA (carrega só quando visível)
     ------------------------------------------------------- */
  const mapIframe = document.querySelector('.map-wrap iframe');
  if (mapIframe && 'IntersectionObserver' in window) {
    const mapObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            // O src já está no HTML; aqui só garantimos o carregamento
            // do iframe quando estiver próximo da viewport.
            entry.target.setAttribute('loading', 'lazy');
            mapObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '200px' }
    );
    mapObserver.observe(mapIframe);
  }

  /* -------------------------------------------------------
     11. BOTÃO "FALE CONOSCO" — mensagem pré-preenchida
     ------------------------------------------------------- */
  const whatsappLinks = document.querySelectorAll('a[href*="wa.me"]');
  const defaultMessage = encodeURIComponent(
    'Olá! Vim pelo site da TMH Vistoria Veicular e gostaria de mais informações.'
  );

  whatsappLinks.forEach(function (link) {
    const href = link.getAttribute('href');
    if (href && !href.includes('text=')) {
      link.setAttribute(
        'href',
        href + (href.includes('?') ? '&' : '?') + 'text=' + defaultMessage
      );
    }
  });

  /* -------------------------------------------------------
     12. MARCA O ANO ATUAL E LOG DE BOAS-VINDAS
     ------------------------------------------------------- */
  console.log(
    '%c🚗 TMH Vistoria Veicular',
    'color:#0066FF;font-size:16px;font-weight:bold;'
  );
  console.log(
    '%cSite carregado com sucesso!',
    'color:#25D366;font-size:12px;'
  );
  console.log(
    '%c© ' + new Date().getFullYear() + ' TMH Vistoria Veicular LTDA — CNPJ 13.022.745/0001-01',
    'color:#8A93A6;font-size:11px;'
  );
})();
