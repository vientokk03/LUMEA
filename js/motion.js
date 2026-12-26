// 부드러운 스크롤(ScrollSmoother), 등장 애니메이션, 패럴랙스.
// '동작 줄이기' 설정이거나 GSAP을 불러오지 못하면 아무것도 하지 않고 기본 페이지로 보입니다.
(function () {
  if (!window.gsap || !window.ScrollTrigger || !window.ScrollSmoother) return;
  gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

  // 조절값
  var SMOOTH = 1.1;          // 스크롤이 따라오는 시간(초). 클수록 더 느긋함
  var REVEAL_Y = 22;         // 등장할 때 올라오는 거리(px)
  var HERO_DEPTH = 0.22;     // 첫 화면 이미지 패럴랙스 강도

  var REVEAL = [
    '.video-frame', '.feature', '.section-title-center', '.tile',
    '#why .split-col > *', '.diagram', '.solution-copy > *',
    '.texture-figure', '.stack > h2', '.stack > p', '.spec-row',
    '.card', '.ingredient-notes', '#trust .split-col > *',
    '#buy .split-col', '.buy-copy > h2', '.buy-copy > p', '.buy-copy > .btn',
    '.faq-title', '.faq-item', '.info-col'
  ].join(',');

  var root = document.documentElement;
  var smoother = null;
  var mm = gsap.matchMedia();

  mm.add({
    motion: '(prefers-reduced-motion: no-preference)',
    short: '(max-height: 700px)',
    wide: '(min-width: 901px)'
  }, function (context) {
    var when = context.conditions;
    if (!when.motion) return;

    var content = document.getElementById('smooth-content');
    var bar = document.querySelector('.buy-bar');
    var barHome = bar.nextSibling;

    root.classList.add('smooth');
    if (when.short) {
      content.appendChild(bar);            // 낮은 화면: 기존처럼 페이지 맨 끝에 배치
    } else {
      root.classList.add('bar-fixed');     // 그 외: 화면 아래 고정
      root.style.setProperty('--bar-h', bar.offsetHeight + 'px');
    }

    smoother = ScrollSmoother.create({
      wrapper: '#smooth-wrapper',
      content: content,
      smooth: SMOOTH,
      onFocusIn: function (self, e) { return e.target.tagName !== 'SECTION'; }
    });

    // 1) 첫 화면 문구
    if (window.scrollY < 80) {
      gsap.from('.hero-copy > *', {
        opacity: 0, y: 18, duration: 0.9, stagger: 0.1,
        ease: 'power2.out', clearProps: 'opacity,transform'
      });
    }

    // 2) 스크롤에 맞춘 등장 (한 번만)
    function show(items) {
      gsap.to(items, {
        opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: 'power2.out',
        overwrite: true, clearProps: 'opacity,transform'
      });
    }
    gsap.set(REVEAL, { opacity: 0, y: REVEAL_Y });
    ScrollTrigger.batch(REVEAL, { start: 'top 92%', once: true, onEnter: show });

    // 키보드로 아직 숨은 요소에 도달하면 바로 보여 줌
    function onFocus(e) {
      var item = e.target.closest(REVEAL);
      if (item) gsap.set(item, { opacity: 1, y: 0, clearProps: 'opacity,transform' });
    }
    document.addEventListener('focusin', onFocus);

    // 3) 각질층 그림: 벽돌이 차례로 쌓이고, 수분 화살표가 은은하게 떠오름
    gsap.from('.bricks .brick', {
      opacity: 0, scale: 0.85, duration: 0.5, stagger: 0.035, ease: 'power2.out',
      scrollTrigger: { trigger: '.bricks', start: 'top 85%', once: true }
    });
    gsap.to('.diagram-arrows span', {
      y: -7, opacity: 0.35, duration: 1.4, stagger: 0.25,
      repeat: -1, yoyo: true, ease: 'sine.inOut',
      scrollTrigger: { trigger: '.diagram', toggleActions: 'play pause resume pause' }
    });

    // 4) 패럴랙스
    function drift(target, trigger, from, to) {
      gsap.fromTo(target, from, Object.assign({
        ease: 'none',
        scrollTrigger: { trigger: trigger, start: 'top bottom', end: 'bottom top', scrub: true }
      }, to));
    }
    if (when.wide) {
      var hero = document.querySelector('.hero');
      gsap.to('.hero-img', {
        y: function () { return hero.offsetHeight * HERO_DEPTH; },
        ease: 'none',
        scrollTrigger: {
          trigger: hero, start: 'top top', end: 'bottom top',
          scrub: true, invalidateOnRefresh: true
        }
      });
    }
    drift('.solution-media img', '.solution-media', { yPercent: -3, scale: 1.08 }, { yPercent: 3, scale: 1.08 });
    gsap.utils.toArray('.parallax-frame').forEach(function (frame) {
      drift(frame.querySelector('img'), frame, { yPercent: -4, scale: 1.09 }, { yPercent: 4, scale: 1.09 });
    });
    gsap.utils.toArray('.card-visual').forEach(function (visual, i) {
      var d = 12 + i * 4;
      drift(visual.querySelector('svg'), visual, { y: d }, { y: -d });
    });

    // 화면 조건이 바뀌면 원래 상태로 되돌림 (GSAP 효과는 자동으로 해제됨)
    return function () {
      document.removeEventListener('focusin', onFocus);
      root.classList.remove('smooth', 'bar-fixed');
      document.body.insertBefore(bar, barHome);
      smoother = null;
    };
  });

  // 메뉴·버튼의 페이지 내 이동
  function goTo(hash, animate) {
    var target = hash.length > 1 && document.getElementById(hash.slice(1));
    if (!smoother || !target) return false;
    var y = hash === '#home' ? 0 : smoother.offset(target, 'top 16px');
    smoother.scrollTo(Math.min(y, ScrollTrigger.maxScroll(window)), animate);
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    return true;
  }

  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href^="#"]');
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var hash = link.getAttribute('href');
    if (!goTo(hash, true)) return;
    e.preventDefault();
    if (location.hash !== hash) history.pushState(null, '', hash);
  });
  window.addEventListener('popstate', function () { goTo(location.hash || '#home', true); });

  // 이미지·글꼴이 로드되거나 FAQ가 열리면 위치 다시 계산
  window.addEventListener('load', function () {
    ScrollTrigger.refresh();
    if (location.hash) goTo(location.hash, false);
  });
  if (document.fonts) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  document.querySelectorAll('details').forEach(function (d) {
    d.addEventListener('toggle', function () { ScrollTrigger.refresh(); });
  });
})();
