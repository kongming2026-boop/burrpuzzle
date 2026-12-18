// ==================== 模块 D：图解锁（14款，源自用户提供的6张教程图）====================
// 造型忠于教程图；内部咬合为形似近似（图片未给出精确槽位尺寸）
const G=[];
const MG=mat('#cfc9bd'),MO=mat('#dfa85a'),MY=mat('#e7c56b'); // 灰白/橙/黄（教程中待拆件配色）
const VU=[0,2.9,0],VD=[0,-2.9,0],VL=[-2.9,0,0],VR=[2.9,0,0],VF=[0,0,2.9],VB=[0,0,-2.9];

// 沿Y轴的带槽方柱。slots:[{at:沿柱中心的位置,len:槽长,dir:'+x'|'-x'|'+z'|'-z'}]
// 每个槽处挖去半截，使垂直交叉的另一根木件能穿过——孔明锁咬合的本质
function sbar(key,s,Len,m,slots){
  const g=group(key);slots=slots||[];
  let cuts=[-Len/2,Len/2];
  slots.forEach(o=>{cuts.push(o.at-o.len/2,o.at+o.len/2);});
  cuts=[...new Set(cuts.map(v=>+v.toFixed(4)))].sort((a,b)=>a-b);
  for(let i=0;i<cuts.length-1;i++){
    const y0=cuts[i],y1=cuts[i+1],h=y1-y0;if(h<1e-4)continue;
    const yc=(y0+y1)/2;
    const sl=slots.find(o=>yc>o.at-o.len/2+1e-5&&yc<o.at+o.len/2-1e-5);
    if(!sl){box(s,h,s,0,yc,0,m,key,g);}
    else{const t=s/2;
      if(sl.dir==='+x')box(t,h,s,-s/4,yc,0,m,key,g);
      else if(sl.dir==='-x')box(t,h,s,s/4,yc,0,m,key,g);
      else if(sl.dir==='+z')box(s,h,t,0,yc,-s/4,m,key,g);
      else box(s,h,t,0,yc,s/4,m,key,g);
    }
  }
  return g;
}
function put(g,x,y,z,rx,rz){g.position.set(x,y,z);g.rotation.x=rx||0;g.rotation.z=rz||0;return g;}
// 一个抽取步骤
function ex(part,d,label,note){return {part,d,label,note};}

// ---------- 造型辅助：贴合教程图轮廓（花瓣 / 心形 / 球面瓣）----------
function matD(tone){return new THREE.MeshStandardMaterial({map:TEX,color:new THREE.Color(tone),roughness:.62,metalness:.02,side:THREE.DoubleSide});}
// 柳叶/花瓣轮廓：底尖(0,0)、长度方向 +Y、最宽处 wid
function petalShape(len,wid){
  const s=new THREE.Shape();
  s.moveTo(0,0);
  s.bezierCurveTo(wid*.9,len*.18, wid*.95,len*.55, 0,len);
  s.bezierCurveTo(-wid*.95,len*.55, -wid*.9,len*.18, 0,0);
  return s;
}
// 实心心形轮廓（scale 缩放）
function heartShape(sc){
  const s=new THREE.Shape();
  s.moveTo(0,-.95*sc);
  s.bezierCurveTo(.72*sc,-.18*sc, 1.12*sc,.52*sc, .56*sc,.86*sc);
  s.bezierCurveTo(.26*sc,1.06*sc, .02*sc,.82*sc, 0,.6*sc);
  s.bezierCurveTo(-.02*sc,.82*sc, -.26*sc,1.06*sc, -.56*sc,.86*sc);
  s.bezierCurveTo(-1.12*sc,.52*sc, -.72*sc,-.18*sc, 0,-.95*sc);
  return s;
}
// 半心形轮廓（side=1 右半 / -1 左半），用于把心形框拆成两半件
function heartHalfShape(sc,side){
  const s=new THREE.Shape();
  s.moveTo(0,-.95*sc);
  s.bezierCurveTo(side*.72*sc,-.18*sc, side*1.12*sc,.52*sc, side*.56*sc,.86*sc);
  s.bezierCurveTo(side*.26*sc,1.06*sc, side*.02*sc,.82*sc, 0,.6*sc);
  s.lineTo(0,-.95*sc);
  return s;
}
// 半球面瓣（橘子瓣）：绕Y轴第 idx/6 片
function sphereLobe(r,phiStart,phiLen,m,key,parent){
  const geo=new THREE.SphereGeometry(r,18,14,phiStart,phiLen,0,Math.PI);
  const o=new THREE.Mesh(geo,m);o.castShadow=true;o.receiveShadow=true;o.userData.key=key;parent.add(o);return o;
}

