import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import Volume,{Binding,file,reduced} from './Volume';
import {turn} from './turn';
import './publications.css';

const books=[
  {slug:'obscene-ecstasy',title:'Obscene Ecstasy',pages:55,width:782,height:527,spread:3000/1022},
  {slug:'selected-works',title:'Selected Works Between 24–26',pages:63,width:510,height:709,spread:2560/1778}
];
const pad=n=>String(n).padStart(2,'0');
function Icon({path}){return <svg aria-hidden="true" viewBox="0 0 24 24"><path d={path}/></svg>}

function Reader({selection,onExit}){
  const {book,source,pose}=selection;
  const modal=useRef(null),stage=useRef(null),still=useRef(null),mesh=useRef(null),shuttle=useRef(null);
  const press=useRef(null),api=useRef(null);
  const [page,setPage]=useState(1),[zoom,setZoom]=useState(1),[request,setRequest]=useState(2);
  const [error,setError]=useState(false),[loading,setLoading]=useState(false);
  const anchor=useRef([.5,.5]);
  const ratio=page===1||page===book.pages?book.width/book.height:book.spread;
  const magnify=(point=[.5,.5])=>{
    if(api.current.busy)return;
    anchor.current=point;
    setZoom(z=>z===1?Math.min(5,Math.max(2.2,1450/stage.current.clientWidth)):1);
  };
  useLayoutEffect(()=>{
    const el=stage.current;
    el.scrollLeft=el.scrollWidth*anchor.current[0]-el.clientWidth/2;
    el.scrollTop=el.scrollHeight*anchor.current[1]-el.clientHeight/2;
  },[zoom,page]);

  useLayoutEffect(()=>{
    const dialog=modal.current,area=stage.current,canvas=mesh.current,view=still.current,copy=shuttle.current;
    const root=document.documentElement,prior=root.style.overflow;
    const gutter=root.style.scrollbarGutter;
    if(innerWidth>root.clientWidth)root.style.scrollbarGutter='stable';
    root.style.overflow='hidden';
    dialog.showModal();
    let stopped=false,current=1,goal=2,closing=false,failed=false;
    const images=new Map(),pending=new Map();
    function load(n){
      if(n<1||n>book.pages)return;
      if(images.has(n))return Promise.resolve(images.get(n));
      if(pending.has(n))return pending.get(n);
      const image=new Image();
      image.src=file(book,n);
      const request=image.decode().then(()=>{
        if(!stopped&&(n===1||n===goal||Math.abs(n-current)<=1))images.set(n,image);
        return image;
      }).finally(()=>pending.delete(n));
      pending.set(n,request);
      return request;
    }
    function size(){
      const width=Math.min(area.clientWidth*(innerWidth<730 ? .96 : .80),area.clientHeight*book.spread,innerHeight*.80*book.spread);
      return {width,height:width/book.spread};
    }
    function fly(back){
      const r=source.getBoundingClientRect(),bounds=size(),z=bounds.height/r.height;
      const dx=r.left+r.width/2-dialog.clientWidth/2,dy=r.top+r.height/2-dialog.clientHeight/2;
      const home='translate3d('+dx+'px,'+dy+'px,0) perspective(1450px) rotateX('+pose.x+'deg) rotateY('+pose.y+'deg)';
      const center='translate3d(0,0,0) perspective(1450px) rotateX(0deg) rotateY(0deg) scale('+z+')';
      copy.style.width=r.width+'px';copy.style.height=r.height+'px';
      copy.hidden=false;
      const frames=[{transform:home},{transform:center}];
      if(back)frames.reverse();
      return copy.animate(frames,{duration:reduced()?1:510,easing:'cubic-bezier(.35,.05,.17,1)',fill:'forwards'}).finished;
    }
    function display(n){
      const img=images.get(n);
      if(!img)return;
      img.alt=book.title+', page '+n;
      img.draggable=false;
      view.replaceChildren(img);
      current=n;setPage(n);if(n===goal)setRequest(n);
      view.style.visibility='visible';
      canvas.hidden=true;
      copy.hidden=true;
      for(const key of images.keys())if(key!==1&&Math.abs(n-key)>1)images.delete(key);
    }
    async function run(){
      if(api.current.busy||stopped)return;
      api.current.busy=true;
      setZoom(1);setError(false);failed=false;
      try{
        while(!stopped && (goal!==current||!view.firstChild&&!closing)){
          const n=goal;
          const timer=setTimeout(()=>{if(!stopped)setLoading(true)},240);
          try{await Promise.all([load(current),load(n)])}
          finally{clearTimeout(timer);if(!stopped)setLoading(false)}
          if(n!==goal||stopped)continue;
          if(!reduced()&&n!==current){
            view.style.visibility='hidden';
            copy.hidden=true;
            canvas.hidden=false;
            await turn(canvas,book,current,n,images,size(),current===1||n===1?680:520);
          }
          if(!stopped)display(n);
        }
        if(stopped)return;
        if(closing){
          dialog.classList.remove('reading');
          view.style.visibility='hidden';
          await fly(true);
          if(!stopped){dialog.close();onExit()}
        }else{
          for(const n of [1,current-1,current+1])load(n)?.catch(()=>{});
        }
      }catch{
        if(stopped)return;
        if(closing){dialog.close();onExit();return}
        failed=true;setError(true);
        if(images.has(current))display(current);
      }finally{api.current.busy=false}
    }
    api.current={
      busy:true,
      go(n){
        if(closing)return;
        goal=Math.max(1,Math.min(n,book.pages));
        setRequest(goal);
        run();
      },
      step(n){this.go((failed?current:goal)+n)},
      retry:run,
      close(){
        if(closing)return;
        closing=true;goal=1;
        run();
      }
    };
    load(1).catch(()=>{});load(2).catch(()=>{});
    dialog.getBoundingClientRect();
    dialog.classList.add('reading');
    fly(false).then(()=>{
      if(stopped)return;
      api.current.busy=false;
      run();
    });
    return ()=>{
      stopped=true;
      dialog.close();root.style.overflow=prior;root.style.scrollbarGutter=gutter;
      window.dispatchEvent(new Event('portfolio-view'));
    };
  },[selection]);

  function key(e){
    if(e.target.type==='range' && ['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    switch(e.key){
      case 'ArrowLeft':api.current.step(-1);break;
      case 'ArrowRight':api.current.step(1);break;
      case 'Home':api.current.go(1);break;
      case 'End':api.current.go(book.pages);break;
      case 'Escape':if(zoom>1)setZoom(1);else api.current.close();break;
      default:return;
    }
    e.preventDefault();
  }
  function down(e){
    if(!e.isPrimary||e.button!==0||error||api.current.busy)return;
    const el=stage.current;
    el.setPointerCapture(e.pointerId);
    press.current={x:e.clientX,y:e.clientY,left:el.scrollLeft,top:el.scrollTop};
  }
  function move(e){
    const p=press.current;
    if(!p||zoom===1||!e.isPrimary)return;
    const el=stage.current;
    el.scrollLeft=p.left+p.x-e.clientX;
    el.scrollTop=p.top+p.y-e.clientY;
  }
  function up(e){
    const p=press.current;
    if(!p||!e.isPrimary)return;
    press.current=null;
    const dx=e.clientX-p.x,dy=e.clientY-p.y;
    if(zoom===1&&Math.abs(dx)>38&&Math.abs(dx)>Math.abs(dy)*1.3)api.current.step(dx<0?1:-1);
    else if(Math.hypot(dx,dy)<7){
      const r=still.current.getBoundingClientRect();
      const x=(p.x-r.left)/r.width,y=(p.y-r.top)/r.height;
      if(zoom>1||x>=0&&x<=1&&y>=0&&y<=1)magnify([x,y]);
    }
  }
  return <dialog className="book-reader" ref={modal} aria-label={book.title} onKeyDown={key}
    onCancel={e=>{e.preventDefault();api.current.close()}}>
    <header>
      <span>{book.title}</span>
      <button aria-label={zoom===1?'Zoom in':'Zoom out'} onClick={()=>magnify()}>
        <Icon path={'M4 12h16'+(zoom===1?'M12 4v16':'')}/>
      </button>
      <button aria-label="Close reader" onClick={()=>api.current.close()}><Icon path="M5 5l14 14M19 5L5 19"/></button>
    </header>
    <div className={'book-stage'+(zoom>1?' magnified':'')} ref={stage}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={()=>press.current=null}>
      <div className="spread-frame" style={{'--scale':zoom,'--ratio':ratio,'--spread':book.spread}}>
        <div className={'spread'+(page>1&&page<book.pages?' interior':'')} ref={still}/>
      </div>
    </div>
    <canvas className="leaf-mesh" ref={mesh} hidden aria-hidden="true"/>
    <div className="book-toolbar">
      <button aria-label="Previous page" disabled={request===1} onClick={()=>api.current.step(-1)}><Icon path="M21 12H3m8-8-8 8 8 8"/></button>
      <span aria-live="polite">{pad(request)} / {book.pages}</span>
      <input aria-label="Go to page" type="range" min="1" max={book.pages} value={request} onChange={e=>api.current.go(Number(e.target.value))}/>
      <button aria-label="Next page" disabled={request===book.pages} onClick={()=>api.current.step(1)}><Icon path="M3 12h18m-8-8 8 8-8 8"/></button>
    </div>
    <div className="shuttle" ref={shuttle}><Binding book={book}/></div>
    {loading&&<span className="load-notice" role="status">Loading…</span>}
    {error&&<button className="load-notice" onClick={()=>api.current.retry()}>Reload page</button>}
  </dialog>
}

export default function Publications(){
  const [selection,open]=useState(null);
  useEffect(()=>{
    if(location.hash==='#publications')document.getElementById('publications').scrollIntoView({behavior:'instant'});
  },[]);
  return <section id="publications" className="publications" aria-labelledby="pub-title">
    <h2 id="pub-title">Publications</h2>
    <div className="editions">
      {books.map(b=><Volume key={b.slug} book={b} hidden={selection?.book===b} open={open}/>)}
    </div>
    {selection&&<Reader selection={selection} onExit={()=>open(null)}/>}
  </section>
}
