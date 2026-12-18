// ==================== 模块 A：经典孔明锁（碰撞 + 实时求解）====================
const U=0.58, EXT=2;
const MODES=[
  (i,j,n)=> i>0&&j>0,          // 0 对角
  (i,j,n)=> i+j>=n-1,          // 1 反对角
  (i,j,n)=> j>i,               // 2 上三角
  (i,j,n)=> i>j,               // 3 下三角
  (i,j,n)=> i>=j,              // 4 偏心
  (i,j,n)=> i<=j,              // 5 反偏心
  (i,j,n)=> i===0||j===0,      // 6 边框
  (i,j,n)=> i+j<=n-1           // 7 反斜线
];
function makeA(n,mode){
  const A=Array.from({length:n},()=>Array(n).fill(0));
  const fn=MODES[mode]||MODES[0];
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)A[i][j]=fn(i,j,n)?1:0;
  return A;
}
// 缩减为 4 款经典代表花样（原 8 款保留 4 款）
const CLASSIC=[
  {n:1,mode:0,name:'两木 · 入门锁',desc:'一横一纵，上下两层互补搭接。入门关，先熟悉操作：点击木条，它会沿轴向抽出。',cam:5.4,wood:'birch',star:1},
  {n:2,mode:1,name:'四木 · 四方锁',desc:'两横两纵，反对角咬合。四根木条互锁，移走阻挡的一根才能抽出下一根。',cam:6.2,wood:'birch',star:2},
  {n:3,mode:0,name:'六木 · 经典锁',desc:'三横三纵，对角咬合。经典六根规模，拆解顺序完全由碰撞决定。',cam:7.2,wood:'walnut',star:3},
  {n:5,mode:3,name:'十木 · 大师锁',desc:'五横五纵，下三角咬合。最大规模与最复杂阻挡，耐心求解。',cam:9.6,wood:'ebony',star:5}
];
function voxelsOf(bar,n,A){
  const out=[];
  if(bar.axis==='x'){
    const i=bar.index;
    for(let x=-EXT;x<n+EXT;x++){
      let z;
      if(x>=0&&x<n)z=A[i][x];else z=A[i][x<0?0:n-1];
      out.push([x,i,z]);
    }
  }else{
    const j=bar.index;
    for(let y=-EXT;y<n+EXT;y++){
      let z;
      if(y>=0&&y<n)z=1-A[y][j];else z=1-A[y<0?0:n-1][j];
      out.push([j,y,z]);
    }
  }
  return out;
}
function buildOccupied(barList,excludeKey,n,A){
  const set=new Set();
  for(const b of barList){
    if(b.key===excludeKey)continue;
    for(const v of voxelsOf(b,n,A))set.add(v[0]+','+v[1]+','+v[2]);
  }
  return set;
}
function maxTravel(bar,dir,occupied,limit){
  let d=0;
  while(d<limit){
    const nd=d+1;let hit=false;
    for(const [x,y,z] of bar.voxels){
      const nx=bar.axis==='x'?x+dir*nd:x;
      const ny=bar.axis==='y'?y+dir*nd:y;
      if(occupied.has(nx+','+ny+','+z)){hit=true;break;}
    }
    if(hit)break;
    d=nd;
  }
  return d;
}
function solve(barList,n,A){
  const memo=new Map();let nodes=0;
  function dfs(remaining){
    if(remaining.length===0)return [];
    if(++nodes>30000)return null;
    const sig=remaining.map(b=>b.key).sort().join('|');
    if(memo.has(sig))return memo.get(sig);
    for(const b of remaining){
      const occ=buildOccupied(remaining,b.key,n,A);
      for(const dir of [1,-1]){
        const d=maxTravel(b,dir,occ,n+EXT*2+2);
        if(d>=n+EXT){
          const rest=remaining.filter(x=>x!==b);
          const r=dfs(rest);
          if(r){const out=[{key:b.key,dir},...r];memo.set(sig,out);return out;}
        }
      }
    }
    memo.set(sig,null);return null;
  }
  return dfs(barList.slice());
}
function makeBarMesh(bar,mat,n){
  const g=new THREE.Group();
  const axis=bar.axis,idx=bar.index;
  const W=U*0.997;const LH=W/2;const dep=LH*0.999;
  const addBox=(l0,l1,z)=>{
    const len=l1-l0+1,mid=(l0+l1+1)/2;
    const geo=axis==='x'
      ? new THREE.BoxGeometry(len*U*0.999,W,dep)
      : new THREE.BoxGeometry(W,len*U*0.999,dep);
    const m=new THREE.Mesh(geo,mat),cz=(z-0.5)*LH;
    const cross=(idx+0.5)*U;
    if(axis==='x')m.position.set(mid*U,cross,cz);else m.position.set(cross,mid*U,cz);
    m.castShadow=true;m.receiveShadow=true;m.userData.key=bar.key;g.add(m);
  };
  const orig=new Map();
  for(const [x,y,z] of bar.voxels){const l=axis==='x'?x:y;orig.set(l,z);}
  const byLayer={};
  for(const [l,z] of orig){(byLayer[z]||(byLayer[z]=[])).push(l);}
  for(const z in byLayer){
    const ls=byLayer[z].sort((a,b)=>a-b);
    let a=ls[0],b=ls[0];
    const flush=()=>addBox(a,b,+z);
    for(let k=1;k<ls.length;k++){if(ls[k]===b+1)b=ls[k];else{flush();a=b=ls[k];}}
    flush();
  }
  // 外观与碰撞一致：木条两端只画所在的那一层（碰撞也只算这一层）。
  // 以前两端另一层也画出来，看着是整根厚度，抽出时会从别的木条中间穿过去
  root.add(g);return g;
}
// 经典锁状态
let cN=1,cA=[],cBars={},cAll=[],cRemoved=new Set(),cIdx=0,cUnlocked=0;
function classicLoad(idx){
  resetAssists();
  cIdx=idx;const lv=CLASSIC[idx];cN=lv.n;cA=makeA(lv.n,lv.mode);
  clearRoot();cBars={};cRemoved=new Set();cAll=[];
  for(let i=0;i<cN;i++)cAll.push({key:'x'+i,axis:'x',index:i});
  for(let j=0;j<cN;j++)cAll.push({key:'y'+j,axis:'y',index:j});
  const wood=WOODS[lv.wood]||WOODS.birch,lvTex=texFor(lv.wood);
  cAll.forEach((b,k)=>{
    b.voxels=voxelsOf(b,cN,cA);
    const tone=wood.tones[k%wood.tones.length];
    const material=new THREE.MeshStandardMaterial({map:lvTex,color:new THREE.Color(tone),roughness:.62,metalness:.02});
    cBars[b.key]=makeBarMesh(b,material,cN);
  });
  // 手机布局的取景（模型挪到面板外、太窄时拉远）由控制器的 fitView() 统一处理
  const d=lv.cam;
  camera.position.set(d,d*.82,d);controls.target.set(0,0,0);controls.update();
  setInfo(lv.name,lv.desc,classicStats());
  setMsg('点击木条，它会尝试沿轴向抽出；若被挡住，会停在接触点（算点错，超过 '+MISS_FREE+' 次扣 1 星）。','');
  hideWin();
  refreshClassicUI();
}
function classicStats(){return '剩余木条：'+(cAll.length-cRemoved.size)+' / '+cAll.length+scoreInfo();}
function refreshClassicUI(){
  document.getElementById('stats').textContent=classicStats();
  renderGrid(CLASSIC,cIdx,'classic');
  document.getElementById('btnHint').style.display='';
  document.getElementById('btnDemo').classList.add('hide');
  document.getElementById('btnPrev').classList.add('hide');
  document.getElementById('btnNext').classList.add('hide');
}
// 方向的说法（按默认视角）：横木条沿 X 轴（+1 向右），竖木条沿 Y 轴（+1 向上）
function dirName(axis,dir){return axis==='x'?(dir>0?'向右':'向左'):(dir>0?'向上':'向下');}
function classicAttempt(key){
  if(busy||cRemoved.has(key))return;
  const b=cAll.find(x=>x.key===key);
  const active=cAll.filter(x=>!cRemoved.has(x.key));
  const occ=buildOccupied(active,key,cN,cA);
  const limit=cN+EXT*2+2;
  const d1=maxTravel(b,1,occ,limit),d2=maxTravel(b,-1,occ,limit);
  let dir,dist;
  if(d1>=d2){dir=1;dist=d1;}else{dir=-1;dist=d2;}
  const need=cN+EXT;
  if(dist>=need){
    cRemoved.add(key);
    setMsg(b.key.toUpperCase()+' 已'+dirName(b.axis,dir)+'抽出 —— 路径畅通，没有碰到别的木条。','ok');
    animateBar(key,b.axis,dir,dist,700,()=>{
      if(cRemoved.size===cAll.length){
        setMsg('全部木条拆解完成！','');setTimeout(ifSameLoad(loadGen,onLevelComplete),320);
      }
    });
  }else{
    bumpMiss(); // 被挡住 = 点错
    const why=dist>0
      ?dirName(b.axis,dir)+'最多能移动 '+dist+' 格，再往前就碰到别的木条，停在接触点。'
      :(b.axis==='x'?'左右':'上下')+'两边都被别的木条挡着，一格也动不了。';
    setMsg(b.key.toUpperCase()+' 被挡住了：'+why+missTail(),'err');
    animateBar(key,b.axis,dir,Math.max(0,dist),380,()=>{
      const g=cBars[key],p=g.position.clone();animateBack(g,p,b.axis,dir);
    });
  }
  document.getElementById('stats').textContent=classicStats();
}
function animateBar(key,axis,dir,distVox,duration,done){
  const g=cBars[key],start=g.position.clone(),end=start.clone();
  if(axis==='x')end.x+=dir*distVox*U;else end.y+=dir*distVox*U;
  const t0=performance.now(),gen=loadGen;busy=true;
  function tick(now){
    if(gen!==loadGen)return; // 已切关/重开：作废
    let t=Math.min((now-t0)/duration,1);const e=1-Math.pow(1-t,3);
    g.position.lerpVectors(start,end,e);
    if(t<1)requestAnimationFrame(tick);
    else{busy=false;done&&done();}
  }
  requestAnimationFrame(tick);
}
function animateBack(g,p,axis,dir){
  const t0=performance.now(),gen=loadGen;busy=true;
  function tick(now){
    if(gen!==loadGen)return;
    const t=Math.min((now-t0)/260,1);
    const back=Math.sin(t*Math.PI)*.12;
    g.position.copy(p);
    if(axis==='x')g.position.x-=dir*back;else g.position.y-=dir*back;
    if(t<1)requestAnimationFrame(tick);else{g.position.copy(p);busy=false;}
  }
  requestAnimationFrame(tick);
}
function classicHint(){
  bumpAssist();
  document.getElementById('stats').textContent=classicStats();
  const remaining=cAll.filter(b=>!cRemoved.has(b.key));
  setMsg('正在搜索可行解…','');
  setTimeout(ifSameLoad(loadGen,()=>{
    const sol=solve(remaining,cN,cA);
    if(!sol){setMsg('当前状态无解，试试重置本关。','err');return;}
    const k=sol[0].key;
    const sb=cAll.find(x=>x.key===k);
    setMsg('求解器给出下一步：把 '+k.toUpperCase()+' '+dirName(sb.axis,sol[0].dir)+'抽出，之后仍有完整解。','ok');
    const g=cBars[k];let n=0;
    const blink=setInterval(()=>{g.visible=(n++%2===0);if(n>=10){clearInterval(blink);g.visible=true;}markSceneDirty();},140);
  }),30);
}