// ---------- 九宫格9款（图解页）----------
// 1 十字锁
G.push({name:'十字锁',star:1,tag:'#d9b68a',desc:'三根方柱在中心两两垂直交叉，各挖半深槽互相咬合。最基础的立体锁，沿各自长轴即可逐一抽出。',
 build(root){
  root.add(sbar('A',.54,3.3,M[0],[{at:0,len:.62,dir:'+x'}]));
  root.add(put(sbar('B',.54,3.3,M[1],[{at:0,len:.62,dir:'+z'}]),0,0,0,0,Math.PI/2));
  root.add(put(sbar('C',.54,3.3,M[2],[{at:0,len:.62,dir:'-x'}]),0,0,0,Math.PI/2,0));
  return {steps:[ex('C',VF,'沿前后向抽出第三根',''),ex('B',VR,'沿左右向抽出第二根',''),ex('A',VU,'向上抽出竖柱','十字锁拆解完成。')],
   demo:{part:'A',shake:[1,0,0],msg:'横向抽不动！三柱十字咬合，只能沿各自长轴方向直抽。'}};
 }});
// 2 好汉锁
G.push({name:'好汉锁',star:2,tag:'#a9764d',desc:'看似十字锁，实则三根木件各带双槽错位咬合，只认准一根"活榫"先动，顺序错了就卡死。',
 build(root){
  // A 竖柱（深色）带双槽
  root.add(sbar('A',.52,3.0,M[1],[{at:-.45,len:.46,dir:'+x'},{at:.45,len:.46,dir:'-z'}]));
  // B "活榫"：亮色、略短、端头带帽，错位偏上（沿X，向右抽）
  const b=group('B');
  box(2.4,.44,.44,0,0,0,M[0],'B',b);
  box(.5,.58,.58,-1.2,0,0,MY,'B',b);
  root.add(put(b,0,.3,0,0,0));
  // C 纵柱（深色）带双槽，错位偏下（沿Z）
  root.add(put(sbar('C',.52,3.0,M[2],[{at:-.4,len:.44,dir:'+x'},{at:.4,len:.44,dir:'-z'}]),0,-.3,0,Math.PI/2,0));
  return {steps:[ex('B',VR,'先抽出"活榫"横木','好汉锁只有一根能先动。'),ex('A',VU,'向上抽出竖木',''),ex('C',VB,'向后抽出末根','顺序正确才能全解。')],
   demo:{part:'C',shake:[0,1,0],msg:'先动这根会被卡住！好汉锁要找到唯一那根活榫先抽。'}};
 }});
// 3 三通锁
G.push({name:'三通锁',star:2,tag:'#7d5335',desc:'三根木件朝三个方向贯通，中心三向交汇。需找出无阻挡的一根先退出，其余依次松开。',
 build(root){
  // 三根长短悬殊的木件错位交汇成三叉：主柱最长、横柱中等、侧柱最短
  root.add(sbar('A',.5,3.5,M[2],[{at:0,len:.6,dir:'+x'},{at:.3,len:.45,dir:'+z'}]));
  root.add(put(sbar('B',.5,2.5,M[0],[{at:0,len:.6,dir:'-z'}]),0,.32,0,0,Math.PI/2));
  root.add(put(sbar('C',.5,1.8,M[1],[{at:-.3,len:.45,dir:'+x'}]),0,-.34,0,Math.PI/2,0));
  return {steps:[ex('B',VL,'向左退出横木',''),ex('C',VF,'向前抽出侧木',''),ex('A',VU,'向上抽出主柱','三通锁拆解完成。')],
   demo:{part:'A',shake:[1,0,0],msg:'主柱被两侧卡住，得先退横木。'}};
 }});
