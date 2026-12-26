import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {asset} from './archive';
import {categoryLink} from './series';
import {DualWaveAnimation} from './DualWaveAnimation';
import './explorer.css';

const pad = n=>String(n).padStart(2,'0');
const wrap = (n,size)=>(n%size+size)%size;
const reduced = ()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

function Arrow({angle=0}) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" style={{transform:'rotate('+angle+'deg)'}}><path d="M2 12h19m-8-8 8 8-8 8"/></svg>
}

function SeriesIndex({category,list,position,back}) {
  const stage=useRef(null);
  const wave=useRef(null);
  const tabbing=useRef(false);
  // The demo repeats the project list once to extend the scroll.
  const entries=list[0].demo ? [...list,...list] : list;
  const initial=entries[position.current.row]||entries[0];
  useLayoutEffect(()=>{
    const host=stage.current;
    const animation=new DualWaveAnimation(host.querySelector('.dual-wave-wrapper'),{
      position,reduced:reduced()
    });
    wave.current=animation;
    animation.init();
    host.focus({preventScroll:true});
    let disposed=false;
    document.fonts?.ready.then(()=>{if(!disposed) animation.resizeHandler()});
    const observer=new ResizeObserver(()=>animation.resizeHandler());
    observer.observe(host);
    list.forEach(s=>{const img=new Image();img.src=asset(s.cover)});
    const endTab=()=>{tabbing.current=false};
    function keys(e){
      tabbing.current=e.key==='Tab';
      if(e.altKey||e.metaKey||e.ctrlKey) return;
      const delta={ArrowDown:1,ArrowUp:-1,ArrowRight:1,ArrowLeft:-1}[e.key];
      if(delta){
        e.preventDefault();
        host.focus({preventScroll:true});
        const current=animation.focusIndex;
        const next=Math.min(entries.length-1,Math.max(0,current+delta));
        host.scrollTop=animation.centerAt(next);
      } else if(e.key==='Enter' && e.target===host){
        e.preventDefault();
        animation.thumbnail.parentElement.click();
      }
    }
    window.addEventListener('keydown',keys);
    window.addEventListener('keyup',endTab);
    window.addEventListener('pointerdown',endTab,true);
    return ()=>{
      disposed=true;
      observer.disconnect();
      window.removeEventListener('keydown',keys);
      window.removeEventListener('keyup',endTab);
      window.removeEventListener('pointerdown',endTab,true);
      animation.destroy();
    };
  },[list]);
  function column(side) {
    const left=side==='left';
    return <div className={'wave-column wave-column-'+side}>
      {entries.map((s,i)=><a key={i} href={s.link} className="animated-text"
        data-image={left?asset(s.cover):undefined}
        tabIndex={left && i<list.length?0:-1} aria-hidden={!left||i>=list.length?true:undefined}
        onFocus={()=>{
          if(tabbing.current && wave.current)
            stage.current.scrollTop=wave.current.centerAt(i);
        }}>
        {left?s.name:s.type}
      </a>)}
    </div>;
  }
  return <div className="series-index" data-catalog={initial.demo?undefined:category}>
    <header className="wave-head">
      <h1>EASTEDEN.COM &nbsp; / &nbsp; {category}</h1>
      <nav>
        <button onClick={back}>Back</button>
        <a href="#categories">Index</a>
        <a href="#gallery">All works</a>
      </nav>
      {initial.demo && <span>Preview images from Unsplash</span>}
    </header>
    <div className="wave-scroll" ref={stage} tabIndex={-1} aria-label="Browse series">
      <div className="wave-window">
        <div className="wave-content">
          <div className="wave-spacer"/>
          <div className="dual-wave-wrapper" data-wave-number="12" data-wave-speed="1">
            {column('left')}
            <a className="image-thumbnail-wrapper" href={initial.link} aria-label={'Open '+initial.name}>
              <img className="image-thumbnail" alt={initial.name} src={asset(initial.cover)} draggable="false"/>
            </a>
            {column('right')}
          </div>
        </div>
      </div>
      <div className="wave-runway"/>
    </div>
  </div>
}

