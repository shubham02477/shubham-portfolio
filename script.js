const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =========================================================
   LOADER
========================================================= */

const loader = $('#loader');
const loaderPct = $('#loaderPct');

let progress = 0;

if (!reduceMotion) {
  const loaderTimer = setInterval(() => {
    progress = Math.min(100, progress + Math.floor(Math.random() * 9) + 4);

    if (loaderPct) {
      loaderPct.textContent = String(progress).padStart(2, '0') + '%';
    }

    if (progress >= 100) {
      clearInterval(loaderTimer);

      setTimeout(() => {
        loader?.classList.add('done');
      }, 360);
    }
  }, 75);
} else {
  loader?.classList.add('done');
}


/* =========================================================
   CUSTOM CURSOR
========================================================= */

const cursor = $('#cursor');

let mouseX = innerWidth / 2;
let mouseY = innerHeight / 2;
let curX = mouseX;
let curY = mouseY;

if (
  cursor &&
  !reduceMotion &&
  matchMedia('(pointer:fine)').matches
) {
  addEventListener('pointermove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  const follow = () => {
    curX += (mouseX - curX) * 0.2;
    curY += (mouseY - curY) * 0.2;

    cursor.style.transform =
      `translate3d(${curX}px,${curY}px,0) translate(-50%,-50%)`;

    requestAnimationFrame(follow);
  };

  follow();

  $$('a,button,.tilt,.skill-row,.stat-card').forEach((el) => {
    el.addEventListener('mouseenter', () => {
      cursor.classList.add('cursor-hover');
    });

    el.addEventListener('mouseleave', () => {
      cursor.classList.remove('cursor-hover');
    });
  });
}


/* =========================================================
   MAGNETIC BUTTONS
========================================================= */

if (!reduceMotion) {
  $$('.magnetic').forEach((el) => {
    const strength = Number(el.dataset.strength || 10);

    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();

      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);

      el.style.transform =
        `translate(${dx / strength}px,${dy / strength}px)`;
    });

    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  });
}


/* =========================================================
   TILT CARDS
========================================================= */

if (
  !reduceMotion &&
  matchMedia('(pointer:fine)').matches
) {
  $$('.tilt').forEach((card) => {
    const max = Number(card.dataset.tilt || 8);

    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();

      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;

      card.style.transform =
        `perspective(1100px)
         rotateX(${(-py * max).toFixed(2)}deg)
         rotateY(${(px * max).toFixed(2)}deg)
         translateY(-4px)`;
    });

    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
}


/* =========================================================
   MOBILE NAVIGATION
========================================================= */

const menuBtn = $('#menuBtn');
const drawer = $('#navDrawer');

const closeMenu = () => {
  drawer?.classList.remove('open');
  menuBtn?.classList.remove('open');

  menuBtn?.setAttribute('aria-expanded', 'false');
  drawer?.setAttribute('aria-hidden', 'true');

  document.body.classList.remove('menu-open');
};

menuBtn?.addEventListener('click', () => {
  const next = !drawer.classList.contains('open');

  if (next) {
    drawer.classList.add('open');
    menuBtn.classList.add('open');

    menuBtn.setAttribute('aria-expanded', 'true');
    drawer.setAttribute('aria-hidden', 'false');

    document.body.classList.add('menu-open');
  } else {
    closeMenu();
  }
});

$$('[data-nav]', drawer).forEach((a) => {
  a.addEventListener('click', () => {
    triggerPageWipe();

    setTimeout(() => {
      closeMenu();
    }, 120);
  });
});

$('.drawer-backdrop', drawer)?.addEventListener(
  'click',
  closeMenu
);

addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeMenu();
  }
});


/* =========================================================
   SECTION REVEAL
========================================================= */

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -6% 0px'
    }
  );

  $$('.reveal').forEach((el) => {
    observer.observe(el);
  });
} else {
  $$('.reveal').forEach((el) => {
    el.classList.add('visible');
  });
}


/* =========================================================
   HERO POINTER DEPTH
========================================================= */

const heroArt = $('#heroArt');

if (
  heroArt &&
  !reduceMotion &&
  matchMedia('(pointer:fine)').matches
) {
  addEventListener('pointermove', (e) => {
    const x = e.clientX / innerWidth - 0.5;
    const y = e.clientY / innerHeight - 0.5;

    heroArt.style.transform =
      `translate3d(${(x * 10).toFixed(2)}px,${(y * 8).toFixed(2)}px,0)`;

    heroArt
      .closest('.hero')
      ?.style.setProperty('--pointer-x', x.toFixed(3));
  });
}


/* =========================================================
   PROJECT HORIZONTAL SCROLLER
========================================================= */

const track = $('#projectTrack');
const progressBar = $('#projectProgress');

