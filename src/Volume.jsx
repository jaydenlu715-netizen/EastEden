import React,{useEffect,useRef} from 'react';
export const file=(book,page)=>'./books/'+book.slug+'/'+page+'.webp';
export const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const wrap=a=>a-360*Math.round(a/360);

export function Binding({book}){
  return <div className="binding" aria-hidden="true">
    <div className="board front"><img draggable="false" src={file(book,1)} loading="lazy" alt=""/></div>
    <div className="board back"><img draggable="false" src={file(book,book.pages)} loading="lazy" alt=""/></div>
    <div className="spine">{book.title}</div><div className="edge"/>
    <div className="paper top-edge"/><div className="paper bottom-edge"/>
  </div>
}

export default function Volume({book,open,hidden}){
  const wrapRef=useRef(null),gesture=useRef(null),dragged=useRef(false);
  const orientation=useRef({x:-8,y:book.pages===55?14:-14});
  const target=useRef({...orientation.current});
  const pose=useRef(null);
  useEffect(()=>{
    const surface=wrapRef.current;
    let frame,reset,last=0,active=true;
    let rest={x:-8,y:book.pages===55?14:-14};
    function track(now){
      frame=0;
      if(!active||hidden)return;
      const r=orientation.current,to=target.current;
      const f=gesture.current?1:1-Math.exp(-Math.min(60,now-last)/122);
      last=now;
      r.x+=wrap(to.x-r.x)*f;r.y+=wrap(to.y-r.y)*f;
      surface.style.setProperty('--pitch',r.x+'deg');
      surface.style.setProperty('--yaw',r.y+'deg');
      surface.style.setProperty('--glint',(50+r.y*.85)+'%');
      if(Math.abs(wrap(to.x-r.x))+Math.abs(wrap(to.y-r.y))>.05)wake();
    }
    function wake(){if(!frame&&active&&!hidden)frame=requestAnimationFrame(track)}
    function follow(e){
      if(hidden||!active||reduced()||e.pointerType==='touch')return;
      const r=surface.getBoundingClientRect();
      const u=(e.clientX-r.x-r.width/2)/innerWidth;
      const v=(e.clientY-r.y-r.height/2)/innerHeight;
      rest={x:-v*36-4,y:u*42};
      if(gesture.current||reset)return;
      target.current=rest;
      wake();
    }
    function settle(){
      clearTimeout(reset);
      reset=setTimeout(()=>{reset=0;target.current=rest;wake()},1850);
    }
    pose.current={wake,settle,hold:()=>{clearTimeout(reset);reset=0}};
    const io=new IntersectionObserver(([entry])=>{active=entry.isIntersecting;if(active)wake()});
    io.observe(surface);
    window.addEventListener('pointermove',follow);
    if(!hidden && (Math.abs(wrap(orientation.current.y))>25||Math.abs(wrap(orientation.current.x))>25))settle();
    return ()=>{io.disconnect();window.removeEventListener('pointermove',follow);clearTimeout(reset);cancelAnimationFrame(frame)};
  },[book,hidden]);
  function down(e){
    if(e.button!==0||!e.isPrimary)return;
    dragged.current=false;
    e.currentTarget.setPointerCapture(e.pointerId);
    pose.current.hold();
    gesture.current={x:e.clientX,y:e.clientY,pitch:orientation.current.x,yaw:orientation.current.y};
  }
  function move(e){
    if(!e.isPrimary||!gesture.current)return;
    const g=gesture.current,dx=e.clientX-g.x,dy=e.clientY-g.y;
    if(Math.hypot(dx,dy)>5)dragged.current=true;
    if(!dragged.current)return;
    const rate=235/Math.max(170,wrapRef.current.clientWidth);
    target.current={x:g.pitch-dy*rate,y:g.yaw+dx*rate};
    pose.current.wake();
  }
  function finish(e){
    if(!e.isPrimary)return;
    gesture.current=null;
    pose.current.settle();
  }
  function click(e){
    if(e.detail&&dragged.current){dragged.current=false;return}
    open({book,source:wrapRef.current,pose:{x:wrap(orientation.current.x),y:wrap(orientation.current.y)}});
  }
  return <button className={'edition'+(hidden?' away':'')} aria-label={'Read '+book.title} aria-haspopup="dialog" onClick={click}>
    <div ref={wrapRef} className="volume" style={{'--aspect':book.width/book.height}}
      onPointerDown={down} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish}>
      <Binding book={book}/>
    </div>
    <span className="book-name" onPointerDown={()=>dragged.current=false}><span>{book.title}</span>
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 20 20 4M5 4h15v15"/></svg>
    </span>
  </button>
}