function ContactSheet({category,series,back,hidden}) {
  const [zoom,setZoom]=useState(100);
  const sheet=useRef(null);
  const before=useRef(null);
  const saved=useRef(null);
  useLayoutEffect(()=>{
    const node=sheet.current;
    const tiles=[...node.querySelectorAll('.print')];
    const old=before.current;
    if(old){
      const index=old.findIndex(rect=>rect.bottom>node.getBoundingClientRect().top+10);
      if(index>=0) node.scrollTop+=tiles[index].getBoundingClientRect().top-old[index].top;
    }
    if(!reduced()&&node.animate){
      const rects=tiles.map(tile=>tile.getBoundingClientRect());
      tiles.forEach((tile,i)=>{
        const rect=rects[i],start=old?.[i];
        if(rect.top>innerHeight*1.25 && (!start||start.top>innerHeight)) return;
        const x=start ? start.left+start.width/2 : innerWidth/2;
        const y=start ? start.top+start.height/2 : innerHeight/2;
        const scale=start?start.width/rect.width:.42;
        const transform='translate('+(x-rect.left-rect.width/2)+'px,'+(y-rect.top-rect.height/2)+'px) scale('+scale+')';
        tile.animate([{transform,opacity:start?1:0},{transform:'none',opacity:1}],
          {duration:start?540:740,delay:Math.min(i,22)*(start?7:19),easing:'cubic-bezier(.18,.78,.22,1)',fill:'backwards'});
      });
    }
    before.current=null;
  },[zoom]);
  useLayoutEffect(()=>{
    const panel=sheet.current.parentElement;
    if(hidden) panel.setAttribute('inert','');
    else {
      panel.removeAttribute('inert');
      (saved.current||sheet.current).focus({preventScroll:true});
    }
  },[hidden]);
  function changeScale(next){
    if(next===zoom) return;
    const tiles=[...sheet.current.querySelectorAll('.print')];
    before.current=tiles.map(tile=>tile.getBoundingClientRect());
    tiles.forEach(tile=>tile.getAnimations?.().forEach(animation=>animation.cancel()));
    setZoom(next);
  }
  return <div className="sheet-page">
    <header className="sheet-bar">
      <button onClick={back}><Arrow angle={180}/>{category}</button>
      <div className="sheet-heading" data-long={series.name.length>15 || undefined}><h1>{series.name}</h1><sup>{pad(series.photos.length)}</sup></div>
      <div className="density" role="group" aria-label="Image size">
        {[50,75,100,125,150].map(n=><button key={n} aria-pressed={zoom===n} onClick={()=>changeScale(n)}>{n}%</button>)}
      </div>
    </header>
    <div className="sheet-scroll" ref={sheet} tabIndex={-1}>
      <div className={'sheet sheet-'+zoom}>
        {series.photos.map((photo,i)=>
          <a className="print" key={photo.file} href={series.link+'/photo/'+(i+1)} onClick={e=>{saved.current=e.currentTarget}}>
            <img src={asset(photo.file)} alt={photo.title} width={photo.width} height={photo.height} loading={i>23?'lazy':'eager'}/>
            <span>{pad(i+1)}</span>
          </a>)}
      </div>
      {series.demo && <p className="credits">Preview images from Unsplash</p>}
    </div>
  </div>
}

