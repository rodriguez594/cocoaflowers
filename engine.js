/* CocoaFlowers generation engine
   Same seed in, same artwork out. Every piece is drawn on a 32x32 pixel grid
   from a seeded random generator, so a piece's seed fixes its number, its
   traits and every pixel. */
(function(){
const N=32,OUT="#2a160c";

/* ---------- seeded randomness ---------- */
function hash(str){let h=1779033703^str.length;for(let i=0;i<str.length;i++){h=Math.imul(h^str.charCodeAt(i),3432918353);h=h<<13|h>>>19}
  h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);return(h^h>>>16)>>>0}
function rng(seed){let a=hash(seed)^hash(seed.split("").reverse().join("")+"~");const f=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};for(let i=0;i<8;i++)f();return f}
const pick=(r,list)=>{const tot=list.reduce((s,x)=>s+x.w,0);let v=r()*tot;for(const x of list){if((v-=x.w)<0)return x}return list[list.length-1]};
const jit=(r,a)=>(r()*2-1)*a;

/* ---------- drawing helpers ---------- */
const grid=()=>Array.from({length:N},()=>Array(N).fill(null));
const put=(G,x,y,c)=>{if(x>=0&&y>=0&&x<N&&y<N)G[y][x]=c};
const ell=(G,cx,cy,rx,ry,rot,cols,rib)=>{const c=Math.cos(rot),s=Math.sin(rot);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const px=x+.5-cx,py=y+.5-cy,u=(px*c+py*s)/rx,v=(-px*s+py*c)/ry;
    if(u*u+v*v<=1){const l=(px+py)/(rx+ry);let col=l<-.42?cols[0]:l>.28?cols[2]:cols[1];if(rib&&Math.abs(v)<.2&&Math.abs(u)<.85)col=rib;G[y][x]=col}}};
const line=(G,x0,y0,x1,y1,w,cols)=>{const n=Math.ceil(Math.hypot(x1-x0,y1-y0)*2);
  for(let i=0;i<=n;i++){const t=i/n,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t;for(let k=0;k<w;k++)put(G,Math.round(x)+k,Math.round(y),k===0?cols[0]:cols[1])}};
const outline=G=>{const O=G.map(r=>r.slice());for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!G[y][x]){
  if([[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>G[y+dy]?.[x+dx]&&G[y+dy][x+dx]!==OUT))O[y][x]=OUT}return O};
const sparkle=(G,r,n,col)=>{for(let i=0;i<n;i++){const x=2+Math.floor(r()*28),y=1+Math.floor(r()*28);
  if(!G[y][x]&&!G[y][x-1]&&!G[y][x+1]&&!G[y-1]?.[x]&&!G[y+1]?.[x]){G[y][x]=col;put(G,x-1,y,col+"99");put(G,x+1,y,col+"99");put(G,x,y-1,col+"99");put(G,x,y+1,col+"99")}}};

/* ---------- trait tables (w = how common) ---------- */
/* each product has its own standard background, plus rarer ones */
const BACK_CHOC={name:"Rose",w:34,c:"#f6cbd6"},BACK_FLOW={name:"Lemonade",w:34,c:"#fff6cc"};
const BACKS=[
  {name:"Blush",w:14,c:"#fbe0e6"},{name:"Mint",w:18,c:"#dcf5e8"},
  {name:"Lilac",w:14,c:"#ece3ff"},{name:"Sky",w:14,c:"#ddeeff"},{name:"Peach",w:10,c:"#ffe4d2"},
  {name:"Night",w:4,c:"#1c1a3a",night:true}];
const CHOCS=[
  {name:"Dark",w:40,c:["#a0603a","#7a4126","#5a2c18"],g:"#43200f"},
  {name:"Milk",w:30,c:["#d0966a","#a86e46","#7f4f2e"],g:"#5e3820"},
  {name:"White",w:15,c:["#fffaf0","#f1e2c6","#d8c4a0"],g:"#b8a27c"},
  {name:"Ruby",w:10,c:["#f8a0b8","#d35d80","#a83d60"],g:"#7c2a46"},
  {name:"Gold-dusted",w:5,c:["#ffe9a0","#d8a640","#a87a20"],g:"#6e4e12"}];
const WRAPS=[
  {name:"Majorelle blue",w:30,c:["#3a7ad6","#1e57b8","#153f86"]},
  {name:"Fez red",w:20,c:["#e0504a","#b8302c","#8a2020"]},
  {name:"Mint tile",w:15,c:["#4fc48c","#2a9a68","#1d734d"]},
  {name:"Saffron",w:12,c:["#ffb347","#e8902a","#b86a14"]},
  {name:"Rose",w:12,c:["#ff8fb1","#e8467a","#b52d5a"]},
  {name:"Midnight",w:9,c:["#4a4f86","#2c3060","#1a1d40"]}];
