// Orthographic silhouettes viewed from underneath. Each wing has an upper arm,
// a trailing wrist and a fan of primary feathers. The projected spans shorten
// at the top of a stroke, while banking foreshortens one side more than the other.
const wrap=x=>x-Math.floor(x);
const clamp=x=>Math.min(1,Math.max(0,x));
const groups=[
  // initial position, apparent span, speed, heading, formation
  [.52,.27,.228,1,.64,[[0,0],[-.28,.03],[-.51,-.14],[-.12,.29],[-.39,.38]]],
  [.17,.77,.132,.77,.86,[[0,0],[-.24,.11],[-.31,-.1],[-.56,.04],[.08,.22],[-.24,.36],[-.57,.29]]],
  [.84,.71,.19,.89,.49,[[0,0],[-.23,.04],[-.41,.21],[.07,.27],[-.16,.37]]],
  [.87,.17,.095,.63,.83,[[0,0],[-.16,.02],[-.28,.16],[-.45,.1],[-.53,.26],[.05,.17],[-.1,.24],[-.21,.42]]],
  [.35,.95,.255,1.18,.53,[[0,0],[-.34,.12],[-.52,.34],[-.19,.36]]]
];

export function flock(w,h,time){
  const out=[], scale=Math.min(Math.max(w,h*.79),h*1.75);
  let id=0;
  for(const [x0,y0,size,speed,heading,group] of groups){
    for(const [dx,dy] of group){
      const seed=++id*3.732;
      const t=time*speed;
      const u=wrap((x0+dx+t*.054+.25)/1.5)*1.5-.25;
      const v=wrap((y0+dy-t*.067+.25)/1.5)*1.5-.25;
      const x=u*w+Math.sin(t*.77+seed)*scale*.024;
      const y=v*h+Math.cos(t*.69+seed)*scale*.028;
      const span=size*scale*(.9+.11*Math.sin(seed)+.14*Math.cos(t*.59+seed));
      if(x < -span || x>w+span || y< -span || y>h+span)continue;
      const theta=heading+.2*Math.sin(seed+t*.67);
      const cs=Math.cos(theta), sn=Math.sin(theta);
      const phase=t*(5.4+.36*Math.cos(seed))+seed;
      const strength=.18+.82*clamp(.55+Math.sin(t*1.34+seed));
      const bank=.29*Math.sin(t*.89+seed);
      const opacity=(.53+.36*clamp(span/220))*clamp((1-v)*9)*(.34+.66*clamp(y/(h*.16)));
      const count=Math.max(18,Math.min(58,Math.ceil(span/Math.max(5.6,scale*.006))));
      const step=1/count, ink=span*step;
      function dot(a,b,tone,k){
        out.push({x:x+span*(cs*a-sn*b),y:y+span*(sn*a+cs*b),
          size:ink*2.04,alpha:opacity*tone,n:5+Math.floor(9*wrap(seed+k*.618))});
      }
      for(const side of [-1,1]){
        const arm=.16+strength*.79*Math.sin(phase)+side*bank;
        const wrist=.18+strength*.98*Math.sin(phase-.82)+side*bank;
        const root=.22*Math.cos(arm);
        for(let i=1;i<=count/2;i++){
          const f=i*step*2, outer=clamp((f-.44)/.56);
          const a=.014+Math.min(f/.44,1)*root+outer*.266*Math.cos(wrist);
          const front=-.037-.058*Math.sin(Math.PI*f)+.116*outer**2+.05*outer*Math.sin(phase-.9)*strength;
          const fringe=outer>.4?.022*Math.cos(outer*44):0;
          const chord=(.122+.026*Math.sin(f*6))*(1-outer**2)+fringe;
          const n=Math.max(1,Math.round(chord/step));
          for(let j=0;j<n;j++)dot(side*a,front+j*step,.97-.26*j/n,i*71+j);
        }
      }
      // Neck, breast and tapered tail, all on the same flight axis.
      for(let j=0;j<=Math.floor(.406/step);j++){
        const b=-.177+j*step;
        const r=b<-.105?.018:b<.12?.018+.029*Math.cos((b-.005)*12):.018+(b-.12)*.53;
        for(let i=-Math.round(r/step);i<=Math.round(r/step);i++)
          dot(i*step,b,1,j*22+i);
      }
      dot(0,-.19,.9,5);
    }
  }
  return out;
}