function Viewer({series,photo,back}) {
  const [zoom,setZoom]=useState(false);
  const start=useRef(null),close=useRef(null),swiped=useRef(false);
  const item=series.photos[photo];
  const length=series.photos.length;
  function step(delta){
    if(length===1) return;
    // Keep every swipe in the same history entry as the first photo.
    history.replaceState(history.state,'',series.link+'/photo/'+(wrap(photo+delta,length)+1));
    window.dispatchEvent(new Event('hashchange'));
  }
  useLayoutEffect(()=>{
    close.current.focus({preventScroll:true});
    setZoom(false);
    function keys(e){
      if(e.altKey||e.metaKey||e.ctrlKey) return;
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();
        step(e.key==='ArrowLeft'?-1:1);
      }
    }
    window.addEventListener('keydown',keys);
    return ()=>window.removeEventListener('keydown',keys);
  },[photo]);
  function pan(e){
    if(!zoom || e.pointerType==='touch') return;
    const rect=e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.transformOrigin=((e.clientX-rect.left)/rect.width*100)+'% '+((e.clientY-rect.top)/rect.height*100)+'%';
  }
  return <div className="viewer" role="dialog" aria-modal="true" aria-label={series.name}>
    <div className="ex-bar">
      <span>{series.name}</span><span className="ex-num">{pad(photo+1)} / {pad(length)}</span>
      <button onClick={back} ref={close}>Close <svg viewBox="0 0 24 24"><path d="M4 4l16 16M20 4L4 20"/></svg></button>
    </div>
    <div className="view-stage" onClick={e=>{if(e.target===e.currentTarget&&!swiped.current) back()}}
      onPointerDown={e=>{swiped.current=false;start.current=e.clientX}}
      onPointerUp={e=>{
        if(start.current==null) return;
        const dx=e.clientX-start.current;
        start.current=null;
        if(Math.abs(dx)>48){swiped.current=true;step(dx<0?1:-1)}
      }}>
      <button key={photo} className={'view-image'+(zoom?' magnify':'')} onClick={e=>{
        if(swiped.current&&e.detail) return;
        const rect=e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.transformOrigin=e.detail?((e.clientX-rect.left)/rect.width*100)+'% '+((e.clientY-rect.top)/rect.height*100)+'%':'center';
        setZoom(!zoom);
      }} onPointerMove={pan} aria-label={zoom?'Zoom out':'Zoom in'}>
        <img draggable="false" src={asset(item.full||item.file)} alt={item.title}/>
      </button>
    </div>
    <div className="ex-bottom">
      <button aria-label="Previous photo" onClick={()=>step(-1)}><Arrow angle={180}/></button>
      <span aria-live="polite">{item.title}{series.demo && <a href={item.url} target="_blank" rel="noreferrer"> · Unsplash ↗</a>}</span>
      <button aria-label="Next photo" onClick={()=>step(1)}><Arrow/></button>
    </div>
  </div>
}

export default function Explorer({category,list,series,photo}) {
  const position=useRef({row:series?list.indexOf(series):0,offset:null});
  const trigger=useRef(document.activeElement);
  useLayoutEffect(()=>{
    const home=document.getElementById('home');
    const title=document.title;
    const html=document.documentElement;
    const overflow=html.style.overflow;
    html.style.overflow='hidden';
    home.setAttribute('inert','');
    window.dispatchEvent(new Event('portfolio-view'));
    return ()=>{
      home.removeAttribute('inert');
      window.dispatchEvent(new Event('portfolio-view'));
      html.style.overflow=overflow;
      document.title=title;
      trigger.current?.focus({preventScroll:true});
    };
  },[]);
  function back(){
    const origin=history.state?.originHash;
    const parent=photo>=0?series.link:series?categoryLink(category):'#top';
    if(origin && (origin===parent||(!series&&!origin.startsWith('#work/')))) history.back();
    else location.replace(parent);
  }
  useEffect(()=>{
    document.title=[series?.name,category,'EASTEDEN.COM'].filter(Boolean).join(' — ');
    function exit(e){if(e.key==='Escape' && !e.repeat) back()}
    window.addEventListener('keydown',exit);
    return ()=>window.removeEventListener('keydown',exit);
  },[category,series,photo]);
  return <div className="explorer" role="dialog" aria-modal="true" aria-label={category}>
    {series ? <ContactSheet key={series.link} category={category} series={series} back={back} hidden={photo>=0}/>
      : <SeriesIndex category={category} list={list} position={position} back={back}/>}
    {photo>=0 && <Viewer series={series} photo={photo} back={back}/>}
  </div>
}