const FOILS=[
  {name:"Gold",w:60,c:["#fff1a8","#e9b430","#b9861c"]},
  {name:"Silver",w:30,c:["#ffffff","#c9ced6","#8f97a3"]},
  {name:"Rose gold",w:10,c:["#ffd9cf","#e8a090","#b8705f"]}];
const PATTERNS=[{name:"Zellige star",w:35},{name:"Rosette",w:25},{name:"Diamond",w:20},{name:"Crescent",w:10},{name:"Mosaic",w:10}];
const INKS=["#ffffff","#2fb7c4","#ffd93b","#ff8fb1","#7ee08a","#c9b6ff"];
const PETALS=[
  {name:"White",w:55,c:["#ffffff","#fbf3ea","#e8cfdc"]},
  {name:"Blush",w:25,c:["#ffeef3","#ffc9d8","#e89ab2"]},
  {name:"Lilac",w:12,c:["#f6efff","#dcc8ff","#b49be0"]},
  {name:"Golden",w:8,c:["#fffbe0","#ffe27a","#e0b02a"]}];
const FRUITS=[
  {name:"Lemon",w:60,c:["#fff6b0","#ffd93b","#dca000"]},
  {name:"Lime",w:20,c:["#e6ffb0","#9ad94a","#5f9a22"]},
  {name:"Meyer lemon",w:15,c:["#fff0b8","#ffc23b","#d98a00"]},
  {name:"Golden lemon",w:5,c:["#ffffff","#ffe066","#e0a020"],shiny:true}];

/* ---------- chocolate ---------- */
function chocolate(r,fixed){
  const T=fixed||{back:pick(r,[BACK_CHOC,...BACKS]),choc:pick(r,CHOCS),wrap:pick(r,WRAPS),foil:pick(r,FOILS),pattern:pick(r,PATTERNS),
    bitten:r()<.12,shiny:r()<.12};
  const ink=fixed?["#ffffff","#2fb7c4"]:(()=>{const a=INKS[Math.floor(r()*INKS.length)];let b;do b=INKS[Math.floor(r()*INKS.length)];while(b===a);return[a,b]})();
  const G=grid(),sq=T.choc.c,f=T.foil.c,w=T.wrap.c;
  for(let y=2;y<=11;y++)for(let x=6;x<=25;x++){const lx=(x-6)%7,ly=(y-2)%5;
    G[y][x]=(lx===6||ly===4)?T.choc.g:(lx===0||ly===0)?sq[0]:(lx===5||ly===3)?sq[2]:sq[1]}
  if(T.bitten)for(let y=1;y<=8;y++)for(let x=19;x<=27;x++){if(Math.hypot(x+.5-26,y+.5-2)<5.2+((x*7+y*3)%3)*.25)G[y][x]=null}
  for(let x=6;x<=25;x++){G[12][x]=x%3===0?f[0]:f[1];G[13][x]=x%4===1?f[1]:f[2]}
  for(let y=14;y<=29;y++)for(let x=6;x<=25;x++)G[y][x]=x<=7?w[0]:(x>=24||y===29)?w[2]:w[1];
  for(let x=8;x<=23;x++){G[15][x]=f[1];G[28][x]=f[2]}for(let y=15;y<=28;y++){G[y][8]=f[0];G[y][23]=f[2]}
  const cx=16,cy=21.5,P=T.pattern.name;
  for(let y=16;y<=27;y++)for(let x=9;x<=22;x++){const dx=Math.abs(x+.5-cx),dy=Math.abs(y+.5-cy),d=Math.hypot(dx,dy);let c=null;
    if(P==="Zellige star"){const s=(a,b)=>Math.max(dx,dy)<=a||dx+dy<=b;c=s(1,1.8)?f[0]:s(1.8,3.2)?ink[0]:s(2.7,4.8)?ink[1]:s(3.6,6.2)?ink[0]:null}
    else if(P==="Rosette"){const a=Math.atan2(dy,dx),R=3.2+1.6*Math.abs(Math.cos(a*4));c=d<1.4?f[0]:d<R-1.4?ink[1]:d<R?ink[0]:null}
    else if(P==="Diamond"){const m=dx+dy;c=m<=1.5?f[0]:m<=6?(Math.round(m)%2?ink[0]:ink[1]):null}
    else if(P==="Crescent"){c=(d<5&&Math.hypot(x+.5-cx-2,y+.5-cy+1)>=4)?ink[0]:(Math.hypot(x+.5-cx-2.5,y+.5-cy+1)<1.3?f[0]:null)}
    else{c=((x+y)%3===0&&(x*y)%2===0)?ink[0]:((x-y+30)%4===0?ink[1]:null)}
    if(c)G[y][x]=c}
  for(const[x,y]of[[10,17],[21,17],[10,26],[21,26]])if(P!=="Mosaic")G[y][x]=ink[1];
  const O=outline(G);
  if(T.shiny)sparkle(O,r,4,"#ffffff");
  if(T.back.night)sparkle(O,r,6,"#ffe9a0");
  return{grid:O,back:T.back.c,traits:fixed?[]:[["Background",T.back.name],["Chocolate",T.choc.name],["Wrapper",T.wrap.name],["Foil",T.foil.name],["Pattern",P],["Bite",T.bitten?"Bitten":"Whole"],["Shine",T.shiny?"Sparkling":"Plain"]]};
}