// 4 六根锁
G.push({name:'六根锁',star:3,tag:'#d9b68a',desc:'六根方柱分成三组，两两垂直叠成三层十字。层层相扣，须按由外向内的顺序逐对抽出。',
 build(root){
  // 六根分三对、上下错层，围成"编织笼架"（区别于六通锁的共点放射）
  // K0/K1 沿X（左右）、K2/K3 沿Y（上下）、K4/K5 沿Z（前后）
  const cfg=[
   ['K0',-1.15, .45, .0,   0, Math.PI/2],
   ['K1', 1.15,-.45, .0,   0, Math.PI/2],
   ['K2', .0,  .0, -1.15, 0, 0],
   ['K3', .0,  .0,  1.15, 0, 0],
   ['K4', .0,  .45,  .0, Math.PI/2, 0],
   ['K5', .0, -.45,  .0, Math.PI/2, 0]];
  cfg.forEach((c,i)=>{
    const g=sbar(c[0],.42,2.6,M[i%3],[{at:0,len:.44,dir:i%2?'+x':'-z'}]);
    root.add(put(g,c[1],c[2],c[3],c[4],c[5]));
  });
  return {steps:[
   ex('K5',VB,'抽走后侧外柱',''),ex('K4',VF,'抽走前侧外柱',''),
   ex('K3',VU,'抽走上方柱',''),ex('K2',VD,'抽走下方柱',''),
   ex('K1',VR,'抽走右柱',''),ex('K0',VL,'抽走左柱','六根全部拆解。')],
   demo:{part:'K0',shake:[0,1,0],until:4,msg:'外圈还套着柱子，得从最外层一对对拆。'}};
 }});
// 5 六通锁
G.push({name:'六通锁',star:3,tag:'#a9764d',desc:'六根木件朝上下左右前后六个方向放射穿插，中心是一个立体的六向结点，全部抽出才算解开。',
 build(root){
  // 六向半柱从中心向外放射，外端带方帽，像一枚立体"六芒星"
  // 每臂沿局部+Y建模，用 put 的 rx/rz 旋到六个方向；端帽是子对象，随臂一起抽出
  const arm=[
   ['X1',0,-Math.PI/2],['X2',0, Math.PI/2],   // +X / -X
   ['Y1',0,0],          ['Y2',Math.PI,0],       // +Y / -Y
   ['Z1',Math.PI/2,0],  ['Z2',-Math.PI/2,0]];   // +Z / -Z
  arm.forEach((a,i)=>{
    const g=group(a[0]);
    box(.44,1.55,.44,0,.82,0,M[i%3],a[0],g);   // 半柱：中心→1.6
    box(.62,.62,.62,0,1.68,0,M[i%3],a[0],g);   // 外端方帽
    root.add(put(g,0,0,0,a[1],a[2]));
  });
  return {steps:[ex('Z1',VF,'抽出前向柱',''),ex('Z2',VB,'抽出后向柱',''),ex('X1',VR,'抽出右向柱',''),
   ex('X2',VL,'抽出左向柱',''),ex('Y1',VU,'抽出上向柱',''),ex('Y2',VD,'抽出下向柱','六向拆解完成。')],
   demo:{part:'Y1',shake:[1,0,0],until:4,msg:'六向互相穿插，先松开水平向的柱子。'}};
 }});
// 6 六片拼
G.push({name:'六片拼',star:3,tag:'#7d5335',desc:'六根扁片木件平行交错叠插，靠片与片之间的缺口咬合。与方柱不同，扁片更薄，抽出时要顺着片面的方向。',
 build(root){
  for(let i=0;i<6;i++){
    const k='P'+i;const g=group(k);
    const off=(i-2.5)*.3;
    box(3.0,.2,.62, 0,off,0, M[i%3],k,g);
    box(.5,.2,.62, (i%2?1:-1)*1.2,off,0, M[i%3],k,g);
    root.add(g);
  }
  return {steps:[
   ex('P5',VR,'抽出第6片',''),ex('P4',VL,'抽出第5片',''),ex('P3',VR,'抽出第4片',''),
   ex('P2',VL,'抽出第3片',''),ex('P1',VR,'抽出第2片',''),ex('P0',VL,'抽出第1片','六片全部拆开。')],
   demo:{part:'P0',shake:[0,1,0],until:6,msg:'扁片要沿片面的方向水平抽出，不能上下掰。'}};
 }});
