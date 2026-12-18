// ==================== 模块 B：榫卯结构图鉴（8 种，完整保留）====================
const J=[];
// 1 直榫（透榫）
J.push({name:'直榫 · 透榫',star:1,cam:6.4,tag:'#d9b68a',desc:'方榫穿过方孔并露出。最古老的榫卯之一，靠公差配合咬合，可沿轴向直接拔出。常用于梁柱与框架。',
 build(root){
  const A=group('A');
  box(1.2,1,1,-.9,0,0,M[0],'A',A);box(1.2,1,1,.9,0,0,M[0],'A',A);
  box(.6,1,.2,0,0,.4,M[0],'A',A);box(.6,1,.2,0,0,-.4,M[0],'A',A);root.add(A);
  const B=group('B');box(.46,2.2,.46,0,1.3,0,M[1],'B',B);box(.56,1,.56,0,-.3,0,M[1],'B',B);root.add(B);
  return {steps:[{part:'B',d:[0,2.8,0],label:'沿轴向向上拔出榫头',note:'方榫只能沿孔轴方向退出；横向被四壁锁住。'}],
   demo:{part:'B',shake:[1,0,0],msg:'横向拔不动！方榫被方孔四壁约束，只能沿轴向直立退出。'}};
 }});
// 2 燕尾榫
J.push({name:'燕尾榫',star:1,cam:6.4,tag:'#a9764d',desc:'榫头呈梯形（外宽内窄），滑入同形燕尾槽后，垂直方向被斜面锁死，只能沿槽的轴向滑出。抽屉、箱体的经典做法。',
 build(root){
  const s=new THREE.Shape();
  s.moveTo(-1.3,-.5);s.lineTo(1.3,-.5);s.lineTo(1.3,.5);
  s.lineTo(.24,.5);s.lineTo(.4,.06);s.lineTo(-.4,.06);s.lineTo(-.24,.5);
  s.lineTo(-1.3,.5);s.closePath();
  const A=extrude(s,1.6,M[0],'A',root);A.position.z=0;
  const t=new THREE.Shape();t.moveTo(-.38,.08);t.lineTo(.38,.08);t.lineTo(.22,.49);t.lineTo(-.22,.49);t.closePath();
  const B=extrude(t,1.5,M[1],'B',root);B.position.z=0;
  return {steps:[{part:'B',d:[0,0,-2.4],label:'沿燕尾槽轴向滑出榫头',note:'梯形斜面只允许沿槽方向滑动，这是机械自锁的关键。'}],
   demo:{part:'B',shake:[0,1,0],msg:'垂直拔不出来！燕尾的梯形斜面把榫头锁在槽里，只能顺着槽滑出。'}};
 }});
// 3 楔钉榫
J.push({name:'楔钉榫',star:3,cam:7.6,tag:'#7d5335',desc:'两根木料各削出阶梯舌片互相搭接，再横向打入楔钉锁死。拔掉楔钉两半才能分开。传统圈椅扶手、弧形构件的接法。',
 build(root){
  const A=group('A');box(1.2,.5,.7,-1.3,0,0,M[0],'A',A);box(.8,.26,.7,-.3,.13,0,M[0],'A',A);root.add(A);
  const B=group('B');box(1.2,.5,.7,1.3,0,0,M[1],'B',B);box(.8,.26,.7,.3,-.13,0,M[1],'B',B);root.add(B);
  const C=group('C');box(.18,.95,.18,0,0,0,M[2],'C',C);root.add(C);
  return {steps:[
   {part:'C',d:[0,1.5,0],label:'向上拔出楔钉',note:'楔钉是锁定件，先取出它，搭接口的垂直约束才解除。'},
   {part:'A',d:[-2.3,0,0],label:'向左移开左半木料',note:'舌片搭接只靠楔钉固定，取钉后可沿搭接方向分离。'},
   {part:'B',d:[2.3,0,0],label:'向右移开右半木料',note:'两半完全分开。'}],
   demo:{part:'A',shake:[0,1,0],msg:'楔钉还插着！横销锁住了搭接舌片，必须先拔钉。'}};
 }});