/* ---------- lemon flower ---------- */
function lemonFlower(r,fixed){
  const T=fixed||{back:pick(r,[BACK_FLOW,...BACKS]),petal:pick(r,PETALS),fruit:pick(r,FRUITS),
    blooms:pick(r,[{n:1,w:25},{n:2,w:50},{n:3,w:25}]).n,fruits:r()<.22?2:1,leaves:pick(r,[{n:1,w:20},{n:2,w:55},{n:3,w:25}]).n,bee:r()<.08};
  const j=fixed?()=>0:a=>jit(r,a),G=grid();
  const bx=j(1.5);
  line(G,3+bx,30,26+bx,3,2,["#7d9a3a","#4f6b22"]);
  const leafC=["#8fd16a","#55a63c","#2f7a2c"];
  [[9.5,19.5,.75,6,2.4],[25.5,14,-.55,5,2.2],[5,11,-.9,4.5,2]].slice(0,T.leaves).forEach(([x,y,a,rx,ry])=>ell(G,x+j(.8),y+j(.8),rx,ry,a+j(.15),leafC,"#2f7a2c"));
  const fc=T.fruit.c;
  if(T.fruits===2){ell(G,7,27,3.8,2.9,-.3,fc);put(G,6,24,"#4f6b22")}
  line(G,15,16,17,19,1,["#4f6b22","#4f6b22"]);
  const lx=19.5+j(.8),ly=23.5+j(.6);
  ell(G,lx,ly,7.4,5.4,-.35+j(.1),fc);
  put(G,Math.round(lx+6.5),Math.round(ly-2.5),"#8a9a2a");
  put(G,Math.round(lx-3.5),Math.round(ly-3.5),"#ffffff");put(G,Math.round(lx-2.5),Math.round(ly-4.5),"#ffffff");
  const bloom=(cx,cy)=>{for(let i=0;i<5;i++){const a=i*2*Math.PI/5-Math.PI/2;
      ell(G,cx+Math.cos(a)*3,cy+Math.sin(a)*3,2.5,2.3,a,T.petal.c)}
    ell(G,cx,cy,1.7,1.7,0,["#fff3a6","#ffd93b","#e8a400"]);
    for(let i=0;i<5;i++){const a=i*2*Math.PI/5-Math.PI/2+.63;put(G,Math.round(cx+Math.cos(a)*2.3-.5),Math.round(cy+Math.sin(a)*2.3-.5),"#e08a1e")}};
  [[9,9],[22,6.5],[27,16]].slice(0,T.blooms).forEach(([x,y])=>bloom(x+j(.7),y+j(.5)));
  if(T.bee){const x=4,y=3;[[0,0,"#ffd93b"],[1,0,"#2a160c"],[2,0,"#ffd93b"],[3,0,"#2a160c"],[1,-1,"#e6f4ff"],[2,-1,"#e6f4ff"],[4,0,"#2a160c"]].forEach(([dx,dy,c])=>put(G,x+dx,y+dy,c))}
  const O=outline(G);
  if(T.fruit.shiny)sparkle(O,r,4,"#ffffff");
  if(T.back.night)sparkle(O,r,6,"#ffe9a0");
  return{grid:O,back:T.back.c,traits:fixed?[]:[["Background",T.back.name],["Petals",T.petal.name],["Fruit",T.fruit.name],["Blossoms",String(T.blooms)],["Fruits on branch",String(T.fruits)],["Leaves",String(T.leaves)],["Visitor",T.bee?"Bee":"None"]]};
}

