(() => {
  const find = s => document.querySelector(s);
  const menu = find('#menu');
  const theme = find('#theme');
  const nav = find('#nav');
  function setMenu(open) {
    menu.setAttribute('aria-expanded',open);
    nav.classList.toggle('open',open);
  }
  menu.onclick = () => setMenu(menu.getAttribute('aria-expanded') !== 'true');
  document.addEventListener('click',e => {
    if(!menu.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown',e => {
    if(e.key === 'Escape' && nav.classList.contains('open')){
      setMenu(false);
      menu.focus();
    }
  });
  function updateTheme() {
    const dark = document.body.dataset.design === 'cinema';
    find('meta[name="theme-color"]').content = dark ? '#101e1c' : '#faf7ec';
    theme.textContent = dark ? '☀' : '☾';
    theme.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
    theme.setAttribute('aria-label',theme.title);
  }
  theme.onclick = () => {
    const mode = document.body.dataset.design === 'cinema' ? 'garden' : 'cinema';
    document.body.dataset.design = mode;
    try { localStorage.setItem('aj-theme',mode); } catch {}
    updateTheme();
  };
  addEventListener('pageshow', () => {
    try { document.body.dataset.design = localStorage.getItem('aj-theme') || 'cinema'; } catch {}
    updateTheme();
    setMenu(false);
  });
  updateTheme();
  document.body.classList.add('interactive');
  if(find('#print')) find('#print').onclick = () => window.print();

  // Lucky bee. Only the selected desktop visits load the animation styles.
  const desktop = matchMedia('(min-width: 769px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const bee = find('#bee');
  const toTop = find('#to-top');
  function updateTop(){
    const hidden = scrollY <= 400;
    if (toTop.hidden !== hidden) toTop.hidden = hidden;
  }
  toTop.onclick = () => {
    find('.brand').focus({preventScroll:true});
    window.scrollTo({top:0, behavior:reduced.matches ? 'instant' : 'smooth'});
  };
  addEventListener('scroll',updateTop,{passive:true});
  addEventListener('pageshow',updateTop);
  updateTop();
  const preview = ['localhost','127.0.0.1'].includes(location.hostname) &&
    new URLSearchParams(location.search).has('bee');
  if (desktop.matches && (preview || Math.random() < 0.01)) {
    const sheet = document.createElement('link');
    sheet.rel = 'stylesheet';
    sheet.href = bee.dataset.css;
    sheet.onload = () => {
      let flying = false;
      function update() {
        if (flying) return;
        const visible = desktop.matches && scrollY > 400;
        if (visible && bee.hidden) {
          bee.className = 'enter';
          bee.hidden = false;
        } else if (!visible && !bee.hidden) {
          bee.hidden = true;
        }
      }
      bee.onclick = () => {
        if (flying) return;
        flying = true;
        bee.className = 'fly';
        window.scrollTo({top:0, behavior:reduced.matches ? 'instant' : 'smooth'});
        setTimeout(() => {
          bee.hidden = true;
          flying = false;
          if (scrollY < 10) find('.brand').focus({preventScroll:true});
          update();
        }, reduced.matches ? 0 : 750);
      };
      desktop.addEventListener('change', update);
      addEventListener('scroll', update, {passive:true});
      addEventListener('pageshow', update);
      update();
    };
    document.head.append(sheet);
  }

  if(find('#art')){
    const works = [
     ['wonderful-canyon','Wonderful Canyon','v1760783579/Canyon_nlufsa.png','Sunlit cliffs above a green canyon'],
     ['green-forest','Green Forest · CG Geek study','v1760783579/Forest_uzlhwu.jpg','Sunlight through a green forest'],
     ['crossroads','Crossroads','v1760783580/Fracal-Crossroads_ksobmu.jpg','Swirling blue and copper fractal'],
     ['snowy-road','Snowy Road · tutorial study','v1760783587/Snowy-Road_xovbt6.png','Tracks curving through a snowy wood']
    ];
    // One backdrop per tab, stable on Back and when switching themes.
    let index = Math.floor(Math.random()*works.length);
    try {
      const saved = sessionStorage.getItem('aj-art');
      if(saved !== null && works[Number(saved)]) index = Number(saved);
      sessionStorage.setItem('aj-art',index);
    } catch {}
    const [slug,name,path,alt] = works[index];
    const base = 'https://res.cloudinary.com/dtml8icqh/image/upload/';
    find('.gallery-link').hash = slug;
    find('#title').textContent = name;
    find('#art').srcset = [800,1600].map(w=>base+'w_'+w+',q_auto,f_auto/'+path+' '+w+'w').join(', ');
    find('#art').src = base+'w_1600,q_auto,f_auto/'+path;
    find('#art').alt = alt;
  }

  const dialog = find('dialog');
  if(!dialog) return;
  const items = [...document.querySelectorAll('.art-grid article')];
  let active = items;
  let current;
  const media = dialog.querySelector('.media');
  const filters = [...document.querySelectorAll('[data-filter]')];
  function filterGallery(btn) {
    const filter = btn.dataset.filter;
    for(const b of filters) b.setAttribute('aria-pressed',b === btn);
    for(const item of items) item.hidden = filter !== 'All' && !item.dataset.tags.split(' ').includes(filter);
    active = items.filter(item => !item.hidden);
    find('.filters [role=status]').textContent = active.length + (active.length===1?' work':' works');
  }
  // Restore the filter on Back, keeping direct artwork links visible.
  function selectFilter(btn){
    filterGallery(btn);
    const url = new URL(location.href);
    url.hash = '';
    if (btn.dataset.filter==='All') url.searchParams.delete('filter');
    else url.searchParams.set('filter',btn.dataset.filter);
    history.replaceState(history.state,'',url);
  }
  for(const btn of filters) btn.onclick = () => selectFilter(btn);
  function restoreFilter(){
    const selected = new URL(location.href).searchParams.get('filter');
    const match = filters.find(b => b.dataset.filter===selected);
    filterGallery(match || filters[0]);
    const target = items.find(item => '#'+item.id === location.hash);
    if(target?.hidden) selectFilter(filters[0]);
    if(target && dialog.showModal){
      display(active.indexOf(target));
      if(!dialog.open) dialog.showModal();
    } else if(dialog.open) dialog.close();
  }
  restoreFilter();
  addEventListener('hashchange',restoreFilter);
  if(!dialog.showModal) return;
  function display(index){
    current = (index + active.length) % active.length;
    const item = active[current];
    const url = new URL(location.href);
    url.hash = item.id;
    history.replaceState(history.state,'',url);
    find('#art-position').textContent = (current+1)+' / '+active.length;
    const link = item.querySelector('a');
    const title = item.querySelector('h2').textContent;
    const video = link.dataset.video;
    const el = document.createElement(video ? 'iframe' : 'img');
    if(video){
      el.src = 'https://www.youtube-nocookie.com/embed/' + new URL(link.href).searchParams.get('v');
      el.title = title;
      el.allowFullscreen = true;
    } else {
      el.src = link.href;
      el.alt = link.querySelector('img').alt;
    }
    media.replaceChildren(el);
    find('#art-title').textContent = title;
    dialog.querySelector('.caption').replaceChildren(item.querySelector('.caption').cloneNode(true));
    dialog.querySelector('.under').href = link.href;
    dialog.querySelectorAll('.arrows button').forEach(b=>b.hidden=active.length===1);
  }
  for(const item of items) item.querySelector('a').onclick = e => {
    if(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    display(active.indexOf(item));
    dialog.showModal();
  };
  const [prev,next] = dialog.querySelectorAll('.arrows button');
  prev.onclick = () => display(current-1);
  next.onclick = () => display(current+1);
  let touch;
  media.addEventListener('touchstart',e => {
    touch = e.touches.length===1 ? e.touches[0] : null;
  },{passive:true});
  media.addEventListener('touchend',e => {
    if(!touch || active.length<2 || window.visualViewport?.scale>1) return;
    const dx = e.changedTouches[0].clientX-touch.clientX;
    const dy = e.changedTouches[0].clientY-touch.clientY;
    touch = null;
    if(Math.abs(dx)>60 && Math.abs(dx)>2*Math.abs(dy)) display(current+(dx<0?1:-1));
  },{passive:true});
  dialog.onkeydown = e => {
    if(active.length===1) return;
    if(e.key==='ArrowLeft') prev.click();
    if(e.key==='ArrowRight') next.click();
  };
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.onclose = () => {
    if(dialog.open) return;
    touch=null;
    media.replaceChildren();
    if(location.hash==='#'+active[current]?.id){
      history.replaceState(history.state,'',location.pathname+location.search);
      active[current].querySelector('a').focus();
    }
  };
})();