// 4 十字穿销
J.push({name:'十字穿销榫',star:2,cam:7.6,tag:'#d9b68a',desc:'两根方木上下十字叠放，用一枚方销贯穿锁定。拔销后两木即可各自移开。家具中常见的可拆十字连接。',
 build(root){
  const sa=frame(3,.4);holeBox(sa,0,0,.36,.36);
  const A=extrude(sa,.4,M[0],'A',root);A.position.z=-.22;
  const sb=frame(.4,3);holeBox(sb,0,0,.36,.36);
  const B=extrude(sb,.4,M[1],'B',root);B.position.z=.22;
  const P=group('P');box(.32,.32,1.3,0,0,0,M[2],'P',P);root.add(P);
  return {steps:[
   {part:'P',d:[0,0,1.4],label:'沿轴向拔出方销',note:'销是唯一锁定件，抽出后十字连接即解除。'},
   {part:'B',d:[0,2.3,0],label:'向上移开竖木',note:'无销约束，竖木可沿自身方向移走。'},
   {part:'A',d:[2.3,0,0],label:'向右移开横木',note:'十字连接完全拆解。'}],
   demo:{part:'A',shake:[1,0,0],msg:'方销还穿着！销贯穿两根木料，拔销前谁都动不了。'}};
 }});
// 5 圆榫定位
J.push({name:'圆榫 · 定位榫',star:3,tag:'#a9764d',desc:'两块木板端面对接，靠两枚圆木榫插入圆孔定位并传递剪力。在现代板式家具中应用极广，也是可拆连接。',
 build(root){
  const s1=frame(1.6,.5);holeCircle(s1,-.35,.35,.14);holeCircle(s1,-.35,-.35,.14);
  const A=extrude(s1,1.2,M[0],'A',root);A.rotation.y=Math.PI/2;A.position.set(-.85,0,0);
  const s2=frame(1.6,.5);holeCircle(s2,.35,.35,.14);holeCircle(s2,.35,-.35,.14);
  const B=extrude(s2,1.2,M[1],'B',root);B.rotation.y=Math.PI/2;B.position.set(.85,0,0);
  const mk=(z,k)=>{const g=group(k);const c=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,1.0,16),M[2]);c.rotation.z=Math.PI/2;c.castShadow=true;c.userData.key=k;g.add(c);g.position.z=z;root.add(g);return g;};
  mk(.35,'P1');mk(-.35,'P2');
  return {steps:[
   {part:'P1',d:[-2.1,0,0],label:'拔出第一枚圆榫',note:'圆榫靠过盈配合固定，沿轴线平直拔出。'},
   {part:'P2',d:[-2.1,0,0],label:'拔出第二枚圆榫',note:'两榫都取出后，板间再无连接。'},
   {part:'B',d:[1.9,0,0],label:'移开右侧木板',note:'圆榫定位完成拆解。'}],
   demo:{part:'B',shake:[0,1,0],until:2,msg:'圆榫还插着！两枚榫把木板定位，先拔榫才能分板。'}};
 }});
// 6 龙凤榫（企口拼接）
J.push({name:'龙凤榫 · 企口',star:2,cam:7.6,tag:'#7d5335',desc:'一块板边缘削出长榫舌，另一块开长槽，榫舌嵌入槽内。沿板长方向滑入滑出，用于大幅面拼板，能防止翘曲。',
 build(root){
  const A=group('A');box(1,.4,1.6,-.7,0,0,M[0],'A',A);box(.3,.2,1.6,.15,0,0,M[0],'A',A);root.add(A);
  const B=group('B');box(1,.1,1.6,.7,.15,0,M[1],'B',B);box(1,.1,1.6,.7,-.15,0,M[1],'B',B);root.add(B);
  return {steps:[
   {part:'A',d:[0,0,-2],label:'沿板长方向滑出榫舌板',note:'企口必须沿长度方向滑动，横向会被榫肩挡住。'},
   {part:'B',d:[0,0,2],label:'移开开槽板',note:'两板分离。'}],
   demo:{part:'A',shake:[1,0,0],msg:'横向拉不开！企口榫舌被槽壁约束，只能沿板长方向滑出。'}};
 }});