/* ---------- public API ---------- */
const NAMES={choc:"Marokkansk chokolade",flow:"Citronblomst"};
/* Danish display names for traits (internal names stay English) */
const DA={Rose:"Rosa",Lemonade:"Limonade",Blush:"Lyserød",Mint:"Mint",Lilac:"Syren",Sky:"Himmel",Peach:"Fersken",Night:"Nat",
  Dark:"Mørk",Milk:"Mælk",White:"Hvid",Ruby:"Ruby","Gold-dusted":"Guldstøv","Majorelle blue":"Majorelleblå","Fez red":"Fez-rød","Mint tile":"Mintflise",
  Saffron:"Safran",Midnight:"Midnat",Gold:"Guld",Silver:"Sølv","Rose gold":"Rosaguld","Zellige star":"Zellige-stjerne",Rosette:"Roset",Diamond:"Diamant",
  Crescent:"Halvmåne",Mosaic:"Mosaik",Golden:"Gylden",Lemon:"Citron",Lime:"Lime","Meyer lemon":"Meyer-citron","Golden lemon":"Gylden citron",
  Bitten:"Bidt",Whole:"Hel",Sparkling:"Funklende",Plain:"Mat",Bee:"Bi",None:"Ingen",
  Background:"Baggrund",Chocolate:"Chokolade",Wrapper:"Indpakning",Foil:"Folie",Pattern:"Mønster",Bite:"Bid",Shine:"Glans",
  Petals:"Kronblade",Fruit:"Frugt",Blossoms:"Blomster","Fruits on branch":"Frugter på grenen",Leaves:"Blade",Visitor:"Gæst"};
const da=t=>t.map(([k,v])=>[DA[k]||k,DA[v]||v]);
const CLASSIC={
  choc:{back:BACK_CHOC,choc:CHOCS[0],wrap:WRAPS[0],foil:FOILS[0],pattern:PATTERNS[0],bitten:false,shiny:false},
  flow:{back:BACK_FLOW,petal:PETALS[0],fruit:FRUITS[0],blooms:2,fruits:1,leaves:2,bee:false}};
/* one piece: kind "choc"|"flow", seed any string (e.g. checkout session id + index) */
function piece(kind,seed){
  const r=rng(kind+"|"+seed),art=kind==="choc"?chocolate(r):lemonFlower(r);
  const number=String((hash("no|"+kind+"|"+seed)^hash(seed+"|no"))>>>0).padStart(10,"0").slice(-7);
  return{kind,name:NAMES[kind],number,seed,...art,traits:da(art.traits)};
}
function classic(kind){const r=rng("classic");return kind==="choc"?chocolate(r,CLASSIC.choc):lemonFlower(r,CLASSIC.flow)}
function svg(G){return G.map((row,y)=>{let o="",x=0;while(x<N){const c=row[x];let e=x;while(e+1<N&&row[e+1]===c)e++;
  if(c)o+=`<rect x="${x}" y="${y}" width="${e-x+1}" height="1.04" fill="${c}"/>`;x=e+1}return o}).join("")}
function draw(ctx,G,size,ox,oy){const s=size/N;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(G[y][x]){ctx.fillStyle=G[y][x];
  ctx.fillRect(Math.floor(ox+x*s),Math.floor(oy+y*s),Math.ceil(s),Math.ceil(s))}}
/* a small perforated stamp icon, 14x16 */
function stampSvg(col){let o="";
  for(let y=0;y<16;y++)for(let x=0;x<14;x++){let c=null;const edge=x===0||x===13||y===0||y===15;
    if(edge)c=(x+y)%2===0?"#ffffff":null;else if(x===1||x===12||y===1||y===14)c="#ffffff";else c=col;
    if(c)o+=`<rect x="${x}" y="${y}" width="1.04" height="1.04" fill="${c}"/>`}
  [[6,5],[7,5],[5,6],[8,6],[5,7],[8,7],[6,8],[7,8]].forEach(([x,y])=>o+=`<rect x="${x}" y="${y}" width="1.04" height="1.04" fill="#ffffff"/>`);
  o+=`<rect x="6" y="6" width="2" height="2" fill="#ffd93b"/><rect x="6.5" y="9" width="1" height="3" fill="#ffffff"/><rect x="4" y="11" width="6" height="1" fill="#ffffff" opacity=".6"/>`;
  return o}
window.CocoaEngine={piece,classic,svg,draw,stampSvg,N,NAMES};
})();
