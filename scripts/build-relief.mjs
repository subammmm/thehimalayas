// Draws public/images/relief-*.webp: shaded relief of western Nepal, used on the home page and as the
// locator on each record. Rerun only to change the look or the area; the bounds must match src/lib/relief.ts.
// Elevation: Terrain Tiles on AWS Open Data (Mapzen, from SRTM and others). Not app dependencies, so first:
//   npm install --no-save sharp d3-contour
import sharp from 'sharp'; import {contours} from 'd3-contour'; import fs from 'fs';
fs.mkdirSync('.relief-cache', { recursive: true });
const Z=11,N=2**Z*256, px=l=>(l+180)/360*N, py=a=>{const r=a*Math.PI/180;return (1-Math.asinh(Math.tan(r))/Math.PI)/2*N};
const B={w:80.18,e:82.72,s:28.30,n:29.82};
const x0=Math.round(px(B.w)),x1=Math.round(px(B.e)),y0=Math.round(py(B.n)),y1=Math.round(py(B.s));
const W=x1-x0,H=y1-y0; const tx0=Math.floor(x0/256),tx1=Math.floor(x1/256),ty0=Math.floor(y0/256),ty1=Math.floor(y1/256);
const jobs=[];for(let x=tx0;x<=tx1;x++)for(let y=ty0;y<=ty1;y++)jobs.push([x,y]);
const el=new Float32Array(W*H);
while(jobs.length)await Promise.all(jobs.splice(0,16).map(async([x,y])=>{const f=`.relief-cache/${x}-${y}.png`;if(!fs.existsSync(f)){const r=await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${Z}/${x}/${y}.png`);if(!r.ok)throw r.status;fs.writeFileSync(f,Buffer.from(await r.arrayBuffer()))}
 const d=await sharp(f).removeAlpha().raw().toBuffer();for(let j=0;j<256;j++)for(let i=0;i<256;i++){const X=x*256+i-x0,Y=y*256+j-y0;if(X>=0&&Y>=0&&X<W&&Y<H){const k=(j*256+i)*3;el[Y*W+X]=d[k]*256+d[k+1]+d[k+2]/256-32768}}}));
let mn=1e9,mx=-1e9;for(const v of el){if(v<mn)mn=v;if(v>mx)mx=v}console.log(W,H,mn,mx);
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t), hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
// valley -> snow
const stops=[[0,'#8FB3AE'],[900,'#A9C4BB'],[2000,'#C6D3C8'],[3200,'#DADFD8'],[4400,'#ECEFEC'],[5600,'#FFFFFF'],[9000,'#FFFFFF']].map(([a,b])=>[a,hex(b)]);
const tint=e=>{for(let i=1;i<stops.length;i++)if(e<=stops[i][0]){const[a,ca]=stops[i-1],[b,cb]=stops[i];return mix(ca,cb,Math.max(0,(e-a)/(b-a)))}return stops.at(-1)[1]};
const mpp=156543.03*Math.cos(29.2*Math.PI/180)/2**Z, ink=hex('#1C3A44');
const out=Buffer.alloc(W*H*3); const az=315*Math.PI/180,alt=42*Math.PI/180,zf=1.5;
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const g=(X,Y)=>el[Math.min(H-1,Math.max(0,Y))*W+Math.min(W-1,Math.max(0,X))];
 const dx=(g(x+1,y)-g(x-1,y))/(2*mpp)*zf,dy=(g(x,y+1)-g(x,y-1))/(2*mpp)*zf;
 const n=Math.hypot(dx,dy,1);const L=(-dx*Math.sin(az)*Math.cos(alt)+dy*Math.cos(az)*Math.cos(alt)+Math.sin(alt))/n; // y down
 const flat=Math.sin(alt);let c=tint(g(x,y));if(L<flat)c=mix(c,ink,Math.min(.62,(flat-L)*.72));else c=mix(c,[255,255,255],Math.min(.6,(L-flat)*1.5));
 const k=(y*W+x)*3;for(let i=0;i<3;i++)out[k+i]=c[i]}
// contours from a half-res grid
const s=2,w=W>>1,h=H>>1,grid=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let a=0,c=0;for(let j=-2;j<=3;j++)for(let i=-2;i<=3;i++){const X=x*2+i,Y=y*2+j;if(X>=0&&Y>=0&&X<W&&Y<H){a+=el[Y*W+X];c++}}grid[y*w+x]=a/c}
const path=t=>contours().size([w,h]).thresholds([t])(grid)[0].coordinates.flatMap(p=>p.filter(r=>r.length>40).map(r=>'M'+r.map(([a,b])=>`${(a*s).toFixed(1)} ${(b*s).toFixed(1)}`).join('L')+'Z')).join('');
let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" fill="none" stroke="#1C3A44">`;
for(let t=1000;t<=7000;t+=1000)svg+=`<path d="${path(t)}" stroke-width="1.5" stroke-opacity=".3"/>`;svg+='</svg>';
const base=await sharp(out,{raw:{width:W,height:H,channels:3}}).composite([{input:Buffer.from(svg)}]).png().toBuffer();
for(const[wd,q]of[[2400,48],[1200,50]]){const i=await sharp(base).resize(wd).webp({quality:q}).toFile(`public/images/relief-${wd}.webp`);console.log(wd,i.height,i.size)}