// 7 走马销（旋转锁止）
J.push({name:'走马销 · 旋转锁',star:4,tag:'#d9b68a',desc:'扁销穿过方孔后旋转90°，销帽横过来被孔口卡住，无法直接退出。先将销转回对齐方向才能拔出。传统家具的可拆挂销。',
 build(root){
  const s=frame(2.2,1.4);holeBox(s,0,0,.42,.42);
  const A=extrude(s,.32,M[0],'A',root);
  const B=group('B');box(1.2,1.4,.35,0,0,.45,M[1],'B',B);root.add(B);
  const P=group('P');
  box(.15,.38,1.1,0,0,0,M[2],'P',P);
  box(.62,.15,.14,0,0,-.3,M[2],'P',P);
  root.add(P);
  return {steps:[
   {part:'P',rot:[0,0,Math.PI/2],label:'旋转销90°，让销帽对齐方孔',note:'销帽横置时被孔口卡住；转回竖直方向才能通过方孔。'},
   {part:'P',d:[0,0,-1.4],label:'拔出走马销',note:'对齐后销可沿轴向退出。'},
   {part:'B',d:[0,0,1.6],label:'移开挂板',note:'拆解完成。'}],
   demo:{part:'P',shake:[0,0,1],msg:'销帽横着卡在孔口！必须先旋转90°对齐方孔，才能拔出。'}};
 }});
// 8 格角榫（45°斜接）
J.push({name:'格角榫 · 45°斜接',star:4,tag:'#a9764d',desc:'两根方木端部各削45°斜面相拼，接缝内藏暗榫加强。外观只见一条斜线，是框类家具的经典转角做法。',
 build(root){
  const s1=new THREE.Shape();s1.moveTo(-1.6,-.3);s1.lineTo(.9,-.3);s1.lineTo(1.6,.3);s1.lineTo(-1.6,.3);s1.closePath();
  const A=extrude(s1,.6,M[0],'A',root);
  const s2=new THREE.Shape();s2.moveTo(.9,-.3);s2.lineTo(2.6,-.3);s2.lineTo(2.6,.3);s2.lineTo(1.6,.3);s2.closePath();
  const B=extrude(s2,.6,M[1],'B',root);
  const P=group('P');box(.16,.3,.85,1.25,0,0,M[2],'P',P);root.add(P);
  return {steps:[
   {part:'P',d:[0,0,1.2],label:'拔出接缝内的暗榫',note:'暗榫横跨斜接缝，取出后两半才能分开。'},
   {part:'A',d:[-1.7,0,0],label:'向左移开斜接木',note:'45°斜面相贴，沿轴向即可分离。'},
   {part:'B',d:[1.7,0,0],label:'向右移开斜接木',note:'格角榫拆解完成。'}],
   demo:{part:'A',shake:[0,1,0],msg:'暗榫还横在接缝里！先拔暗榫，否则斜面被锁住。'}};
 }});
// 由易到难排序（兼顾拆解步数与原理复杂度）
J.sort((a,b)=>a.star-b.star);

