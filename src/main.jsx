import React, {useEffect, useState, useRef} from 'react';
import {createRoot} from 'react-dom/client';
import Intro from './Intro';
import Atmosphere from './Atmosphere';
import OptionWheel from './components/OptionWheel';
import Masonry from './components/Masonry';
import {works, previews, asset, drawWorks, clickSound} from './archive';
import './fonts.css';
import './style.css';
import {categories,categoryLink,readRoute} from './series';
import Explorer from './Explorer';
import Publications from './Publications';

const shortcuts = [
  ['Photography', 'Photography'],
  ['Graffiti', 'Graffiti'],
  ['Design', 'Graphic Design'],
  ['Drawing', 'Painting'],
  ['LofiVideos', 'LofiVideos'],
  ['Prose', 'Prose & Sketches']
];
const count=()=>Math.max(6,Math.floor((innerWidth*.91+12)/252)*3);

function Copy({value}) {
  const [label,setLabel]=useState(value);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setLabel('Copied');
      setTimeout(()=>setLabel(value),1500);
    } catch {
      const range=document.createRange();
      range.selectNodeContents(document.getElementById(value));
      const selection=window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    }
  }
  return <button id={value} onClick={copy} title={'Copy '+value}>{label}</button>
}

function App() {
  const cells=useRef([]);
  const [width,setWidth]=useState(innerWidth);
  const [selected,setSelected]=useState(0);
  const [wheelVersion,resetWheel]=useState(0);
  const [route,setRoute]=useState(readRoute);
  useEffect(()=>{
    function navigate(event) {
      const next=readRoute();
      if(next && !history.state?.originHash && event.oldURL) {
        const previous=new URL(event.oldURL).hash;
        history.replaceState({originHash:previous || '#top'},'');
      }
      setRoute(next);
    }
    addEventListener('hashchange',navigate);
    return ()=>removeEventListener('hashchange',navigate);
  },[]);
  const [images,setImages]=useState(()=>drawWorks('',count()));
  const current=categories[selected];
  const small=width<740;
  const wheelSize=small ? Math.min(3.3,width/153) : Math.min(5.6,Math.max(3.55,width/282));
  useEffect(()=>{
    const resize=()=>setWidth(innerWidth);
    addEventListener('resize',resize);
    return ()=>removeEventListener('resize',resize);
  },[]);
  function change(index,item) {
    console.log(index,item);
    setSelected(index);
  }
  function choose(name) {
    const index=categories.indexOf(name);
    if(index<0) return;
    setSelected(index);
    resetWheel(v=>v+1);
  }
  function shuffle() {
    setImages(drawWorks('',count()));
    refresh(v=>v+1);
  }
  const [version,refresh]=useState(0);
  return <>
    <div id="home">
    <main>
      <Atmosphere destinations={cells}/>
      <Intro cells={cells}>
        <header className="masthead">
          <h1><a href="#top">EASTEDEN.ART</a></h1>
          <nav aria-label="Portfolio">
            {shortcuts.map(([label,name])=>
              <a key={name} href={categoryLink(name)} onClick={()=>choose(name)}>{label}</a>
            )}
          </nav>
        </header>
      </Intro>
      <section className="categories" id="categories" aria-label="Art categories">
        <div className="heading"><h2>Index</h2><span>{String(selected+1).padStart(2,'0')} / {String(categories.length).padStart(2,'0')}</span></div>
        <div className="wheel">
          <OptionWheel items={categories} key={wheelVersion} defaultSelected={selected} textColor="#e2f2ff" activeColor="#ffffff"
            side="left" fontSize={wheelSize} spacing={1.4} curve={1}
            tilt={6} blur={2} fade={0.25} smoothing={200} inset={small?20:Math.min(104,Math.round(width*.06))} loop={false}
            draggable soundUrl={clickSound} soundVolume={0.5} onChange={change} onActivate={(_,name)=>{location.hash=categoryLink(name)}}/>
        </div>
        {previews[current] && <a className="preview" key={current} href={categoryLink(current)} aria-label={"Open "+current}><img src={asset(previews[current])} alt=""/></a>}
        <div className="index-links">
          <a href={categoryLink(current)}>View {current}</a>
          <a href="#gallery" onClick={shuffle}>All works</a>
        </div>
      </section>
      <Publications/>
      <section className="gallery" id="gallery" aria-label="Works">
        <div className="heading">
          <h2 className="random-title">Random Works</h2>
          <button onClick={shuffle}>
            Shuffle
            <svg viewBox="0 0 24 24"><path d="M2 6h3c5 0 8 12 13 12h4m-4-4 4 4-4 4M2 18h3c2.5 0 3.5-2 4.5-3.5M14 9c1.3-2 2.5-3 4-3h4m-4-4 4 4-4 4"/></svg>
          </button>
        </div>
        {!works.length&&<p className="sample">Preview images from Unsplash</p>}
        <Masonry key={version} items={images} columns={width<550?2:'auto'}
          columnWidth={240} gap={12} radius={12} animateFrom="bottom" hoverEffect="zoom"
          captions="hover" lightbox draggable/>
      </section>
    </main>
    <footer id="contact">
      <div>
        <h2>Contact:</h2>
        <dl>
          <dt>Email</dt><dd><a href="mailto:louis715@outlook.com">louis715@outlook.com</a></dd>
          <dt>WeChat</dt><dd><Copy value="Paxtoon007"/></dd>
          <dt>RedNote</dt><dd><Copy value="2624507050"/></dd>
        </dl>
      </div>
      <div className="rights">
        <a href="#top" aria-label="Back to top">Back to top</a>
        <p>2026 Lu Zhengxuan/Jayden Parker<br/>All rights reserved.</p>
      </div>
    </footer>
    </div>
    {route && <Explorer key={route.category} {...route}/>}
  </>
}
createRoot(document.getElementById('root')).render(<App/>);