function updateProjectProgress() {
  if (!track || !progressBar) return;

  const max = track.scrollWidth - track.clientWidth;

  const pct =
    max > 0
      ? track.scrollLeft / max
      : 0;

  progressBar.style.width =
    `${18 + pct * 82}%`;
}

if (track) {
  track.addEventListener(
    'scroll',
    updateProjectProgress,
    { passive: true }
  );

  track.addEventListener(
    'wheel',
    (e) => {
      if (
        Math.abs(e.deltaY) > Math.abs(e.deltaX) &&
        track.scrollWidth > track.clientWidth
      ) {
        e.preventDefault();

        track.scrollLeft += e.deltaY * 0.8;
      }
    },
    { passive: false }
  );

  $('#projectPrev')?.addEventListener('click', () => {
    track.scrollBy({
      left: -track.clientWidth * 0.72,
      behavior: 'smooth'
    });
  });

  $('#projectNext')?.addEventListener('click', () => {
    track.scrollBy({
      left: track.clientWidth * 0.72,
      behavior: 'smooth'
    });
  });

  let dragging = false;
  let startX = 0;
  let startScroll = 0;

  track.addEventListener('pointerdown', (e) => {
    dragging = true;

    startX = e.clientX;
    startScroll = track.scrollLeft;

    track.setPointerCapture(e.pointerId);

    track.parentElement?.classList.add('dragging');
  });

  track.addEventListener('pointermove', (e) => {
    if (!dragging) return;

    track.scrollLeft =
      startScroll - (e.clientX - startX) * 1.15;
  });

  const stopDragging = () => {
    dragging = false;
    track.parentElement?.classList.remove('dragging');
  };

  track.addEventListener('pointerup', stopDragging);
  track.addEventListener('pointercancel', stopDragging);
  track.addEventListener('pointerleave', () => {
    if (dragging) stopDragging();
  });

  updateProjectProgress();
}


/* =========================================================
   PAGE WIPE
========================================================= */

function triggerPageWipe() {
  if (reduceMotion) return;

  const wipe = $('#pageWipe');

  if (!wipe) return;

  wipe.classList.add('active');

  setTimeout(() => {
    wipe.classList.remove('active');
  }, 760);
}


/* =========================================================
   SMOOTH ANCHOR NAVIGATION
========================================================= */

$$('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');

    if (!id || id === '#') return;

    const target = $(id);

    if (!target) return;

    e.preventDefault();

    triggerPageWipe();

    setTimeout(() => {
      target.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth'
      });
    }, 120);
  });
});


/* =========================================================
   PROJECT IMAGE PARALLAX
========================================================= */

if (!reduceMotion) {
  const projectImages = $$('.project-visual');

  const updateProjectImageDepth = () => {
    projectImages.forEach((image) => {
      const bounds = image.getBoundingClientRect();

      const offset =
        (innerHeight / 2 -
          (bounds.top + bounds.height / 2)) *
        0.045;

      image.style.backgroundPosition =
        `center calc(50% + ${offset.toFixed(1)}px)`;
    });
  };

  addEventListener(
    'scroll',
    updateProjectImageDepth,
    { passive: true }
  );

  addEventListener(
    'resize',
    updateProjectImageDepth
  );

  updateProjectImageDepth();
}


/* =========================================================
   CONTACT FORM
========================================================= */

$('#contactForm')?.addEventListener(
  'submit',
  async (e) => {
    e.preventDefault();

    const form = e.currentTarget;
    const button = form.querySelector('button');
    const status = $('#formStatus');

    const data = Object.fromEntries(
      new FormData(form).entries()
    );

    button.disabled = true;

    if (status) {
      status.textContent =
        'Sending your message...';
    }

    try {
      const response = await fetch(
        '/api/contact',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(data)
        }
      );

      if (!response.ok) {
        throw new Error('Request failed');
      }

      form.reset();

      if (status) {
        status.textContent =
          'Message received. Thanks — I will get back to you soon.';
      }
    } catch {
      const subject =
        encodeURIComponent(
          `Portfolio enquiry from ${data.name}`
        );

      const body =
        encodeURIComponent(
          `Name: ${data.name}\nEmail: ${data.email}\n\n${data.message}`
        );

      window.location.href =
        `mailto:shubham151207@gmail.com?subject=${subject}&body=${body}`;

      if (status) {
        status.textContent =
          'Opening your email app...';
      }
    } finally {
      button.disabled = false;
    }
  }
);


/* =========================================================
   OPTIONAL PROJECT IMAGES
========================================================= */

