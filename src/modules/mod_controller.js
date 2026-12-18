// ==================== 统一调度控制器 ====================
let tab='classic',jIdx=0,kIdx=0,gIdx=0;
function setInfo(name,desc,stats){
  document.getElementById('name').textContent=name;
  document.getElementById('desc').textContent=desc;
  document.getElementById('stats').textContent=stats;
}
function setMsg(t,c){const m=document.getElementById('msg');m.textContent=t;m.className='msg'+(c?' '+c:'');}
function hideWin(){document.getElementById('winModal').classList.remove('show');}

const TAB_META={
  classic:{ttl:'经典孔明锁',sub:'由易到难 · 逐格碰撞 · 实时求解'},
  joinery:{ttl:'榫卯结构',sub:'由易到难 · 遵循榫卯原理逐件拆解'},
  knot:{ttl:'榫卯锁',sub:'由易到难 · 榫卯木件拼成的互锁关卡'},
  gallery:{ttl:'图解锁',sub:'14款经典 · 按教程图解由易到难拆解'}
};
function loadCurrent(){
  const meta=TAB_META[tab];
  document.getElementById('ttl').textContent=meta.ttl;
  document.getElementById('sub').textContent=meta.sub;
  // 最后一个参数前的数字是该分类的默认镜头距离；关卡自带 cam 时以关卡为准
  if(tab==='classic'){classicLoad(cIdx);}
  else if(tab==='joinery'){stepLoad(J[jIdx],jIdx,J,8.4,'joinery');}
  else if(tab==='knot'){stepLoad(KNOT[kIdx],kIdx,KNOT,8.0,'knot');}
  else{stepLoad(G[gIdx],gIdx,G,8.4,'gallery');}
  fitView(true);
  document.getElementById('winModal').classList.remove('show');
  lastPlayed={tab,id:lvId(curList()[curIdx()])};saveProgress();
}
// 打开时回到上次玩的关卡（关卡还在且已解锁时）
function restoreLast(){
  if(!lastPlayed||!TAB_META[lastPlayed.tab])return;
  const i=listOf(lastPlayed.tab).findIndex(l=>lvId(l)===lastPlayed.id);
  if(i<0||!isUnlocked(lastPlayed.tab,i))return;
  tab=lastPlayed.tab;setCurIdx(i);
  document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
}

// 设置当前 Tab 的关卡索引
function setCurIdx(i){
  if(tab==='classic')cIdx=i;else if(tab==='joinery')jIdx=i;else if(tab==='knot')kIdx=i;else gIdx=i;
}
// ---- Tab 切换 ----
document.querySelectorAll('.tabs button').forEach(btn=>{
  btn.addEventListener('click',()=>{
    if(btn.classList.contains('active'))return;
    document.querySelectorAll('.tabs button').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    tab=btn.dataset.tab;
    // 定位到该类的第一个未通关关卡
    const list=curList();
    let target=0;
    for(let i=0;i<list.length;i++){if(!(getStars(tab,i)>0)){target=i;break;} target=Math.min(i+1,list.length-1);}
    setCurIdx(target);
    loadCurrent();
  });
});

// ---- 关卡卡片点击（受解锁限制）----
document.getElementById('levelGrid').addEventListener('click',e=>{
  const card=e.target.closest('.lv-card');
  if(!card||card.classList.contains('locked'))return;
  setCurIdx(Number(card.dataset.idx));
  loadCurrent();
});

// ---- 操作按钮 ----
document.getElementById('btnHint').addEventListener('click',()=>{if(tab==='classic')classicHint();});
document.getElementById('btnDemo').addEventListener('click',()=>{
  if(busy||!demoActive())return;
  bumpAssist();shake(sDemo.part,sDemo.shake);setMsg(sDemo.msg,'warn');
});
document.getElementById('btnPrev').addEventListener('click',()=>{animateStep(sStep-1);setMsg('已复原上一步。','');});
// 「拆解一步」直接演示下一步，算一次辅助
document.getElementById('btnNext').addEventListener('click',()=>{
  if(busy||sStep>=sSteps.length)return;
  const st=sSteps[sStep];if(!st)return;
  bumpAssist();animateStep(sStep+1);setMsg(st.label+'　'+(st.note||''),'ok');
});
document.getElementById('btnReset').addEventListener('click',()=>loadCurrent());

// ---- 通关弹窗 ----
document.getElementById('winBtn').addEventListener('click',()=>{
  document.getElementById('winModal').classList.remove('show');
  const list=curList();
  let idx=curIdx();
  if(idx===list.length-1)idx=0; // 全部通关后重玩第一关
  else idx=idx+1;
  setCurIdx(idx);
  loadCurrent();
});
document.getElementById('winReplay').addEventListener('click',()=>{
  document.getElementById('winModal').classList.remove('show');
  loadCurrent();
});

