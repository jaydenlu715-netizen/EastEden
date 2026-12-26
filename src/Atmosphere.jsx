import React,{useEffect,useRef} from 'react';
import {clouds,tile,texture} from './clouds';
import {shoreGrid,waves} from './waves';
import {flock} from './flock';

const clamp=x=>Math.min(1,Math.max(0,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const hash=i=>((Math.imul(i,2654435761)>>>0)/4294967296);
const stops=[[0,'--deep',.52,'--blue',1,'--pale'],[0,'--pale',.32,'--blue',.59,'--deep',1,'--blue'],[0,'--blue',.52,'--deep',1,'--blue']];

// Pair glyphs by horizontal rank to keep the fall legible. When the two
// densities differ, extra paths split off or merge during flight only.
function pair(from,to,w){
  const byX=(a,b)=>a.x-b.x||a.y-b.y;
  from.sort(byX);to.sort(byX);
  // Only half the correspondence paths travel. The remaining endpoint
  // glyphs fade in place so each resting scene keeps its full detail.
  const size=Math.max(from.length,to.length),moving=[],outgoing=[],incoming=[];
  const transition={moving,outgoing,incoming};
  if(!from.length||!to.length)return transition;
  let lastA=-1,lastB=-1;
  for(let i=0;i<size;i++){
    const ai=Math.floor(i*from.length/size),bi=Math.floor(i*to.length/size);
    const a=from[ai],b=to[bi];
    if(i%2===0){
      const noise=hash(i+17);
      moving.push({a,b,split:ai===lastA,merge:bi===lastB,
        delay:.41*noise+.075*Math.sin(a.x/w*9),bend:(hash(i*59+417)-.5)*Math.min(230,w*.28)});
    }else{
      if(ai!==lastA)outgoing.push(a);
      if(bi!==lastB)incoming.push(b);
    }
    lastA=ai;lastB=bi;
  }
  return transition;
}

export default function Atmosphere({destinations}){
  const ref=useRef(null);
  useEffect(()=>{
    const canvas=ref.current,ctx=canvas.getContext('2d');
    const sections=['top','categories','publications'].map(id=>document.getElementById(id));
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    let disposed=false,frame,geometry,atlas,unit,grid,maps,sky,pass,last=-1;
    let w,h,clock=[0,0,0],colors,scroll=scrollY;
    function resize(){
      if(disposed)return;
      w=canvas.clientWidth;h=canvas.clientHeight;
      const dpr=Math.min(devicePixelRatio||1,2);
      canvas.width=w*dpr;canvas.height=h*dpr;
      ctx.setTransform(dpr,0,0,dpr,0,0);
      geometry=sections.map(s=>({top:s.getBoundingClientRect().top+scrollY,h:s.offsetHeight}));
      const font=Math.min(27,Math.max(13,w/78,geometry[0].h/64));
      sky={w,h:geometry[0].h,font,dx:font*.73,dy:font*.96};
      ({atlas,unit}=tile(Math.max(21,font),dpr));
      grid=shoreGrid(w,geometry[1].h);
      const css=getComputedStyle(document.documentElement);
      colors=stops.map(row=>row.map(v=>typeof v==='string'?css.getPropertyValue(v).trim():v));
      pass=null;
      start();
    }
    function points(i){
      if(i===0)return maps?clouds(maps,destinations,sky,clock[0]):[];
      return i===1?waves(grid,clock[1]):flock(w,geometry[2].h,clock[2]);
    }
    function glyph(x,y,n,size,alpha){
      if(y< -size||y>h+size||x< -size||x>w+size||alpha<.015)return;
      ctx.globalAlpha=alpha;
      ctx.drawImage(atlas,n*unit,0,unit,unit,x-size/2,y-size/2,size,size);
    }
    function draw(now){
      frame=0;
      if(disposed||document.hidden||canvas.closest('[inert]')||document.querySelector('.book-reader[open]'))return;
      const y=scrollY;
      const gap=y-scroll;
      scroll=motion.matches||Math.abs(gap)<.6||Math.abs(gap)>h*1.2?y:scroll+gap*(1-Math.exp(-Math.min(40,now-last)/62));
      const index=y>=geometry[2].top?2:y>=geometry[1].top?1:0;
      const {top,h:height}=geometry[index];
      if(y>=top+height){ctx.clearRect(0,0,w,h);return}
      const progress=clamp((scroll-top)/height);
      const dt=last<0?0:Math.min(.08,(now-last)/1000);
      last=now;
      ctx.globalAlpha=1;
      ctx.clearRect(0,0,w,h);
      for(let i=index;i<3;i++){
        const start=geometry[i].top-y,end=start+geometry[i].h;
        if(start>h)break;
        const g=ctx.createLinearGradient(0,start,0,end),palette=colors[i];
        for(let k=0;k<palette.length;k+=2)g.addColorStop(palette[k],palette[k+1]);
        ctx.fillStyle=g;ctx.fillRect(0,Math.floor(start),w,Math.ceil(end)-Math.floor(start));
      }
      const t=clamp((progress-.12)/.72);
      if(motion.matches||index===2||t===0||t===1){
        pass=null;
        const active=index<2&&t===1?index+1:index;
        if(!motion.matches)clock[active]+=dt;
        for(let i=index;i<3&&geometry[i].top<y+h;i++){
          if(!motion.matches&&i!==active)continue;
          const offset=geometry[i].top-y;
          for(const p of points(i))glyph(p.x,p.y+offset,p.n,p.size,p.alpha);
        }
      }else{
        // Hold a single correspondence map for the entire scroll, including reversal.
        if(pass?.index!==index)pass={index,...pair(points(index),points(index+1),w)};
        const edge=clamp(Math.min(t,1-t)/.24);
        const opacity=1-edge*edge*(3-2*edge);
        if(opacity>0){
          const offset=top-y+(t<.5?0:height);
          for(const p of (t<.5?pass.outgoing:pass.incoming)){
            glyph(p.x,p.y+offset,p.n,p.size,p.alpha*opacity);
          }
        }
        for(const {a,b,split,merge,delay,bend} of pass.moving){
          const u=clamp((t-.045-delay*.75)/.58);
          const f=u*u*(3-2*u),arc=Math.sin(f*Math.PI);
          const x=lerp(a.x,b.x,f)+arc*bend;
          const sy=top-y+lerp(a.y,height+b.y,f);
          const n=f<.48?a.n:b.n;
          const alpha=lerp(split?0:a.alpha,merge?0:b.alpha,f);
          glyph(x,sy,n,lerp(a.size,b.size,f)+arc*4,lerp(alpha,.53,arc*.68));
        }
      }
      ctx.globalAlpha=1;
      if(!motion.matches&&(scroll!==y||!pass))frame=requestAnimationFrame(tick);
    }
    function tick(now){
      if(now-last<32&&scroll===scrollY)frame=requestAnimationFrame(tick);
      else draw(now);
    }
    function start(){
      if(disposed||frame)return;
      frame=requestAnimationFrame(draw);
    }
    const observer=new ResizeObserver(resize);
    for(const el of [canvas,...sections])observer.observe(el);
    resize();
    document.fonts.ready.then(resize);
    Promise.all(['cloud0.png','cloud5.png','cloud3.png'].map(texture))
      .then(data=>{maps=data;pass=null;start()}).catch(e=>console.warn('Cloud textures',e));
    window.addEventListener('scroll',start,{passive:true});
    window.addEventListener('portfolio-view',start);
    document.addEventListener('visibilitychange',start);
    motion.addEventListener('change',start);
    return ()=>{
      disposed=true;
      cancelAnimationFrame(frame);observer.disconnect();
      window.removeEventListener('scroll',start);
      window.removeEventListener('portfolio-view',start);
      document.removeEventListener('visibilitychange',start);
      motion.removeEventListener('change',start);
    };
  },[destinations]);
  return <canvas className="atmosphere" ref={ref} aria-hidden="true"/>;
}
