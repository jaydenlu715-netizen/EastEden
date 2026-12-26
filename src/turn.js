// Paint a leaf as a curved strip mesh. Source images are intact PDF spreads,
// except the first and last which are single boards. Work in CSS pixels.
export function turn(canvas,book,from,to,images,bounds,duration) {
  const ctx=canvas.getContext('2d');
  const W=canvas.clientWidth,H=canvas.clientHeight;
  const pixel=Math.min(devicePixelRatio,1.7);
  canvas.width=W*pixel;canvas.height=H*pixel;
  ctx.setTransform(pixel,0,0,pixel,0,0);
  const {width,height}=bounds,leaf=width/2;
  const low=Math.min(from,to),high=Math.max(from,to);
  const front=images.get(low),back=images.get(high);
  const isBoard=low===1||high===book.pages;
  const a=low===1?0:front.naturalWidth/2;
  const b=high===book.pages?back.naturalWidth:back.naturalWidth/2;
  const offset=p=>p===1?-leaf/2:p===book.pages?leaf/2:0;
  const y=(H-height)/2;
  function shadow(x,w,direction,intensity){
    const g=ctx.createLinearGradient(x,0,x+w*direction,0);
    g.addColorStop(0,'rgba(0,0,0,'+intensity+')');g.addColorStop(1,'transparent');
    ctx.fillStyle=g;ctx.fillRect(x,y,w*direction,height);
  }
  function paint(t){
    ctx.clearRect(0,0,W,H);
    const s=t*t*(3-2*t);
    const p=from<to?s:1-s;
    const spine=W/2+offset(low)*(1-p)+offset(high)*p;
    const lift=Math.sin(p*Math.PI);
    if(a){
      ctx.drawImage(front,0,0,a,front.naturalHeight,spine-leaf,y,leaf+.4,height);
      shadow(spine,leaf*(.04+.82*lift),-1,.2+lift*.27);
    }
    if(high!==book.pages){
      ctx.drawImage(back,b,0,b,back.naturalHeight,spine-.4,y,leaf+.4,height);
      shadow(spine,leaf*(.04+.82*lift),1,.2+lift*.27);
    }
    const angle=Math.PI*p;
    const bend=(isBoard ? .018 : .68)*lift;
    const steps=Math.ceil(leaf/2);
    const rim=[];
    let x=0,z=0,lastX=spine,lastY=y;
    const focal=Math.max(leaf*6.25,height*3.8);
    for(let k=0;k<steps;k++){
      const u=(k+.5)/steps;
      const theta=angle+bend*(.52-u);
      x+=Math.cos(theta)*leaf/steps;
      z+=Math.sin(theta)*leaf/steps;
      const scale=focal/(focal-z);
      const px=spine+x*scale,py=(H-height*scale)/2;
      const right=px>lastX;
      const img=right?front:back;
      const sw=right?(front.naturalWidth-a)/steps:b/steps;
      const sx=right?a+k*sw:b-(k+1)*sw;
      const left=Math.min(lastX,px),dw=Math.abs(px-lastX)+.6;
      const top=Math.min(lastY,py),dh=H-2*top;
      ctx.drawImage(img,Math.max(0,sx),0,sw,img.naturalHeight,left,top,dw,dh);
      rim.push([px,py]);
      lastX=px;lastY=py;
    }
    // Shade the whole projected sheet once. Overlapping translucent strips
    // would create vertical bands, particularly on white paper.
    if(Math.abs(lastX-spine)>.5){
      ctx.beginPath();ctx.moveTo(spine,y);
      for(const [x,y] of rim)ctx.lineTo(x,y);
      for(let k=rim.length-1;k>=0;k--)ctx.lineTo(rim[k][0],H-rim[k][1]);
      ctx.lineTo(spine,H-y);ctx.closePath();
      const shade=ctx.createLinearGradient(spine,0,lastX,0);
      shade.addColorStop(0,'rgba(0,0,0,'+(.17+.18*lift)+')');
      shade.addColorStop(.09,'rgba(0,0,0,'+(.23*lift)+')');
      shade.addColorStop(.74,'rgba(0,0,0,'+(.08*lift)+')');
      shade.addColorStop(1,'rgba(0,0,0,'+(.16*lift)+')');
      ctx.fillStyle=shade;ctx.fill();
    }
  }
  return new Promise(resolve=>{
    let start;
    function frame(now){
      if(!canvas.isConnected)return resolve();
      start??=now;
      const t=Math.min(1,(now-start)/duration);
      paint(t);
      if(t<1)requestAnimationFrame(frame);
      else resolve();
    }
    paint(0);
    requestAnimationFrame(frame);
  });
}
