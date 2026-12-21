(() => {
  const get = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const root = document.documentElement;
  const theme = get('.theme');
  const store = (name, value) => { try { localStorage.setItem('sidharth.' + name, value) } catch {} };

  function setTheme(mode) {
    root.dataset.theme = mode;
    theme.title = 'Switch to ' + (mode === 'dark' ? 'light' : 'dark') + ' theme';
    theme.setAttribute('aria-label',theme.title);
    get('meta[name="theme-color"]').content = mode === 'dark' ? '#121315' : '#faf8f3';
  }
  setTheme(root.dataset.theme || 'light');
  theme.addEventListener('click', () => {
    setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    store('theme', root.dataset.theme);
  });

  const clock = get('#clock');
  const format = new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit',hour12:true,timeZone:'Asia/Kolkata'});
  function showTime(){
    const now = new Date();
    clock.dateTime = now.toISOString();
    clock.textContent = format.format(now) + ' IST';
    get('#year').textContent = Math.max(2026,now.getFullYear());
  }
  if (clock) {
    showTime();
    setInterval(showTime, 15000);
  } else {
    get('#year').textContent = Math.max(2026,new Date().getFullYear());
  }

  const menu = get('.menu');
  const menuLinks = get('#small-nav');
  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    menuLinks.hidden = !open;
  }
  menu.addEventListener('click', () => setMenu(menuLinks.hidden));
  document.addEventListener('click',e => {
    if (!menuLinks.hidden && !e.target.closest('.menu')) setMenu(false);
  });
  document.addEventListener('keydown',e => {
    if(e.key === 'Escape' && !menuLinks.hidden){ setMenu(false);menu.focus() }
  });
  matchMedia('(max-width:44rem)').addEventListener('change',()=>setMenu(false));

  if (root.dataset.page === 'certificates') return;
  const sections = ['home','projects','experience','activity','about'].map(id => document.getElementById(id));
  const links = all('nav a');
  const header = get("header");
  function highlight(){
    header.classList.toggle("scrolled", window.scrollY > 72);
    const active = (window.scrollY + window.innerHeight >= root.scrollHeight - 2)
      ? 'about'
      : sections.filter(s => s.getBoundingClientRect().top <= get('.bar').offsetHeight + 58).at(-1)?.id || 'home';
    for(const link of links) {
      if(link.hash === '#' + active) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  }
  let pending = false;
  function requestHighlight(){
    if(!pending) requestAnimationFrame(()=>{highlight();pending=false});
    pending = true;
  }
  window.addEventListener('scroll', requestHighlight, {passive:true});
  window.addEventListener('resize',requestHighlight);
  highlight();

  const projects = get('.projects');
  const toggles = all('.layout button');
  const gallery = get('.gallery');
  const dialog = get('#project-dialog');

  // The list is the canonical content. Grid buttons use the same artwork and copy.
  function openProject(project) {
    const heading = get('#dialog-name');
    heading.textContent = project.querySelector('strong').textContent;
    get('.dialog-body').replaceChildren(
      project.querySelector('.art').cloneNode(true),
      heading,
      project.querySelector('.detail').cloneNode(true)
    );
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  for (const project of all('.project')) {
    const button = document.createElement('button');
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-label', 'View ' + project.querySelector('strong').textContent);
    button.append(project.querySelector('.art').cloneNode(true), project.querySelector('.project-title').cloneNode(true));
    button.addEventListener('click', () => openProject(project));
    gallery.append(button);
  }
  get('.dismiss').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const b = dialog.getBoundingClientRect();
    if(event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b.bottom) dialog.close();
  });
  function setView(view) {
    projects.hidden = view === 'grid';
    gallery.hidden = !projects.hidden;
    for(const btn of toggles) btn.setAttribute('aria-pressed', String(btn.dataset.mode === view));
    requestHighlight();
  }
  try { if(localStorage.getItem('sidharth.layout') === 'grid') setView('grid') } catch {}
  for(const btn of toggles) btn.addEventListener('click', () => {
    setView(btn.dataset.mode);
    store('layout',btn.dataset.mode);
  });

  // When stopped, let all technologies wrap into view, including on narrow screens.
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const stack = get('#technologies');
  const toggle = get('.stack-toggle');
  let stopped = false;
  for (const track of all('.track')) {
    const repeat = track.firstElementChild.cloneNode(true);
    repeat.setAttribute('aria-hidden','true');
    track.append(repeat);
  }
  function syncStack() {
    toggle.hidden = !motion.matches;
    toggle.classList.toggle('stopped', stopped);
    stack.classList.toggle('moving', motion.matches && !stopped);
    toggle.title = stopped ? 'Resume animation' : 'Pause and show all technologies';
    toggle.setAttribute('aria-label',toggle.title);
    requestHighlight();
  }
  toggle.addEventListener('click', () => { stopped = !stopped; syncStack() });
  motion.addEventListener('change',syncStack);
  syncStack();

  if ('IntersectionObserver' in window) {
    const stackVisibility = new IntersectionObserver(([entry]) => {
      stack.classList.toggle('offscreen', !entry.isIntersecting);
    });
    stackVisibility.observe(stack);

    // Animate once at viewport entry. The underlying content stays usable without JS.
    const entrance = new IntersectionObserver(entries => {
      let order = 0;
      for (const {target,isIntersecting,boundingClientRect} of entries) {
        if (!isIntersecting) continue;
        entrance.unobserve(target);
        if (!motion.matches || boundingClientRect.top < 0 || target.matches(':focus-within')) continue;
        target.style.setProperty('--lag', Math.min(3,order++) * 55 + 'ms');
        target.classList.add('arrive');
        target.addEventListener('animationend', function finish(e) {
          if (e.target !== target || e.animationName !== 'rise-in') return;
          target.classList.remove('arrive');
          target.removeEventListener('animationend', finish);
        });
      }
    });
    for (const block of all('.block:not(.contact) .section-head, .project, .gallery button, .frame:not(.roles), .roles > div, .contact')) {
      entrance.observe(block);
    }
  }
  const copy = get('.copy');
  const status = get('.email-line [role="status"]');
  let cleared;
  copy.addEventListener('click',async()=>{
    const anchor = get('.email-line a');
    try {
      await navigator.clipboard.writeText(anchor.textContent);
      status.textContent = 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(anchor);
      const selection = window.getSelection();
      selection.removeAllRanges();selection.addRange(range);
      status.textContent = 'Email selected';
    }
    clearTimeout(cleared);
    cleared=setTimeout(()=>status.textContent='',2500);
  });
})();

// Keep the supplied wave anchored to the introduction on wide screens.
if (document.querySelector('.wave-viewport')) {
  const band = document.querySelector('.wave-viewport');
  const art = band.querySelector('.wave-plane');
  const observer = new ResizeObserver(([entry]) => {
    const {width, height} = entry.contentRect;
    art.style.setProperty('--wave-scale',Math.min(1,height * 1280 / (width * 620)));
  });
  observer.observe(band);
  const visibility = new IntersectionObserver(([entry]) => {
    for(const layer of art.querySelectorAll('.dh-wave-tide')){
      layer.style.animationPlayState=entry.isIntersecting?'running':'paused';
    }
  });
  visibility.observe(band);
}
