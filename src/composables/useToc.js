import { ref, nextTick, onMounted, onUnmounted } from 'vue';

export function useToc(containerRef) {
  const tocItems = ref([]);
  const activeId = ref('');
  const NAV_OFFSET = 96;

  let io = null;

  function slugify(text, index, usedIds) {
    const base = (text || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^\p{L}\p{N}-]+/gu, '') // Keep Unicode characters (Chinese/Japanese/Korean) and numbers
      .replace(/-{2,}/g, '-')
      .replace(/^-+|-+$/g, '');
    const slug = base || `heading-${index}`;
    let unique = slug;
    let n = 1;
    while (usedIds.has(unique)) {
      unique = `${slug}-${n++}`;
    }
    usedIds.add(unique);
    return unique;
  }

  function computeCurrentId() {
    if (!tocItems.value.length) return '';
    let current = tocItems.value[0].id;
    for (const item of tocItems.value) {
      if (item.el) {
        const rect = item.el.getBoundingClientRect();
        if (rect.top - NAV_OFFSET <= 4) {
          current = item.id;
        } else {
          break;
        }
      }
    }
    // Force highlight last item when scrolled to bottom of page
    if (
      window.innerHeight + window.scrollY >=
      (document.documentElement.scrollHeight || document.body.scrollHeight) - 10
    ) {
      current = tocItems.value[tocItems.value.length - 1].id;
    }
    return current;
  }

  function updateActive() {
    activeId.value = computeCurrentId();
  }

  function buildToc() {
    if (io) {
      io.disconnect();
      io = null;
    }

    const container = containerRef.value;
    if (!container) {
      tocItems.value = [];
      activeId.value = '';
      return;
    }

    const headingEls = Array.from(container.querySelectorAll('h2, h3')).filter((h) => {
      const parent = h.parentElement;
      return parent === container || (parent && parent.parentElement === container);
    });

    if (headingEls.length < 2) {
      tocItems.value = [];
      activeId.value = '';
      return;
    }

    const usedIds = new Set();
    headingEls.forEach((h) => {
      if (h.id) usedIds.add(h.id);
    });

    headingEls.forEach((h, i) => {
      if (!h.id) {
        h.id = slugify(h.textContent, i, usedIds);
      }
      h.style.scrollMarginTop = `${NAV_OFFSET}px`;
    });

    tocItems.value = headingEls.map((h) => ({
      id: h.id,
      text: h.textContent.trim(),
      level: h.tagName === 'H2' ? 2 : 3,
      el: h,
    }));

    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(updateActive, {
        rootMargin: `-${NAV_OFFSET}px 0px -70% 0px`,
        threshold: 0,
      });
      headingEls.forEach((h) => io.observe(h));
    }

    updateActive();
  }

  function smoothJump(id) {
    if (!id) return;
    const targetEl = document.getElementById(id);
    if (!targetEl) return;

    // Auto-open parent details if target is inside details
    const details = targetEl.tagName === 'DETAILS' ? targetEl : targetEl.closest('details');
    if (details) {
      details.open = true;
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    targetEl.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    });

    history.replaceState(null, '', `#${id}`);
    activeId.value = id;
  }

  function handleAnchorAutoExpand() {
    const hash = window.location.hash;
    if (!hash) return;
    const id = hash.slice(1);
    if (!id) return;
    const target = document.getElementById(id);
    if (target) {
      const details = target.tagName === 'DETAILS' ? target : target.closest('details');
      if (details) {
        details.open = true;
        setTimeout(() => {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 150);
      }
    }
  }

  function handleDocumentClick(e) {
    const a = e.target.closest('a');
    if (a) {
      const href = a.getAttribute('href') || '';
      if (href.startsWith('#')) {
        const id = href.slice(1);
        const target = document.getElementById(id);
        if (target) {
          const details = target.tagName === 'DETAILS' ? target : target.closest('details');
          if (details) {
            details.open = true;
          }
        }
      }
    }
  }

  function refresh() {
    nextTick(() => {
      buildToc();
      handleAnchorAutoExpand();
    });
  }

  onMounted(() => {
    window.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', updateActive);
    document.addEventListener('click', handleDocumentClick);

    refresh();
  });

  onUnmounted(() => {
    window.removeEventListener('scroll', updateActive);
    window.removeEventListener('resize', updateActive);
    document.removeEventListener('click', handleDocumentClick);

    if (io) {
      io.disconnect();
      io = null;
    }
  });

  return {
    tocItems,
    activeId,
    smoothJump,
    refresh,
  };
}