// ---- 手机布局的取景 ----
// 竖屏面板在底部、横拿手机时面板在左侧：把模型挪到面板和顶部 Tab 以外区域的中央，
// 区域太小放不下时把镜头拉远（雾的距离、最远缩放距离跟着放大）。桌面布局不调整。
// 两个条件与 template.html 里手机布局的 @media 相同，改一边时另一边一起改。
// fresh=true：关卡刚载入，模块按原距离摆好了镜头；false：窗口尺寸或横竖屏变了，保留玩家当前的缩放
const MQ_SHORT=matchMedia('(orientation: landscape) and (max-height: 500px)');
const MQ_PORTRAIT=matchMedia('(max-width: 720px)');
const panelEl=document.querySelector('.panel'),tabsEl=document.querySelector('.tabs');
let viewF=1; // 当前的镜头拉远倍数
function fitView(fresh){
  const W=innerWidth,H=innerHeight;
  let f=1,ox=0,oy=0;
  if(MQ_SHORT.matches||MQ_PORTRAIT.matches){
    const p=panelEl.getBoundingClientRect();
    let x0=0,y0=tabsEl.getBoundingClientRect().bottom,x1=W,y1=H; // 模型可用的区域
    if(MQ_SHORT.matches)x0=p.right;                               // 面板在左
    else y1=p.bottom-(parseFloat(getComputedStyle(panelEl).maxHeight)||p.height); // 面板在下：按面板最高时的上沿算，面板内容变化时模型不跟着跳
    // 桌面上模型大约占画面高度的 45%；这里让它不超过可用区域短边的 62%
    f=Math.max(1,.45*H/(.62*Math.max(1,Math.min(x1-x0,y1-y0))));
    ox=W/2-(x0+x1)/2;oy=H/2-(y0+y1)/2;
  }
  const k=fresh?f:f/viewF;viewF=f;
  if(k!==1)camera.position.sub(controls.target).multiplyScalar(k).add(controls.target);
  controls.maxDistance=30*f;scene.fog.near=18*f;scene.fog.far=40*f;
  camera.aspect=W/H;
  if(ox||oy)camera.setViewOffset(W,H,ox,oy,W,H);else camera.clearViewOffset();
  camera.updateProjectionMatrix();
  markViewDirty();
}

// ---- 3D 点击拾取 ----
// 按下和抬起几乎在同一点才算点击；中途有第二根手指按下（双指缩放）的这次不算，
// 否则双指缩放时不动的那根手指抬起会被当成点击，误拆部件
const ray=new THREE.Raycaster(),mouse=new THREE.Vector2();let down=null;
const pointers=new Set(); // 正按着的手指/鼠标
renderer.domElement.addEventListener('pointerdown',e=>{pointers.add(e.pointerId);down=pointers.size===1?[e.clientX,e.clientY]:null;});
addEventListener('pointerup',e=>{pointers.delete(e.pointerId);});
addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);down=null;});
renderer.domElement.addEventListener('pointerup',e=>{
  if(!down)return;const mv=Math.hypot(e.clientX-down[0],e.clientY-down[1]);down=null;
  if(mv>6)return;
  mouse.x=e.clientX/innerWidth*2-1;mouse.y=-(e.clientY/innerHeight)*2+1;
  ray.setFromCamera(mouse,camera);
  // 跳过已拆出的部件（它们还留在画面上），选中它后面第一个还在锁里的部件
  const h=ray.intersectObjects(root.children,true).find(x=>{
    const k=x.object.userData.key;
    return k&&(tab==='classic'?!cRemoved.has(k):!stepPartDone(k));
  });
  if(!h)return;
  const k=h.object.userData.key;
  if(tab==='classic')classicAttempt(k);else stepPick(k);
});

// ---- 初始化 ----
loadProgress();
restoreLast();
if(LITE)document.getElementById('hintBar').textContent='单指拖动旋转 · 双指缩放 · 点击部件拆解';
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);fitView(false);}); // 含手机横竖屏切换
document.addEventListener('visibilitychange',()=>{if(!document.hidden)markViewDirty();});
controls.addEventListener('change',markViewDirty); // 拖动、滚轮缩放
// 按需渲染（说明见 template.html 的 markSceneDirty）：
// 只在视角变化、物体变化、动画进行中时重画；动画结束后补画一帧，保证最后的位置画出来
let busyPrev=false;
function render(){
  requestAnimationFrame(render);
  const camMoved=controls.update();          // 阻尼惯性还在转时返回 true
  const objMoved=sceneDirty||busy||busyPrev;
  busyPrev=busy;
  if(objMoved||camMoved||viewDirty){
    renderer.shadowMap.needsUpdate=objMoved; // 物体没动时阴影沿用上一次的
    renderer.render(scene,camera);
  }
  sceneDirty=viewDirty=false;
}
loadCurrent();render();

// ---- PWA 离线缓存 ----
// 用 http(s) 打开 dist/ 时注册 sw.js：之后断网也能打开，「添加到主屏幕」后像 App 一样全屏运行。
// 双击打开（file://）、局域网 http（不是 https/localhost）浏览器不提供 serviceWorker，直接跳过；
// 目录里没有 sw.js（比如直接用 BurrPuzzle.html）时注册失败，也不影响游戏
if('serviceWorker' in navigator&&location.protocol!=='file:'){
  addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{});});
}
