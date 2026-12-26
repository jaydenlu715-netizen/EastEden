// Low camera looking down the beach. The sea is to the right of the
// vanishing point. Rows get farther apart towards the viewer.
const symbols=' .,:-=~+*oxX%#@';
const clamp=v=>Math.min(1,Math.max(0,v));
const smooth=v=>{ const u=clamp(v); return u*u*(3-2*u) };
const fract=v=>v-Math.floor(v);
const mix=(a,b,t)=>a+(b-a)*t;
// A reusable, periodic noise table avoids recalculating the same corners per frame.
const lattice=new Float32Array(256*256);
for(let i=0;i<lattice.length;i++) {
  const x=i&255, y=i>>>8;
  let h=Math.imul(x,374761393)+Math.imul(y,668265263);
  h=Math.imul(h^(h>>>13),1274126177);
  lattice[i]=((h^(h>>>16))>>>0)/4294967296;
}
const random=(x,y)=>lattice[(x&255)|((y&255)<<8)];
function noise(x,y) {
  const i=Math.floor(x),j=Math.floor(y),a=smooth(x-i),b=smooth(y-j);
  return mix(mix(random(i,j),random(i+1,j),a),mix(random(i,j+1),random(i+1,j+1),a),b);
}

export function shoreGrid(w,h) {
  const rows=[];
  const base=Math.min(2.1,Math.max(.82,w/1366,h/976));
  const horizon=Math.round(h*.337);
  for(let y=horizon;y<h;) {
    const depth=(y-horizon)/(h-horizon);
    const font=base*(6.8+18.5*Math.pow(depth,1.23));
    rows.push({y,depth,font,dx:font*.76});
    y+=font*.87;
  }
  return {w,h,rows};
}

// Each cell samples the same beach in perspective. Breaking waves travel
// shoreward, then thin sheets of foam run up the sand and drain back.
export function waves(grid,time) {
  const {w,h,rows}=grid, points=[];
  const vanishing=w<h ? .47 : .54;
  for(let row=0;row<rows.length;row++){
    const {depth:d,dx,font,y}=rows[row];
    const scale=d+.081, z=1/scale, size=font/.7;
    const run=time*.82+z*1.07+Math.sin(z*2+time*.41)*.55;
    const pulse=Math.sin(run)*.5+.5;
    const shore=-.22-.34*pulse-.04*Math.sin(run*2.4)-.027*Math.sin(z*24+time*.8);
    const spread=.075+.122*pulse;
    const washout=1-smooth((d-.79)/.21);
    const horizonMix=smooth(d/.13);
    const bias=noise(z*15,time*.46)*.5+noise(z*49,time*.6)*.5;
    for(let col=0;col*dx<w+dx;col++){
      const x=(col+.5)*dx, u=x/w;
      const a=(u-vanishing)*z;
      const fixed=random(col,row);
      const edge=a-shore;
      const jitter=noise(a*14-time*.19,z*9+time*.22);
      const surf=edge+.095*(jitter-.5)+.014*(fixed-.5);
      const fine=noise(a*41+time*1.9,z*63-time*.82);
      const grain=noise(a*6.5+time*.6,z*32+time*.48);
      let v=0;
      if(surf<0) {
        // Damp sand dotted with remnants of the last wash.
        const damp=clamp(1+surf*3);
        v=damp*damp*(.11+.42*fixed)*smooth((fine-.43)*5);
        if(fixed>.945) v+=.13;
      } else {
        const water=smooth((surf-.1)*5);
        const ripples=.52*grain+.27*fine+.21*bias;
        const shine=smooth((ripples-.49)*3.6);
        v=.088+.22*ripples+.41*shine;
        // Bands of advancing crests, bent and broken by surface turbulence.
        const phase=fract(a*1.62+time*.197+z*.05+.125*jitter+.078*grain);
        const peak=Math.abs(phase-.5);
        const ridge=1-smooth(peak/(.086+.066*grain));
        const breaker=(.48+.78*fine)*ridge*(1-smooth((surf-.68)/.85));
        const ripple=clamp((noise(a*3+time*.22,z*50+time*1.4)-.65)*3);
        v+=breaker*water+.32*ripple;
        const froth=1-smooth(surf/spread);
        const web=1-smooth(Math.abs(fine*.58+jitter*.42-.52)*9);
        const lace=1-smooth(surf/(spread*2.35));
        v=Math.max(v, froth*(.8+.4*fixed)+lace*web*.86);
        v=mix(.17+.46*fixed+.27*bias,v,horizonMix);
      }
      if(row===0) v=u>vanishing ? .45+.21*fixed : 0;
      const n=Math.min(symbols.length-1,Math.floor(v*14+fixed*.9));
      if(n<1)continue;
      // Protect the wheel without obscuring the shoreline on the right.
      const clear=smooth((u-.18)/.53);
      const opacity=.27+.73*Math.max(clear,smooth((d-.46)*2.9)*.87);
      const alpha=washout*opacity*(.28+.69*clamp(v*1.13));
      if(alpha>.01) points.push({x,y,n,size,alpha});
    }
  }
  return points;
}