// 7 墙角锁
G.push({name:'墙角锁',star:4,tag:'#d9b68a',desc:'三根带槽木件在"墙角"处三向咬合，形似房间的三条棱。结构紧，需先卸下带斜口的那根。',
 build(root){
  // 三根柱的一端汇于原点、向 +Y/+X/+Z 伸展，形如房间的内墙角；销 D 沿 -Z 锁住
  const a=group('A');box(.5,1.7,.5, 0,.85,0, M[0],'A',a);root.add(a);                  // 竖棱 +Y
  const b=group('B');box(1.7,.5,.5, .85,0,0, M[1],'B',b);root.add(b);                  // 横棱 +X
  const c=group('C');box(.5,.5,1.7, 0,0,.85, M[2],'C',c);root.add(c);                  // 侧棱 +Z
  const pin=group('D');box(.24,.24,1.1, 0,0,-.55, MO,'D',pin);root.add(pin);            // 销 -Z
  return {steps:[ex('D',VB,'抽出斜口销',''),ex('C',VF,'抽出侧柱',''),ex('B',VR,'抽出横柱',''),ex('A',VU,'抽出角柱','墙角锁拆解完成。')],
   demo:{part:'A',shake:[1,0,0],msg:'斜口销还插着，三向咬合动不了。'}};
 }});
// 8 九通锁
G.push({name:'九通锁',star:4,tag:'#a9764d',desc:'九个方向贯通的高阶锁，三层各三根交叉成"九通"结点。层次多、干扰大，考验拆解顺序。',
 build(root){
  // 三层正交编织"井字塔"：A层竖柱(沿Y)、B层横柱(沿X)、C层纵柱(沿Z)，层间错开高度
  const cfg=[
   ['A0',-.78,-.05,0, 0,0, M[0]],['A1',0,-.05,0, 0,0, M[0]],['A2',.78,-.05,0, 0,0, M[0]],
   ['B0',0,.42,-.78, 0,Math.PI/2, M[1]],['B1',0,.42,0, 0,Math.PI/2, M[1]],['B2',0,.42,.78, 0,Math.PI/2, M[1]],
   ['C0',0,.9,-.5, Math.PI/2,0, M[2]],['C1',0,.9,0, Math.PI/2,0, M[2]],['C2',0,.9,.5, Math.PI/2,0, M[2]]];
  cfg.forEach(c=>{const g=sbar(c[0],.4,2.8,c[6],[{at:0,len:.44,dir:'+x'}]);root.add(put(g,c[1],c[2],c[3],c[4],c[5]));});
  return {steps:[
   ex('C0',VF,'抽出前层1',''),ex('C2',VB,'抽出前层2',''),ex('C1',VF,'抽出前层3',''),
   ex('B0',VR,'抽出中层1',''),ex('B2',VL,'抽出中层2',''),ex('B1',VR,'抽出中层3',''),
   ex('A0',VU,'抽出底层1',''),ex('A1',VU,'抽出底层2',''),ex('A2',VU,'抽出底层3','九根全部拆解。')],
   demo:{part:'A1',shake:[1,0,0],until:6,msg:'上层还压着，必须从最前一层开始逐层拆。'}};
 }});
// 9 鲁班球
G.push({name:'鲁班球',star:5,cam:9.4,tag:'#7d5335',desc:'六块弧形木瓣拼成一个球，不用一根钉。每块互相勾连，找到缝隙后才能一块块旋开，是孔明锁里的经典难题。',
 build(root){
  // 六片球面瓣拼成完整球体（橙子瓣式），每瓣可向外旋开
  const tones=['#d9b68a','#c08a55','#9c6b42','#d9b68a','#c08a55','#9c6b42'];
  const dirs=[];
  for(let i=0;i<6;i++){
    const k='S'+i;const g=group(k);
    sphereLobe(1.26, i*Math.PI/3, Math.PI/3, matD(tones[i]), k, g);
    root.add(g);
    const a=i*Math.PI/3+Math.PI/6;
    dirs.push([Math.cos(a)*2.8,0,Math.sin(a)*2.8]);
  }
  const steps=[0,1,2,3,4,5].map(i=>ex('S'+i,dirs[i],'旋开第'+(i+1)+'块球瓣',i===5?'鲁班球拆解完成。':''));
  return {steps,demo:{part:'S0',shake:[0,1,0],msg:'球瓣互相勾连，不能直接拽，要顺着缝隙旋开。'}};
 }});

