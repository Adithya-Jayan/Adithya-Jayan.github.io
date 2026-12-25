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
    theme.textContent = dark ? '☀' : '☾';
    theme.title = dark ? 'Switch to Garden light mode' : 'Switch to Cinema dark mode';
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

  if(find('#art')){
    const works = [
     ['Wonderful Canyon','v1760783579/Canyon_nlufsa.png','Sunlit cliffs above a green canyon'],
     ['Green Forest · CG Geek study','v1760783579/Forest_uzlhwu.jpg','Sunlight through a green forest'],
     ['Crossroads','v1760783580/Fracal-Crossroads_ksobmu.jpg','Swirling blue and copper fractal'],
     ['Snowy Road · tutorial study','v1760783587/Snowy-Road_xovbt6.png','Tracks curving through a snowy wood']
    ];
    let index=0;
    function show(i){
      index=(i+works.length)%works.length;
      try { sessionStorage.setItem('aj-art',index); } catch {}
      const [name,path,alt]=works[index];
      const base='https://res.cloudinary.com/dtml8icqh/image/upload/';
      find('#art').srcset=[800,1600].map(w=>base+'w_'+w+',q_auto,f_auto/'+path+' '+w+'w').join(', ');
      find('#art').src=base+'w_1600,q_auto,f_auto/'+path;
      find('#art').alt=alt;
      find('#title').textContent=name;
      find('#number').textContent='0'+(index+1)+' / 04';
    }
    find('#prev').onclick=()=>show(index-1);
    find('#next').onclick=()=>show(index+1);
    try {
      const saved = Number(sessionStorage.getItem('aj-art'));
      if(works[saved] && saved) show(saved);
    } catch {}
  }

  const dialog = find('dialog');
  if(!dialog) return;
  const items = [...document.querySelectorAll('.art-grid article')];
  let active = items;
  let current;
  const media = dialog.querySelector('.media');
  const filters = [...document.querySelectorAll('[data-filter]')];
  for(const btn of filters) btn.onclick = () => {
    const filter = btn.dataset.filter;
    for(const b of filters) b.setAttribute('aria-pressed',b === btn);
    for(const item of items) item.hidden = filter !== 'All' && !item.dataset.tags.split(' ').includes(filter);
    active = items.filter(item => !item.hidden);
    find('.filters [role=status]').textContent = active.length + (active.length===1?' work':' works');
  };
  if(!dialog.showModal) return;
  function display(index){
    current = (index + active.length) % active.length;
    const item = active[current];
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
  dialog.onkeydown = e => {
    if(active.length===1) return;
    if(e.key==='ArrowLeft') prev.click();
    if(e.key==='ArrowRight') next.click();
  };
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.onclose = () => media.replaceChildren();
})();