// ==================== 步骤式拆解引擎（榫卯 / 榫卯锁 共用）====================
let sCur=0,sStep=0,sP={},sHome={},sSteps=[],sDef=null,sDemo=null;
function setHome(){for(const k in sP)sHome[k]={p:sP[k].position.clone(),q:sP[k].quaternion.clone()};}
// 步骤的写法：
//   d:[dx,dy,dz]   平移
//   rot:[rx,ry,rz] 绕部件自身原点、按整体坐标轴旋转（弧度），如竖柱原地转 90° 写 rot:[0,Math.PI/2,0]
//   part 为 'ROOT'/'ALL' 时，整体绕竖直轴（Y）旋转 rot[1]（教程中的"水平旋转180°"）
function stateAt(n){
  const st={};for(const k in sHome)st[k]={p:sHome[k].p.clone(),q:sHome[k].q.clone()};
  st.__rootY=0; // 整体绕Y轴旋转累计
  for(let i=0;i<n&&i<sSteps.length;i++){
    const s=sSteps[i];
    if(s.part==='ROOT'||s.part==='ALL'){if(s.rot)st.__rootY+=s.rot[1]||0;continue;}
    const t=st[s.part];if(!t)continue;
    if(s.d)t.p.add(new THREE.Vector3(s.d[0],s.d[1],s.d[2]));
    if(s.rot)t.q.premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(s.rot[0]||0,s.rot[1]||0,s.rot[2]||0)));
  }
  return st;
}
function applyState(st){
  root.rotation.y=st.__rootY||0;
  for(const k in st){if(k==='__rootY')continue;if(sP[k]){sP[k].position.copy(st[k].p);sP[k].quaternion.copy(st[k].q);}}
}
function animateStep(n){
  if(busy||n<0||n>sSteps.length)return;
  const from=stateAt(sStep),to=stateAt(n);sStep=n;busy=true;updateStepUI();
  const t0=performance.now(),dur=650,gen=loadGen;
  function tick(now){
    if(gen!==loadGen)return; // 已切关/重开：作废，不再改动新关卡的部件
    let t=Math.min(1,(now-t0)/dur),e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
    root.rotation.y=(from.__rootY||0)+((to.__rootY||0)-(from.__rootY||0))*e;
    for(const k in to){if(k==='__rootY'||!sP[k])continue;
      sP[k].position.lerpVectors(from[k].p,to[k].p,e);
      sP[k].quaternion.copy(from[k].q).slerp(to[k].q,e);
    }
    if(t<1)requestAnimationFrame(tick);
    else{
      busy=false;
      if(sStep>=sSteps.length){setMsg('拆解完成！全部榫卯约束已解除。','ok');setTimeout(ifSameLoad(gen,onLevelComplete),200);}
      updateStepUI();
    }
  }
  requestAnimationFrame(tick);
}
function stepLoad(def,idx,list,cam,mode){
  resetAssists();
  root.rotation.y=0;
  sCur=idx;sStep=0;clearRoot();sP={};sDef=def;
  const built=def.build(root)||{};sSteps=built.steps||[];sDemo=built.demo||null;
  root.traverse(o=>{if(o.userData.key&&!sP[o.userData.key])sP[o.userData.key]=o;});
  setHome();applyState(stateAt(0));
  // 镜头距离：关卡自带 cam 优先（不随排序变化），否则用调用方给的默认值
  // 手机布局的取景（模型挪到面板外、太窄时拉远）由控制器的 fitView() 统一处理
  const d=def.cam||cam||8.4;
  camera.position.set(d,d*.72,d);controls.target.set(0,0,0);controls.update();
  setInfo(def.name,def.desc,'');
  setMsg('点击能拆的部件开始拆解。「拆解一步」「错误演示」算辅助，点错超过 '+MISS_FREE+' 次扣 1 星。','');
  hideWin();updateStepUI();
  renderGrid(list,idx,mode||'joinery');
}
// 错误演示只在它说的情况还成立时可用：demo.until = 完成几步后失效（如锁定件拔出后），默认 1
function demoActive(){return !!sDemo&&sStep<(sDemo.until||1);}
// 部件的步骤全部完成、且其中有平移（已拆出）→ 不再参与点击，点击会穿过它选中后面的部件
function stepPartDone(k){
  let last=-1,moved=false;
  sSteps.forEach((s,i)=>{if(s.part===k){last=i;if(s.d)moved=true;}});
  return moved&&last<sStep;
}
function updateStepUI(){
  document.getElementById('btnPrev').disabled=busy||sStep===0;
  document.getElementById('btnNext').disabled=busy||sStep>=sSteps.length;
  document.getElementById('btnHint').style.display='none';
  document.getElementById('btnDemo').classList.toggle('hide',!sDemo);
  document.getElementById('btnDemo').disabled=busy||!demoActive();
  document.getElementById('btnPrev').classList.remove('hide');
  document.getElementById('btnNext').classList.remove('hide');
  document.getElementById('stats').textContent=(sStep>=sSteps.length?'已完全拆解 · 可点「重新开始」重来':'步骤：'+sStep+' / '+sSteps.length)+scoreInfo();
}
function shake(key,dir){
  const o=sP[key];if(!o||busy)return;
  // 以当前位置为基准晃动（部件可能已经拆出），晃完回到原处；晃动期间不接受其他操作
  const base=o.position.clone(),t0=performance.now(),gen=loadGen;
  busy=true;updateStepUI();
  function tick(now){
    if(gen!==loadGen)return;
    const t=(now-t0)/380;if(t>=1){o.position.copy(base);busy=false;updateStepUI();return;}
    const a=Math.sin(t*Math.PI*8)*.13*(1-t);
    o.position.set(base.x+dir[0]*a,base.y+dir[1]*a,base.z+dir[2]*a);
    requestAnimationFrame(tick);}
  requestAnimationFrame(tick);
}
function stepPick(key){
  if(busy||sStep>=sSteps.length)return;
  const st=sSteps[sStep];
  // 整体旋转（ROOT/ALL）这一步没有对应的部件：点锁上任意部件即执行
  if(st&&(key===st.part||st.part==='ROOT'||st.part==='ALL')){animateStep(sStep+1);setMsg(st.label+'　'+(st.note||''),'ok');return;}
  bumpMiss();
  if(demoActive()&&key===sDemo.part){shake(key,sDemo.shake);setMsg(sDemo.msg+missTail(),'warn');}
  else setMsg('这个部件现在拆不动——先处理被锁住的部位。'+missTail(),'err');
  updateStepUI();
}