// ---------- 5款详细教程（带零件清单/步骤标注）----------
// 10 六柱五星锁（教程6：A-F六柱，橙黄双色，7步含旋转90°）
G.push({name:'六柱五星锁',star:3,tag:'#e0a85c',desc:'教程款：A~F六根橙黄双色木件，五根星芒柱从中心指向五个尖拼成五角星，中心一根带横销的竖轴。需先把竖轴旋转90°对齐卡槽才能抽出。',
 build(root){
  // 五根星芒柱，指向五角星的五个尖（每 72°）
  const keys=['A','B','C','D','E'];
  const cols=[MO,MY,MO,MY,MO];
  for(let i=0;i<5;i++){
    const th=Math.PI/2 + i*Math.PI*2/5;
    const k=keys[i];const g=group(k);const yy=(i%2?.14:-.14);
    box(2.4,.5,.5,1.45,yy,0,cols[i],k,g);           // 柱身沿 +X：0.25 → 2.65
    const tip=new THREE.Mesh(new THREE.ConeGeometry(.36,.52,4),cols[i]);
    tip.rotation.z=-Math.PI/2;tip.rotation.y=Math.PI/4;tip.position.set(2.65,yy,0);
    tip.castShadow=true;tip.userData.key=k;g.add(tip);  // 星尖
    g.rotation.y=-th;root.add(g);
  }
  // 中心竖轴 F（顶部横销，旋转 90° 可看到转向）
  const f=group('F');
  box(.55,1.9,.55,0,0,0,MY,'F',f);
  box(.95,.26,.26,0,.9,0,MO,'F',f);
  root.add(f);
  const dirOf=i=>{const th=Math.PI/2+i*Math.PI*2/5;return [Math.cos(th)*2.8,.1,Math.sin(th)*2.8];};
  return {steps:[
   ex('E',dirOf(4),'沿星芒方向抽出E柱',''),ex('D',dirOf(3),'抽出D柱',''),
   {part:'F',rot:[0,Math.PI/2,0],label:'将F柱旋转90°',note:'中心轴上的横销需转正才能通过卡槽。'},
   ex('F',VU,'向上抽出F柱',''),
   ex('C',dirOf(2),'抽出C柱',''),ex('B',dirOf(1),'抽出B柱',''),ex('A',dirOf(0),'抽出A柱','五星锁拆解完成。')],
   demo:{part:'F',shake:[1,0,0],until:3,msg:'中心轴的横销斜着卡住，要先旋转90°对齐卡槽。'}};
 }});
// 11 心心相印（教程5：A×1 B×2 C×2 D×1，U形相扣，14步→核心7步）
G.push({name:'心心相印',star:4,cam:9.4,tag:'#d9b68a',desc:'教程款：左右两半心形木件合成一颗大心，中心再叠一颗小心，用上下两根木销锁住。先抽销、再分心、后取心。',
 build(root){
  const mkHalf=(key,side,m)=>{
    const g=group(key);
    const geo=new THREE.ExtrudeGeometry(heartHalfShape(1.32,side),{depth:.38,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:1,curveSegments:22});
    geo.translate(0,0,-.19);
    const mesh=new THREE.Mesh(geo,m);mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData.key=key;
    g.add(mesh);return g;
  };
  root.add(mkHalf('HL',-1,M[1]));
  root.add(mkHalf('HR',1,M[1]));
  // 中心实心小心形（叠在前面）
  const hc=group('HC');
  const hg=new THREE.ExtrudeGeometry(heartShape(0.72),{depth:.28,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:1,curveSegments:22});
  hg.translate(0,0,-.14);
  const hm=new THREE.Mesh(hg,MY);hm.castShadow=true;hm.userData.key='HC';hm.position.set(0,0,.26);
  hc.add(hm);root.add(hc);
  // 两根木销，横穿两半心的接缝
  const mkPin=(key,yy,m)=>{
    const g=group(key);
    const p=new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,1.6,12),m);
    p.rotation.x=Math.PI/2;p.position.set(0,yy,0);p.castShadow=true;p.userData.key=key;
    g.add(p);return g;
  };
  root.add(mkPin('P1',-.22,M[0]));
  root.add(mkPin('P2',.42,M[0]));
  return {steps:[
   ex('P1',VF,'抽出下销P1',''),ex('P2',VF,'抽出上销P2',''),
   ex('HR',VR,'向右分开右半心',''),ex('HL',VL,'向左分开左半心',''),
   ex('HC',VF,'取出中心小心','心心相印拆解完成。')],
   demo:{part:'HL',shake:[0,1,0],until:2,msg:'两半心被销钉锁住，要先抽出上下两根销。'}};
 }});
