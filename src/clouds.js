import {asset} from './archive';

export const alphabet = ' .,:;=+*txX#%@$';
const type = '"Portfolio Helvetica Neue", "Helvetica Neue", Helvetica, Arial, sans-serif';
const clamp = n => Math.min(1, Math.max(0,n));

// Convert the colour of a clear sky to transparency and preserve the light
// and shadow inside each cumulus. Only sample the original image once.
export async function texture(file) {
  const img = new Image();
  img.src = asset(file);
  await img.decode();
  const c = document.createElement('canvas');
  const w = c.width = img.naturalWidth, h = c.height = img.naturalHeight;
  const ctx = c.getContext('2d');
  ctx.drawImage(img,0,0);
  const rgba = ctx.getImageData(0,0,w,h).data;
  const map = new Float32Array(w*h);
  for (let i=0; i<map.length; i++) {
    const r = rgba[i*4], b = rgba[i*4+2];
    const u = (i%w)/w, v = Math.floor(i/w)/h;
    const feather = clamp(Math.min(u,1-u,1-v)*9);
    map[i] = clamp((r/b-.36)*1.68)*clamp(r/228)*feather;
  }
  return {map,w,h};
}

export function tile(size,dpr) {
  const atlas = document.createElement('canvas');
  const unit = Math.ceil(size*dpr*1.5);
  atlas.width = unit*alphabet.length;
  atlas.height = unit;
  const ctx = atlas.getContext('2d');
  ctx.fillStyle='#fff';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  [...alphabet].forEach((ch,i)=>{
    ctx.font = (i>10?'700 ':'400 ')+size*dpr+'px '+type;
    ctx.fillText(ch,(i+.5)*unit,unit*.53);
  });
  return {atlas,unit};
}

// Sample one repeating panorama in world coordinates. Both the shape and
// the glyphs travel west, so there is no reversal or visible reset.
export function clouds(maps, destinations, size, elapsed) {
  const {w,h,dx,dy,font} = size;
  const points=[];
  const span=Math.max(w,h*.87);
  const columns=Math.round(span*2.12/dx);
  const period=columns*dx;
  const speed=Math.max(15,span*.022);
  const travel=(elapsed*speed)%period;
  const portrait=w<=h;
  const navHeight=w<=700 ? 95/h : .057;
  const halfHeight=portrait ? .225 : .15;
  const halfWidth=portrait ? .43 : .37;
  const banks=[
    // texture, horizontal start, vertical start, width, height, density
    [maps[0],-.20,-.16,.68,.65,.98],
    [maps[2], .56, .04,.53,.54,.92],
    [maps[1], .19, .39,.62,.61,.96],
    [maps[0], .90, .24,.78,.73,.93],
    [maps[1],1.18,-.23,.44,.58,.85],
    [maps[2],1.66,-.04,.41,.50,.86],
    [maps[0],1.64, .46,.70,.63,1],
    [maps[2], .80, .67,.33,.32,.81]
  ];
  const cells=[];

  const first=Math.floor(travel/dx)-1;
  for(let row=0;row*dy<h+dy;row++) {
    const y=(row+.5)*dy, ny=y/h;
    const navFade=.16+.84*clamp((ny-navHeight)*10);
    const baseFade=.25+.75*clamp((.95-ny)*8);
    const alpha=.86*navFade*baseFade*clamp((1-ny)*25);
    const band=clamp((Math.abs(ny-.49)-halfHeight)*8);
    for(let col=first;col<=first+Math.ceil(w/dx)+3;col++) {
      const x=(col+.5)*dx-travel;
      const index=(col+columns)%columns;
      const nx=(index+.5)/columns;
      const wave=nx*Math.PI*2;
      const xp=nx+.005*Math.sin(wave*3+ny*11+elapsed*.19);
      const yp=ny+.014*Math.cos(wave*5+ny*9+elapsed*.22);
      let value=0;
      for(const [source,left,top,bw,bh,density] of banks) {
        const u=((xp-left/2.12+2)%1)*2.12/bw, v=(yp-top)/bh;
        if(u>=1||v<=0||v>=1) continue;
        const at=Math.floor(v*source.h)*source.w+Math.floor(u*source.w);
        // Let each bank taper into open sky, including its bottom edge.
        const radius=((u-.5)*2)**2+((v-.59)*2.42)**2;
        const softness=clamp((1-radius)*3.5);
        value=Math.max(value,source.map[at]*density*softness);
      }
      if(value<.03) continue;
      const nib=Math.sin(index*352.63+row*173.17);
      const n=Math.min(alphabet.length-1,Math.floor(value*(13.8+2*nib)+.5));
      if(!n) continue;
      const edge=clamp((Math.abs(x/w-.5)-halfWidth)*(portrait?16:8));
      const opacity=alpha*(.19+.81*Math.max(edge,band));
      points.push({x,y,n,size:font*1.5,alpha:opacity*Math.min(1,.24+n*.06)});
      if(n>3 && x>speed*1.25 && x<w && y<h && opacity>.2) cells.push([x,y,alphabet[n],speed]);
    }
  }
  destinations.current=cells;
  return points;
}
