const c=document.getElementById("c"),ctx=c.getContext("2d");
c.width=c.height=256;
const W=256,H=256;

let seed=Math.random()*999999|0;
let SEA=0.5;

let HMAP=[],MMAP=[],TMAP=[],RIVER=[];

const seasons=[
  {name:"Зима", temp:-0.25},
  {name:"Весна", temp:0},
  {name:"Лето", temp:0.25},
  {name:"Осень", temp:0}
];
let season=0;

function hash(x,y,s){
  let h=x*374761393+y*668265263+s*982451653;
  h=(h^(h>>13))*1274126177;
  return ((h^(h>>16))>>>0)/4294967295;
}
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
function noise(x,y,s){
  const x0=Math.floor(x),y0=Math.floor(y);
  const xf=x-x0,yf=y-y0;
  return lerp(
    lerp(hash(x0,y0,s),hash(x0+1,y0,s),smooth(xf)),
    lerp(hash(x0,y0+1,s),hash(x0+1,y0+1,s),smooth(xf)),
    smooth(yf)
  );
}
function fbm(x,y,s){
  let v=0,a=1,f=1,m=0;
  for(let i=0;i<5;i++){
    v+=noise(x*f/220,y*f/220,s+i)*a;
    m+=a;a*=0.5;f*=2;
  }
  return v/m;
}

function normalize(m){
  let mn=1e9,mx=-1e9;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    mn=Math.min(mn,m[y][x]);
    mx=Math.max(mx,m[y][x]);
  }
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    m[y][x]=(m[y][x]-mn)/(mx-mn);
  }
}

function gen(){
  HMAP=[];MMAP=[];TMAP=[];RIVER=[];
  for(let y=0;y<H;y++){
    HMAP[y]=[];MMAP[y]=[];TMAP[y]=[];RIVER[y]=[];
    const lat=1-Math.abs((y/H)*2-1);
    for(let x=0;x<W;x++){
      HMAP[y][x]=fbm(x,y,seed);
      MMAP[y][x]=fbm(x,y,seed+100);
      TMAP[y][x]=lat;
      RIVER[y][x]=0;
    }
  }
  normalize(HMAP);
  normalize(MMAP);
}

function draw(){
  const seasonTemp=seasons[season].temp;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const h=HMAP[y][x],m=MMAP[y][x],t=TMAP[y][x]+seasonTemp;
    let col;
    if(h<SEA) col="#08306b";
    else if(h>0.8) col="#888";
    else if(t<0.2) col="#e6f7ff";
    else if(m>0.65&&t>0.6) col="#006400";
    else if(m>0.5) col="#228b22";
    else if(m<0.2&&t>0.5) col="#d2b48c";
    else col="#c2b280";
    ctx.fillStyle=col;
    ctx.fillRect(x,y,1,1);
  }
}

function loop(){
  draw();
  requestAnimationFrame(loop);
}

regen.onclick=()=>{
  seed=Math.random()*999999|0;
  gen();
};
seasonBtn.onclick=()=>{
  season=(season+1)%seasons.length;
};

setInterval(()=>season=(season+1)%seasons.length,10000);

gen();
loop();
