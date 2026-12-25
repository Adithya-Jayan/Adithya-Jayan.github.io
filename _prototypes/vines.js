// Two narrow, document-anchored beds. Finished growth is painted only once.
// Leaf and bloom shapes adapted from assets/js/vines.js.
(() => {
  const { PI, sin } = Math;
  const CFG = {leafGrowTime:1, bloomTime:1, nPetals:5};
  const wall = document.querySelector('#wall');
  const edges = [...wall.children];
  const play = document.querySelector('#play'), bloom = document.querySelector('#bloom');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let seed, ctx, plants, width, height, density, progress=0, timer=0, last;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const color = () => ({h:random(),s:random(),l:random()});

  function makePlant(k, base, live) {
    const scale = Math.min(1,width/60);
    const phase = random()*2*PI;
    const center = (width<55 ? .46 : .30 + random()*.34)*width;
    const start = k%2 ? height : 0;
    const direction = start ? -1 : 1;
    const length = height*(.48+.38*random());
    const point = d => ({
      x:center + width*(.15*sin(d/76+phase)+.064*sin(d/35+phase)),
      y:start+direction*d
    });
    const buds=[];
    for(let d=12; d<length; d+=scale*32+8){
      const flower=random()<.18;
      const angle=(buds.length%2 ? 1:-1)*(.56+random()*1.45);
      const pos=point(d);
      // Keep the full leaf silhouette inside the gutter.
      const room=angle>0 ? width-pos.x : pos.x;
      buds.push({point:pos, angle, color:color(), size:Math.min((22+random()*28)*scale,room*.96),
        at:d, paint:flower?paintFlower:paintLeaf});
    }
    return {point, length, base, live, buds, scale, tip:0, color:color(),
      stroke:'hsl('+(90+random()*34)+' 38% '+(24+random()*12)+'%)'};
  }

  function layout(force=false){
    const w=Math.min(205,Math.max(1,Math.floor(document.querySelector('header').getBoundingClientRect().left)-5));
    const h=wall.clientHeight;
    const ratio=Math.min(devicePixelRatio,2,8192/h);
    if(!force && width===w && height===h && ratio===density) return;
    width=w; height=h; density=ratio;
    seed=173;
    plants=[];
    for(const edge of edges){
      edge.style.width=width+'px';
      const [base,live]=[...edge.children].map(canvas=>{
        canvas.width=Math.ceil(width*density);
        canvas.height=Math.ceil(height*density);
        const layer=canvas.getContext('2d');
        layer.scale(density,density);
        return layer;
      });
      for(let i=0;i<(width<55?3:6);i++) plants.push(makePlant(i,base,live));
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
    play.textContent=progress===1?'Regrow':'Grow';
  }
  function tick(now){
    progress=Math.min(1,progress+Math.max(0,Math.min(50,now-last))/36000);
    last=now;
    draw();
    if(progress<1) timer=requestAnimationFrame(tick);
    else stop();
  }
  function finish(){
    progress=1;
    stop();
    draw();
    save('growth','1');
  }
  play.onclick=()=>{
    if(timer){
      stop();
      save('growth',String(progress));
      return;
    }
    if(progress===1){
      progress=0;
      layout(true);
    }
    // A return visit opens settled, unless the visitor explicitly paused.
    save('growth','1');
    last=performance.now();
    play.textContent='Pause';
    timer=requestAnimationFrame(tick);
  };
  bloom.onclick=finish;
  addEventListener('pagehide',()=>{if(timer)finish()});
  new ResizeObserver(()=>layout()).observe(wall);
  reduced.onchange=()=>{if(reduced.matches)finish()};
  const previous=read('growth');
  if(reduced.matches || location.search.includes('bloom')) progress=1;
  else if(previous!==null) progress=Number(previous);
  layout();
  if(progress===1) finish();
  else if(previous===null) play.click();
  else stop();
})();

