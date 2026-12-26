import React, {useRef, useState} from 'react';

const paragraphs=[
  "My name is Lu Zhengxuan, you can also call me Jayden Parker or Fever36. I’m an artist in many art categories, I am a photographer, graffiti writter, graphic designer and a music producer. You can find my works on most of the social media platforms, and I'm famous for my 'Lain Stencil' graffiti series.",
  "This world is made by humans for humans, so whatever where you are and who you are right now, once if you see my artworks, we are already connected as two linked human beings. Thank you for visiting me, and I’m glad to get contact with you for any questions and art commissions."
];

function scatter(word, layer, cells) {
  if(!cells.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box=word.getBoundingClientRect(), parent=layer.getBoundingClientRect();
  const count=3+Math.floor(Math.random()*6);
  const random=()=>cells[Math.floor(Math.random()*cells.length)];
  for(let i=0;i<count;i++) {
    const x=box.left-parent.left+(i+.5)*box.width/count;
    const y=box.top-parent.top+box.height/2;
    let target=random();
    const distance=p=>Math.hypot(p[0]-x,p[1]-y);
    for(let j=0;j<6;j++) {
      const candidate=random();
      if(distance(candidate)<distance(target) && distance(candidate)>75) target=candidate;
    }
    const [targetX,endY,glyph,speed=0]=target;
    const duration=650+Math.random()*580;
    const endX=targetX-speed*duration/1000;
    const node=document.createElement('i');
    node.textContent=glyph;
    layer.append(node);
    const direction=Math.random()<.5?1:-1;
    const turn=direction*(270+Math.random()*480);
    const bend=direction*(35+Math.random()*75);
    const a=Math.atan2(endY-y,endX-x);
    const frames=Array.from({length:17},(_,k)=>{
      const t=k/16, arc=bend*Math.sin(Math.PI*t);
      const xx=x+(endX-x)*t-arc*Math.sin(a);
      const yy=y+(endY-y)*t+arc*Math.cos(a);
      return {
        transform:'translate3d('+xx+'px,'+yy+'px,0) translate(-50%,-50%) rotate('+turn*t+'deg) scale('+(1.22-t*.58)+')',
        opacity:Math.min(1,(1-t)*5)
      };
    });
    const effect=node.animate(frames,{duration,easing:'cubic-bezier(.12,.55,.4,1)'});
    effect.onfinish=effect.oncancel=()=>node.remove();
  }
}

export default function Intro({children,cells}){
  const layer=useRef(null), copy=useRef(null), cursor=useRef(null), last=useRef(null);
  const [complete,setComplete]=useState(false);
  function expose(node) {
    if(!node?.matches('.word:not(.read)') || !copy.current.contains(node)) return;
    node.classList.add('read');
    scatter(node,layer.current,cells.current);
    if(!copy.current.querySelector('.word:not(.read)')) setComplete(true);
  }
  function trace(e) {
    const x=e.clientX,y=e.clientY;
    if(e.pointerType==='mouse') {
      cursor.current.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)';
      cursor.current.style.opacity=1;
    }
    const point=last.current || {x,y};
    const steps=Math.min(70,Math.ceil(Math.hypot(point.x-x,point.y-y)/6));
    for(let i=1;i<steps;i++) {
      expose(document.elementFromPoint(point.x+(x-point.x)*i/steps,point.y+(y-point.y)*i/steps));
    }
    expose(document.elementFromPoint(x,y));
    last.current={x,y};
  }
  function leave(){last.current=null;cursor.current.style.opacity=0}
  function toggle(){
    const list=copy.current.querySelectorAll('.word');
    list.forEach(w=>w.classList.toggle('read',!complete));
    setComplete(!complete);
  }
  return <section id="top" className="intro" aria-label="Introduction">
    {children}
    <div className="bio">
      <div ref={copy} className="copy" onPointerDown={trace} onPointerMove={trace} onPointerLeave={leave} onPointerCancel={leave}>
        {paragraphs.map((text,i)=><p key={i}>{text.split(' ').map((word,index)=>
          <span className="word" key={index}>{word}{' '}</span>)}</p>)}
      </div>
      <button className="reveal" onClick={toggle} aria-label={complete?'Cover text':'Reveal all words'}>
        {complete ? <><svg viewBox="0 0 24 24"><path d="M3 4v6h6M3.5 10a9 9 0 1 1 1 7"/></svg>Reset</> :
        <><svg viewBox="0 0 24 24"><path d="M4 3l16 8-7 2-2 7z"/></svg><span className="mouse">Hover to reveal</span><span className="tap">Tap to reveal</span></>}
      </button>
    </div>
    <div ref={layer} className="particles" aria-hidden="true"/>
    <div className="ring" ref={cursor} aria-hidden="true"/>
    <div className="footmarks"><span>36</span>
      <a href="#categories" aria-label="Scroll to categories"><svg viewBox="0 0 32 32"><path d="M4 10l12 12 12-12"/></svg></a>
      <span>40</span>
    </div>
  </section>
}
