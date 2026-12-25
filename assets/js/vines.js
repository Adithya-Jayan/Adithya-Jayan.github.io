// Two narrow, document-anchored beds. Finished growth is painted only once.
// Leaf and bloom shapes adapted from assets/js/vines.js.
(() => {
  const { PI, sin } = Math;
  const CFG = {leafGrowTime:1, bloomTime:1, nPetals:5};
  const wall = document.querySelector('#wall');
  const edges = [...wall.children];
  const play = document.querySelector('#play');
  function save(key,value){
    try { sessionStorage.setItem('aj-'+key,value); } catch {}
  }
  function read(key){
    try { return sessionStorage.getItem('aj-'+key); } catch { return null; }
  }
  const wide = matchMedia('(min-width: 821px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let seed, ctx, plants, width, height, density, progress=0, timer=0, last;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const color = () => ({h:random(),s:random(),l:random()});

  // The right canvas is mirrored, so negative x is outside either page edge.
  const maxLength = 1560;
  function makePlant(base, live, origin, direction, fromTop=false) {
    const scale = Math.min(1,width/60);
    const phase = random()*2*PI;
    const center = (width<55 ? .46 : .30 + random()*.34)*width;
    const length = maxLength*(.76+.24*random());
    const bend = Math.min(length*.25, 100+width*1.5);
    const point = d => {
      // The top root enters vertically. All stems exit through the side.
      const t = Math.min(1, fromTop ? 1 : d/bend, (length-d)/bend);
      const inset = t*t*(3-2*t);
      const x = center + width*(.15*sin(d/76+phase)+.064*sin(d/35+phase));
      return {x:-6+(x+6)*inset, y:origin+direction*d};
    };
    const buds=[];
    for(let d=12; d<length; d+=scale*32+8){
      const flower=random()<.18;
      const angle=(buds.length%2 ? 1:-1)*(.56+random()*1.45);
      const pos=point(d);
      if(pos.x<5*scale) continue;
      // Keep the full leaf silhouette inside the gutter.
      const room=angle>0 ? width-pos.x : pos.x;
      buds.push({point:pos, angle, color:color(), size:Math.min((22+random()*28)*scale,room*.96),
        at:d, paint:flower?paintFlower:paintLeaf});
    }
    return {point, length, base, live, buds, scale, tip:0, color:color(),
      stroke:'hsl('+(90+random()*34)+' 38% '+(24+random()*12)+'%)'};
  }

  function layout(force=false){
    if(!wide.matches) return;
    const w=Math.min(205,Math.max(1,Math.floor(document.querySelector('header').getBoundingClientRect().left)-5));
    // Keep the existing drawing when a filter or theme shortens the page.
    // The wall clips the canvas without scaling it.
    const h=Math.max(width===w ? height : 0, Math.ceil(wall.clientHeight/1024)*1024);
    const ratio=Math.min(devicePixelRatio,2,8192/h);
    if(!force && width===w && height===h && ratio===density) return;
    width=w; height=h; density=ratio;

    plants=[];
    for(const [side,edge] of edges.entries()){
      edge.style.width=width+'px';
      edge.style.height=height+'px';
      const [base,live]=[...edge.children].map(canvas=>{
        canvas.width=Math.ceil(width*density);
        canvas.height=Math.ceil(height*density);
        const layer=canvas.getContext('2d');
        layer.scale(density,density);
        return layer;
      });
      // Stagger roots independently of canvas allocation and page length.
      // Include offscreen roots whose stems can cross the top or bottom.
      const spacing=width<55 ? 600 : 330;
      for(let slot=-Math.ceil(maxLength/spacing);slot*spacing<height;slot++){
        seed=173 + 719*side + (slot+10)*7919;
        const start=(slot+.12+.55*random())*spacing;
        const up=slot%2!==0;
        if(side===0 && slot===0){
          plants.push(makePlant(base,live,-1,1,true));
        } else {
          plants.push(makePlant(base,live,start+(up?maxLength:0),up?-1:1));
        }
      }
    }
    draw();
  }

  function draw(){
    for(const layer of new Set(plants.map(v=>v.live))) layer.clearRect(0,0,width,height);
    for(const v of plants){
      const distance=progress*(v.length+100);
      const tip=Math.min(distance,v.length);
      if(tip>v.tip){
        ctx=v.base;
        ctx.strokeStyle=v.stroke;
        ctx.lineCap='round';
        ctx.lineWidth=1+2*v.scale;
        ctx.beginPath();
        const from=v.point(v.tip);
        ctx.moveTo(from.x,from.y);
        // Subpixel tips on every frame, even when traveling less than one pixel.
        while(v.tip<tip){
          v.tip=Math.min(v.tip+2,tip);
          const pt=v.point(v.tip);
          ctx.lineTo(pt.x,pt.y);
        }
        ctx.stroke();
      }
      for(const bud of v.buds){
        if(bud.at>=distance) break;
        if(bud.age===1) continue;
        bud.age=Math.min(1,(distance-bud.at)/100);
        ctx=bud.age===1?v.base:v.live;
        bud.paint(bud,v);
      }
    }
  }
  function paintLeaf(leaf, v) {
    var rawT     = leaf.age / CFG.leafGrowTime;
    var maturity = 1 - Math.pow(1 - rawT, 3);
    var sz = leaf.size * maturity;
    if (sz < 0.5) return;
    var h  = 88  + (v.color.h + leaf.color.h) * 0.5 * 50;
    var s  = 38  + leaf.color.s * 30;
    var lv = 24  + leaf.color.l * 26;

    ctx.save();
    ctx.translate(leaf.point.x, leaf.point.y);
    ctx.rotate(leaf.angle);

    ctx.fillStyle     = 'hsl(' + h + ',' + s + '%,' + lv + '%)';

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-sz * 0.42, -sz * 0.28, -sz * 0.14, -sz * 0.92, 0, -sz);
    ctx.bezierCurveTo( sz * 0.14, -sz * 0.92,  sz * 0.42, -sz * 0.28, 0,  0);
    ctx.closePath();
    ctx.fill();

    /* Midrib vein */
    ctx.strokeStyle = 'hsl(' + h + ',' + s + '%,' + (lv - 7) + '%)';
    ctx.lineWidth   = 0.55;
    ctx.beginPath();
    ctx.moveTo(0, -1);
    ctx.lineTo(0, -sz * 0.82);
    ctx.stroke();

    ctx.restore();
  }

  function paintFlower(f, v) {
    var maturity = Math.min(f.age / CFG.bloomTime, 1);
    ctx.save();
    ctx.translate(f.point.x, f.point.y);
    ctx.scale(maturity * v.scale, maturity * v.scale);
    ctx.rotate(f.angle);
    var h  = ((v.color.h + f.color.h) * 0.5) * 360;
    var s  = 50 + f.color.s * 38;
    var lv = 60 + f.color.l * 24;
    var sigma = (0.2 + 0.8 * maturity) * 2 * PI / CFG.nPetals;



    for (var j = 0; j < CFG.nPetals; j++) {
      ctx.save();
      ctx.rotate(j * sigma);
      ctx.fillStyle   = 'hsl(' + (h + j * 20) + ',' + s + '%,' + lv + '%)';
      ctx.beginPath();
      ctx.bezierCurveTo(maturity * (-5), 1 + maturity * 4,
                        maturity * (-2), 3 + maturity * 9,
                        0,              3 + maturity * 9);
      ctx.bezierCurveTo(maturity * 2,   3 + maturity * 9,
                        maturity * 5,   1 + maturity * 4,
                        0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    /* Centre pip */
    ctx.beginPath();
    ctx.arc(0, 0, 1.5 + maturity * 2, 0, 2 * PI);
    ctx.fillStyle   = 'hsl(' + (h + 50) + ',88%,' + (lv + 8) + '%)';
    ctx.fill();

    ctx.restore();

  }
  function stop(){
    cancelAnimationFrame(timer);
    timer=0;
    play.textContent=progress===1?'Regrow vines':'Resume vines';
  }
  function tick(now){
    progress=Math.min(1,progress+Math.max(0,Math.min(50,now-last))/36000);
    last=now;
    draw();
    if(progress<1) timer=requestAnimationFrame(tick);
    else { stop(); remember(); }
  }
  // Only save at transitions, never on each animation frame.
  function remember(){
    save('vines-v2',JSON.stringify({progress,running:!!timer}));
  }
  function start(){
    last=performance.now();
    play.textContent='Pause vines';
    timer=requestAnimationFrame(tick);
  }
  function restore(){
    if(!wide.matches) return;
    let state;
    try { state=JSON.parse(read('vines-v2')); } catch {}
    progress=reduced.matches ? 1 : (state?.progress ?? 0);
    stop();
    layout(true);
    if(progress<1 && (state?.running ?? true)) start();
  }
  play.onclick=()=>{
    if(timer) stop();
    else {
      if(progress===1){
        progress=0;
        layout(true);
      }
      start();
    }
    remember();
  };

  function suspend(){
    remember();
    stop();
  }
  wide.onchange=()=>wide.matches ? restore() : suspend();
  addEventListener('pagehide',()=>{
    if(wide.matches) suspend();
  });
  addEventListener('pageshow',event=>{
    if(event.persisted) restore();
  });
  if(window.ResizeObserver) new ResizeObserver(()=>layout()).observe(wall);
  else addEventListener('resize',()=>layout());
  reduced.onchange=()=>{
    if(wide.matches && reduced.matches){
      progress=1;
      stop();
      draw();
      remember();
    }
  };
  restore();
})();