function applyOptionalImages() {
  $$('[data-default-image]').forEach((el) => {
    const src = el.dataset.defaultImage;

    if (!src) return;

    el.style.backgroundImage =
      `url("${src}")`;

    el.style.backgroundSize = 'cover';
    el.style.backgroundPosition = 'center';

    el.classList.add('has-image');

    const img = new Image();

    img.onerror = () => {
      el.style.backgroundImage = '';
      el.classList.remove('has-image');
    };

    img.src = src;
  });
}

applyOptionalImages();


/* =========================================================
   TWO-SLIDE HERO
========================================================= */

const scrollHero = $('.scroll-hero');
const heroSlide = $('#heroSkillSlide');
const diagramStage = $('.diagram-stage', heroSlide);
const roleNodes = $$('.diagram-node', heroSlide);

const coreRole = $('#coreRole');
const coreCopy = $('#coreCopy');
const diagramCount = $('#diagramCount');

let activeRole = 0;

function setHeroProgress() {
  if (!scrollHero) return;

  const rect =
    scrollHero.getBoundingClientRect();

  const travel =
    Math.max(
      1,
      scrollHero.offsetHeight - innerHeight
    );

  const p =
    Math.max(
      0,
      Math.min(
        1,
        -rect.top / travel
      )
    );

  scrollHero.style.setProperty(
    '--hero-progress',
    p.toFixed(4)
  );

  heroSlide?.classList.toggle(
    'is-interactive',
    p > 0.16
  );
}

function selectRole(index) {
  if (!roleNodes.length) return;

  activeRole =
    (index + roleNodes.length) %
    roleNodes.length;

  roleNodes.forEach((node, i) => {
    node.classList.toggle(
      'active',
      i === activeRole
    );
  });

  const node =
    roleNodes[activeRole];

  if (coreRole) {
    coreRole.textContent =
      node.dataset.role || '';
  }

  if (coreCopy) {
    coreCopy.textContent =
      node.dataset.copy || '';
  }

  if (diagramCount) {
    diagramCount.textContent =
      String(activeRole + 1).padStart(2, '0') +
      ' / ' +
      String(roleNodes.length).padStart(2, '0');
  }

  diagramStage?.setAttribute(
    'data-active',
    String(activeRole)
  );
}

roleNodes.forEach((node, i) => {
  node.addEventListener('click', () => {
    selectRole(i);
  });
});

$('#diagramPrev', heroSlide)?.addEventListener(
  'click',
  () => {
    selectRole(activeRole - 1);
  }
);

$('#diagramNext', heroSlide)?.addEventListener(
  'click',
  () => {
    selectRole(activeRole + 1);
  }
);

if (scrollHero) {
  addEventListener(
    'scroll',
    setHeroProgress,
    { passive: true }
  );

  addEventListener(
    'resize',
    setHeroProgress
  );

  selectRole(0);

  requestAnimationFrame(
    setHeroProgress
  );
}


/* =========================================================
   PROFILE IMAGE INTERACTION
========================================================= */

const coreImage =
  $('.core-image', diagramStage);

let isImageInteractive = false;

function setImageInteractive(active) {
  isImageInteractive = active;

  diagramStage?.classList.toggle(
    'is-interactive',
    active
  );
}

if (coreImage) {

  /*
    Desktop:
    Hover profile image to activate
    the role/laser interaction.
  */

  if (
    matchMedia('(pointer:fine)').matches &&
    !reduceMotion
  ) {
    coreImage.addEventListener(
      'mouseenter',
      () => {
        setImageInteractive(true);
      }
    );

    coreImage.addEventListener(
      'mouseleave',
      () => {
        setImageInteractive(false);
      }
    );
  }

  /*
    Mobile / touch:
    Tap image to toggle interaction.
  */

  coreImage.addEventListener(
    'click',
    (e) => {
      e.stopPropagation();

      setImageInteractive(
        !isImageInteractive
      );
    }
  );

  /*
    Close interaction when clicking outside.
  */

  addEventListener('click', (e) => {
    if (
      isImageInteractive &&
      !coreImage.contains(e.target) &&
      !roleNodes.some(
        (node) => node.contains(e.target)
      )
    ) {
      setImageInteractive(false);
    }
  });
}
/* =========================================================
   RESUME BOOK — HOVER OPEN
========================================================= */

const resumeBook = document.querySelector('.resume-book');

if (resumeBook) {
  resumeBook.addEventListener('mouseenter', () => {
    resumeBook.classList.add('book-open');
  });

  resumeBook.addEventListener('mouseleave', () => {
    resumeBook.classList.remove('book-open');
  });
}


/* =========================================================
   FINAL INITIALIZATION
========================================================= */

window.addEventListener('load', () => {
  document.documentElement.classList.add(
    'page-ready'
  );

  setTimeout(() => {
    loader?.classList.add('done');
  }, 1200);
});