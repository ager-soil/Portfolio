// General UI Logic, Project Dynamic Rendering, Active Nav Highlight & Loader
document.addEventListener('DOMContentLoaded', () => {
  
  // --- 2. Dynamic Project Card Renderer ---
  const container = document.getElementById('projects-container');
  const filterBtns = document.querySelectorAll('.filter-btn');

  const createSafeProjectLink = (href, label, iconName) => {
    if (typeof href !== 'string' || !href.trim()) return null;

    let parsedUrl;
    try {
      parsedUrl = new URL(href, window.location.href);
    } catch {
      return null;
    }

    const isLocalAnchor = href.startsWith('#') && parsedUrl.origin === window.location.origin;
    if (!isLocalAnchor && !['https:', 'http:'].includes(parsedUrl.protocol)) return null;

    const link = document.createElement('a');
    link.className = 'project-link';
    link.href = isLocalAnchor ? href : parsedUrl.href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';

    if (iconName) {
      const icon = document.createElement('span');
      icon.className = 'material-symbols-rounded';
      icon.textContent = iconName;
      icon.setAttribute('aria-hidden', 'true');
      link.appendChild(icon);
      link.appendChild(document.createTextNode(' '));
    }
    link.appendChild(document.createTextNode(label));
    return link;
  };

  const renderProjects = (filter = 'all') => {
    if (!container || typeof projectsData === 'undefined') return;

    container.replaceChildren();

    const filteredData = filter === 'all'
      ? projectsData
      : projectsData.filter(item => item.category === filter);

    filteredData.forEach(project => {
      const card = document.createElement('article');
      card.className = 'project-card';

      const content = document.createElement('div');
      content.className = 'project-content';

      const tags = document.createElement('div');
      tags.className = 'project-tags';
      (Array.isArray(project.tags) ? project.tags : []).forEach(tag => {
        const tagElement = document.createElement('span');
        tagElement.className = 'project-tag';
        tagElement.textContent = String(tag);
        tags.appendChild(tagElement);
      });

      const title = document.createElement('h3');
      title.textContent = String(project.title || 'Untitled project');

      const description = document.createElement('p');
      description.textContent = String(project.description || '');

      content.append(tags, title, description);

      const links = document.createElement('div');
      links.className = 'project-links';
      const liveLink = createSafeProjectLink(project.liveUrl, 'Live Demo', 'open_in_new');
      const sourceLink = createSafeProjectLink(project.githubUrl, 'Code', 'code');
      if (liveLink) links.appendChild(liveLink);
      if (sourceLink) links.appendChild(sourceLink);
      if (links.childElementCount) content.appendChild(links);

      card.appendChild(content);
      container.appendChild(card);
    });
  };

  renderProjects();

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderProjects(btn.getAttribute('data-filter'));
    });
  });

  // Fluid, spring-eased navigation glass + scroll-aware active section.
  const navPills = Array.from(document.querySelectorAll('.nav-pill'));
  const navbar = document.querySelector('.glass-navbar, .glass-nav');
  const menuToggle = navbar?.querySelector('.nav-menu-toggle');
  const menuList = navbar?.querySelector('#primary-navigation');
  const isMobileNav = () => window.matchMedia('(max-width: 700px)').matches;
  const setMobileMenu = (open, returnFocus = false) => {
    if (!navbar || !menuToggle || !menuList) return;
    const mobile = isMobileNav();
    const expanded = mobile && open;
    navbar.classList.toggle('nav-open', expanded);
    menuToggle.setAttribute('aria-expanded', String(expanded));
    menuToggle.setAttribute('aria-label', expanded ? 'Close navigation menu' : 'Open navigation menu');
    menuList.setAttribute('aria-hidden', String(mobile && !expanded));
    if (returnFocus) menuToggle.focus();
  };

  if (navbar && menuToggle && menuList) {
    setMobileMenu(false);
    menuToggle.addEventListener('click', () => {
      setMobileMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
    });
    navPills.forEach(pill => pill.addEventListener('click', () => setMobileMenu(false)));
    document.addEventListener('click', event => {
      if (!navbar.contains(event.target)) setMobileMenu(false);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMobileMenu(false, true);
      }
    });
    window.addEventListener('resize', () => setMobileMenu(false), { passive: true });
  }
  let navIndicator = navbar?.querySelector('.nav-indicator');
  let activePill = null;
  let navFrame = 0;
  let indicatorAnimation = null;

  if (navbar && navPills.length) {
    if (!navIndicator) {
      navIndicator = document.createElement('span');
      navIndicator.className = 'nav-indicator';
      navIndicator.setAttribute('aria-hidden', 'true');
      navbar.appendChild(navIndicator);
    }

    const positionIndicator = (pill, animate = true) => {
      if (!navbar || !navIndicator || !pill) return;
      const navRect = navbar.getBoundingClientRect();
      const pillRect = pill.getBoundingClientRect();
      const x = pillRect.left - navRect.left;
      const y = pillRect.top - navRect.top;
      const targetTransform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      const targetWidth = pillRect.width + 'px';
      const targetHeight = pillRect.height + 'px';
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (!animate || reduceMotion || !navIndicator.classList.contains('is-ready') ||
          typeof navIndicator.animate !== 'function') {
        if (indicatorAnimation) indicatorAnimation.cancel();
        indicatorAnimation = null;
        navIndicator.style.transform = targetTransform;
        navIndicator.style.width = targetWidth;
        navIndicator.style.height = targetHeight;
        navIndicator.classList.add('is-ready');
        return;
      }

      const computed = getComputedStyle(navIndicator);
      const from = {
        transform: computed.transform === 'none' ? targetTransform : computed.transform,
        width: computed.width,
        height: computed.height
      };
      if (indicatorAnimation) indicatorAnimation.cancel();

      navIndicator.style.transform = targetTransform;
      navIndicator.style.width = targetWidth;
      navIndicator.style.height = targetHeight;
      navIndicator.classList.add('is-ready');

      const currentAnimation = navIndicator.animate([
        from,
        { transform: targetTransform, width: targetWidth, height: targetHeight }
      ], {
        duration: 720,
        easing: 'cubic-bezier(.22, 1.28, .36, 1)',
        fill: 'both'
      });
      indicatorAnimation = currentAnimation;
      currentAnimation.onfinish = () => {
        if (indicatorAnimation !== currentAnimation) return;
        currentAnimation.cancel();
        indicatorAnimation = null;
      };
    };

    const setActiveNav = (pill) => {
      if (!pill || pill === activePill) return;
      activePill = pill;
      navPills.forEach(item => {
        const selected = item === pill;
        item.classList.toggle('active', selected);
        if (selected) item.setAttribute('aria-current', 'location');
        else item.removeAttribute('aria-current');
      });
      positionIndicator(pill, true);
    };

    navPills.forEach(pill => {
      pill.addEventListener('click', () => setActiveNav(pill));
    });

    const updateFromScroll = () => {
      navFrame = 0;
      const threshold = Math.max(120, navbar.getBoundingClientRect().bottom + 70);
      let currentSection = null;
      document.querySelectorAll('.section[id], .journey-section[id]').forEach(section => {
        if (section.getBoundingClientRect().top <= threshold) currentSection = section;
      });
      if (!currentSection) currentSection = document.querySelector('#hero');
      const match = navPills.find(pill => pill.getAttribute('href') === '#' + currentSection?.id);
      if (match) setActiveNav(match);
    };

    window.addEventListener('scroll', () => {
      if (!navFrame) navFrame = requestAnimationFrame(updateFromScroll);
    }, { passive: true });

    const realign = () => positionIndicator(
      activePill || navbar.querySelector('.nav-pill.active') || navPills[0],
      false
    );
    window.addEventListener('resize', realign, { passive: true });
    if (document.fonts?.ready) document.fonts.ready.then(realign);
    requestAnimationFrame(() => {
      setActiveNav(navbar.querySelector('.nav-pill.active') || navPills[0]);
      updateFromScroll();
    });
  }

    // Reversible scroll reveal: animate both when entering and leaving view.
  // Keeping targets observed allows the animation to replay on every visit,
  // whether the user scrolls down, scrolls back up, or revisits a section.
  const revealTargets = document.querySelectorAll(
    '.journey-year,.skills-box,.project-card,.contact-card,.section-header,.journey-header'
  );
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealTargets.forEach(node => node.classList.add('is-visible'));
  } else {
    const mobileReveal = window.matchMedia('(max-width: 700px)').matches;
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (mobileReveal) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        } else {
          entry.target.classList.toggle('is-visible', entry.isIntersecting);
        }
      });
    }, { threshold: mobileReveal ? 0.06 : 0.12, rootMargin: '0px 0px -5% 0px' });

    revealTargets.forEach((node, index) => {
      node.classList.add('reveal-on-scroll');
      node.style.setProperty('--reveal-delay', Math.min(index % 4, 3) * 65 + 'ms');
      revealObserver.observe(node);
    });
  }

  // Pointer position drives a restrained moving reflection on glass panels.
  const glassTargets = document.querySelectorAll('.glass-card,.skills-box,.project-card,.journey-card,.contact-card');
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    glassTargets.forEach(panel => {
      panel.addEventListener('pointermove', event => {
        const rect = panel.getBoundingClientRect();
        panel.style.setProperty('--glass-x', ((event.clientX - rect.left) / rect.width * 100) + '%');
        panel.style.setProperty('--glass-y', ((event.clientY - rect.top) / rect.height * 100) + '%');
      }, { passive: true });
    });
  }
});