// 12 梅花锁（教程2：A/B/C×1 D×5 E×1，六瓣花，12步→核心8步）
G.push({name:'梅花锁',star:4,cam:9.4,tag:'#e7c56b',desc:'教程款：五片斜切花瓣放射成梅花，中心一枚花蕊、顶上一枚顶盖。花瓣只能顺各自的径向滑出，再取顶盖与花蕊。',
 build(root){
  // 花蕊（六棱柱）
  const core=new THREE.Mesh(new THREE.CylinderGeometry(.4,.46,.95,6),M[0]);
  core.castShadow=true;core.receiveShadow=true;core.userData.key='A';core.position.y=.05;root.add(core);
  // 5 片真花瓣（柳叶轮廓）放射平躺
  const pcols=[MO,MY,MO,MY,MO];
  for(let i=0;i<5;i++){
    const k='D'+i;const g=group(k);
    const geo=new THREE.ExtrudeGeometry(petalShape(1.85,.52),{depth:.32,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:1,curveSegments:10});
    geo.translate(0,0,-.16);
    const m=new THREE.Mesh(geo,pcols[i]);m.castShadow=true;m.receiveShadow=true;m.userData.key=k;
    const hold=new THREE.Group();hold.add(m);
    hold.rotation.x=-Math.PI/2+0.12;             // 平躺、微微上翘成花瓣
    g.add(hold);
    g.rotation.y=i*Math.PI*2/5 - Math.PI/2;      // 每 72° 一片
    root.add(g);
  }
  // 顶盖（六边形薄片）
  const eg=new THREE.Mesh(new THREE.CylinderGeometry(.58,.58,.22,6),MY);
  eg.castShadow=true;eg.userData.key='E';eg.position.y=.72;root.add(eg);
  const steps=[];
  for(let i=0;i<5;i++){
    const a=i*Math.PI*2/5 - Math.PI/2;
    steps.push(ex('D'+i,[Math.sin(a)*2.8,.2,Math.cos(a)*2.8],'滑出第'+(i+1)+'片花瓣',''));
  }
  steps.push(ex('E',VU,'取下顶盖E',''),ex('A',VU,'抽出中心花蕊A','梅花锁拆解完成。'));
  return {steps,demo:{part:'D0',shake:[0,1,0],msg:'花瓣只能沿自己的径向滑出，不能上下拔。'}};
 }});
// 13 封锁（教程3：A×2 B×1 C×3 D×5 E×1，多层十字，15步→核心8步）
G.push({name:'封锁',star:5,cam:9.4,tag:'#a9764d',desc:'教程款（简化）：A柱×2、B柱×1、C柱×3、D柱×3、E柱×1，层层叠扣成一个紧密方块锁。第1步先把顶层E柱下压，第8步要把A柱旋转90°。',
 build(root){
  root.add(sbar('A1',.42,2.9,M[1],[{at:-.3,len:.45,dir:'+x'},{at:.3,len:.45,dir:'-z'}]));
  root.add(put(sbar('A2',.42,2.9,M[1],[{at:0,len:.5,dir:'+x'}]),0,0,.35,0,0));
  root.add(put(sbar('B',.42,2.9,M[0],[{at:0,len:.5,dir:'-z'}]),0,0,0,0,Math.PI/2));
  root.add(put(sbar('C1',.42,2.9,M[2],[{at:-.35,len:.45,dir:'+z'}]),0,0,0,Math.PI/2,0));
  root.add(put(sbar('C2',.42,2.9,M[2],[{at:.35,len:.45,dir:'-x'}]),0,.35,0,0,0));
  root.add(put(sbar('C3',.42,2.9,M[2],[{at:0,len:.5,dir:'+z'}]),0,0,-.35,Math.PI/2,0));
  for(let i=0;i<3;i++){const k='D'+i;const g=group(k);box(.4,.4,1.0, (i-1)*.6,0,0, [MO,MY,MO][i],k,g);root.add(g);}
  const e=group('E');box(.42,2.6,.42, 0,.2,0, MY,'E',e);root.add(e);
  return {steps:[
   ex('E',VD,'把顶层E柱向下压',''),ex('D0',VL,'抽出D柱1',''),ex('D1',VR,'抽出D柱2',''),ex('D2',VL,'抽出D柱3',''),
   ex('C2',VU,'抽出C柱1',''),ex('C3',VB,'抽出C柱2',''),ex('C1',VF,'抽出C柱3',''),
   {part:'A2',rot:[0,Math.PI/2,0],label:'将A柱旋转90°',note:'顶层错位，转正后才能抽出。'},
   ex('A2',VU,'向上抽出A柱2',''),ex('B',VR,'抽出B柱',''),ex('A1',VU,'抽出A柱1','封锁拆解完成。')],
   demo:{part:'A1',shake:[1,0,0],msg:'层层相扣，得先下压顶层E柱松开结构。'}};
 }});
// 14 二十四锁（教程1：B柱/C柱多层，25步→核心8步，含旋转180°）
G.push({name:'二十四锁',star:5,cam:9.4,tag:'#7d5335',desc:'教程款（简化为核心 8 根）：二十四锁原作由几十根木件层层咬合成塔状，是高阶经典。先把整体水平旋转180°，再按B柱、C柱的标注向后推、推下、推上逐一拆解。',
 build(root){
  root.add(sbar('A',.4,3.0,M[0],[{at:0,len:.46,dir:'+x'},{at:.35,len:.4,dir:'+z'}]));
  root.add(put(sbar('B1',.4,3.0,M[1],[{at:-.35,len:.42,dir:'-z'}]),0,0,0,0,Math.PI/2));
  root.add(put(sbar('B2',.4,3.0,M[1],[{at:.35,len:.42,dir:'+x'}]),0,.4,0,0,Math.PI/2));
  root.add(put(sbar('C1',.4,3.0,M[2],[{at:0,len:.46,dir:'+z'}]),0,0,0,Math.PI/2,0));
  root.add(put(sbar('C2',.4,3.0,M[2],[{at:-.3,len:.4,dir:'-x'}]),0,0,-.4,Math.PI/2,0));
  root.add(put(sbar('D1',.38,2.6,M[0],[{at:.3,len:.4,dir:'+x'}]),0,.75,0,0,0));
  root.add(put(sbar('D2',.38,2.6,M[2],[{at:-.3,len:.4,dir:'-z'}]),0,-.75,0,Math.PI/2,0));
  const pin=group('P');box(.36,.36,1.3, 0,0,0, MO,'P',pin);root.add(pin);
  return {steps:[
   {part:'ROOT',rot:[0,Math.PI,0],label:'整体水平旋转180°',note:'先按教程把锁水平转半圈，露出拆解面。'},
   ex('P',VB,'向后推抽出主销',''),ex('D1',VD,'推下D柱',''),ex('D2',VU,'推上D柱',''),
   ex('C1',VB,'向后推C柱',''),ex('C2',VF,'抽出C柱',''),ex('B1',VD,'推下B柱',''),ex('B2',VU,'推上B柱',''),
   ex('A',VU,'抽出中心A柱','二十四锁拆解完成。')],
   demo:{part:'B1',shake:[1,0,0],msg:'先按教程把整体旋转180°，否则B柱方向不对。'}};
 }});

G.sort((a,b)=>a.star-b.star);
