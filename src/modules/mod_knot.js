// ==================== 模块 C：榫卯造型孔明锁（新增 4 款）====================
// 由榫卯造型的木件拼成互锁结构，拆解必须遵循榫卯约束（先解锁定件、再沿槽/轴向分离）。
const KNOT=[];

// 1 燕尾榫 · 双燕尾夹锁
KNOT.push({name:'燕尾榫 · 双燕尾夹锁',star:2,tag:'#a9764d',
 desc:'两枚燕尾榫块从底座两侧的燕尾槽滑入，共同夹住中央锁芯。梯形斜面只允许沿槽滑动，锁芯取走后榫块才能滑出。',
 build(root){
  // 底座 A：矩形底板，顶面左右各一道燕尾槽（用梯形凹槽示意）
  const A=group('A');
  box(3.6,.5,1.8,0,-.7,0,M[0],'A',A);
  // 燕尾导轨（上窄下宽的梯形挡沿），左右两道，沿 z 贯穿
  const rail=(x)=>{
    const g=group('A');
    const s=new THREE.Shape();
    s.moveTo(-.16,-.28);s.lineTo(.16,-.28);s.lineTo(.06,.12);s.lineTo(-.06,.12);s.closePath();
    const o=extrude(s,1.8,M[0],'A',g);o.position.set(x,-.3,0);
    return o;
  };
  rail(-1.0);rail(1.0);
  root.add(A);
  // 中央锁芯 D：小楔块，卡在两榫块之间
  const D=group('D');
  box(.5,.55,.6,0,.0,0,M[2],'D',D);
  root.add(D);
  // 燕尾榫块 B（左）：梯形榫头 + 立板
  const B=group('B');
  const sb=new THREE.Shape();
  sb.moveTo(-.18,-.28);sb.lineTo(.18,-.28);sb.lineTo(.07,.12);sb.lineTo(-.07,.12);sb.closePath();
  const ob=extrude(sb,1.0,M[1],'B',B);ob.position.set(-1.0,-.2,.35);
  box(.5,.7,.28,-1.0,.35,.85,M[1],'B',B);
  root.add(B);
  // 燕尾榫块 C（右）
  const C=group('C');
  const sc=new THREE.Shape();
  sc.moveTo(-.18,-.28);sc.lineTo(.18,-.28);sc.lineTo(.07,.12);sc.lineTo(-.07,.12);sc.closePath();
  const oc=extrude(sc,1.0,M[2],'C',C);oc.position.set(1.0,-.2,.35);
  box(.5,.7,.28,1.0,.35,.85,M[2],'C',C);
  root.add(C);
  return {steps:[
   {part:'D',d:[0,1.6,0],label:'向上取出中央锁芯',note:'锁芯夹住两侧榫块；先取芯，榫块才失去中间顶靠。'},
   {part:'B',d:[0,0,-2.2],label:'沿燕尾槽向后滑出左榫块',note:'梯形斜面只允许沿槽轴向滑动，垂直方向被锁死。'},
   {part:'C',d:[0,0,-2.2],label:'沿燕尾槽向后滑出右榫块',note:'两侧榫块滑出，夹锁完全拆解。'}],
   demo:{part:'B',shake:[0,1,0],until:2,msg:'垂直拔不出来！燕尾梯形斜面把榫块锁在槽里，只能顺槽滑出。'}};
 }});

// 2 格角榫 · 四角围框锁
KNOT.push({name:'格角榫 · 四角围框锁',star:4,tag:'#d9b68a',
 desc:'四根45°格角木首尾斜接围成方框，两枚暗榫跨接缝锁死。先拔暗榫，再沿各自轴向依次抽开四根斜接木。',
 build(root){
  const L=2.6,t=.55;
  // 上木 A：两端 45° 斜面
  const sa=new THREE.Shape();sa.moveTo(-L/2,-t/2);sa.lineTo(L/2-t,-t/2);sa.lineTo(L/2,t/2);sa.lineTo(-L/2+t,t/2);sa.closePath();
  const A=extrude(sa,.9,M[0],'A',root);A.position.set(0,1.0,0);
  // 下木 B
  const sb=new THREE.Shape();sb.moveTo(-L/2+t,-t/2);sb.lineTo(L/2,-t/2);sb.lineTo(L/2,t/2);sb.lineTo(-L/2+t,t/2);sb.closePath();
  const B=extrude(sb,.9,M[1],'B',root);B.position.set(0,-1.0,0);
  // 左木 C（竖）
  const sc=new THREE.Shape();sc.moveTo(-t/2,-L/2);sc.lineTo(t/2,-L/2+t);sc.lineTo(t/2,L/2);sc.lineTo(-t/2,L/2-t);sc.closePath();
  const C=extrude(sc,.9,M[2],'C',root);C.position.set(-1.0,0,0);
  // 右木 D（竖）
  const sd=new THREE.Shape();sd.moveTo(-t/2,-L/2+t);sd.lineTo(t/2,-L/2);sd.lineTo(t/2,L/2-t);sd.lineTo(-t/2,L/2);sd.closePath();
  const D=extrude(sd,.9,M[0],'D',root);D.position.set(1.0,0,0);
  // 暗榫 P1、P2：跨斜接缝的小方榫
  const P1=group('P1');box(.16,.5,.7,1.05,.75,0,M[2],'P1',P1);root.add(P1);
  const P2=group('P2');box(.16,.5,.7,-1.05,-.75,0,M[1],'P2',P2);root.add(P2);
  return {steps:[
   {part:'P1',d:[0,0,1.3],label:'拔出上右角暗榫',note:'暗榫跨在斜接缝上，取出后斜接木才能分离。'},
   {part:'P2',d:[0,0,1.3],label:'拔出下左角暗榫',note:'两枚暗榫都取出，方框失去锁定。'},
   {part:'A',d:[0,2.4,0],label:'向上移开上斜接木',note:'45°斜面相贴，沿轴向分离。'},
   {part:'B',d:[0,-2.4,0],label:'向下移开下斜接木',note:'方框下边分离。'},
   {part:'C',d:[-2.4,0,0],label:'向左移开左斜接木',note:'左斜接木分离。'},
   {part:'D',d:[2.4,0,0],label:'向右移开右斜接木',note:'四角围框锁完全拆解。'}],
   demo:{part:'A',shake:[0,0,1],until:2,msg:'暗榫还横在斜接缝里！先拔两枚暗榫，否则斜面被锁住。'}};
 }});

// 3 楔钉榫 · 三木连环锁
KNOT.push({name:'楔钉榫 · 三木连环锁',star:3,tag:'#7d5335',
 desc:'三根阶梯舌片木呈品字互搭，中央一枚楔钉贯穿锁死。楔钉是唯一锁定件，拔钉后三木沿各自搭接方向依次分离。',
 build(root){
  // 木 A（下横）：主体 + 阶梯舌片
  const A=group('A');box(2.6,.5,.8,0,-.7,0,M[0],'A',A);box(.9,.26,.8,-.55,-.32,0,M[0],'A',A);root.add(A);
  // 木 B（上左）：与 A 搭接
  const B=group('B');box(1.5,.5,.8,-1.05,.35,0,M[1],'B',B);box(.9,.26,.8,-.05,.0,0,M[1],'B',B);root.add(B);
  // 木 C（上右）
  const C=group('C');box(1.5,.5,.8,1.05,.35,0,M[2],'C',C);box(.9,.26,.8,.05,.0,0,M[2],'C',C);root.add(C);
  // 楔钉 W：竖直贯穿搭接中心
  const W=group('W');box(.22,1.5,.22,-.25,0,0,M[2],'W',W);root.add(W);
  return {steps:[
   {part:'W',d:[0,2.0,0],label:'向上拔出中央楔钉',note:'楔钉锁住三木搭接；拔钉后约束解除。'},
   {part:'C',d:[2.4,0,0],label:'向右移开右上木',note:'舌片搭接只靠楔钉固定，可沿搭接方向分离。'},
   {part:'B',d:[-2.4,0,0],label:'向左移开左上木',note:'左上木分离。'},
   {part:'A',d:[0,-2.0,0],label:'向下移开底木',note:'三木连环锁完全拆解。'}],
   demo:{part:'A',shake:[0,0,1],msg:'楔钉还插着！横销锁住搭接舌片，必须先拔钉。'}};
 }});

// 4 十字穿销 · 三才立体锁
KNOT.push({name:'十字穿销 · 三才立体锁',star:4,tag:'#6d3f60',
 desc:'两根方木十字交叉，一枚主穿销贯穿交叉点，一枚副销横锁主销。副销→主销→两木，顺序不可颠倒，是经典可拆十字锁。',
 build(root){
  // 横木 A（带中心方孔）
  const sa=frame(3.4,.5);holeBox(sa,0,0,.42,.42);
  const A=extrude(sa,.5,M[0],'A',root);A.position.set(0,-.18,0);
  // 竖木 B（带中心方孔），与 A 十字叠放
  const sb=frame(.5,3.4);holeBox(sb,0,0,.42,.42);
  const B=extrude(sb,.5,M[1],'B',root);B.position.set(0,.18,0);
  // 主穿销 P：竖直贯穿交叉点
  const P=group('P');box(.36,1.7,.36,0,.15,0,M[2],'P',P);root.add(P);
  // 副销 Q：横穿主销上部，锁住 P
  const Q=group('Q');box(.9,.16,.16,0,.7,0,M[0],'Q',Q);root.add(Q);
  return {steps:[
   {part:'Q',d:[1.6,0,0],label:'向右拔出副销',note:'副销横锁主销，是最外层的锁定件，必须先取。'},
   {part:'P',d:[0,2.2,0],label:'向上拔出主穿销',note:'副销取出后主销才能沿轴向退出。'},
   {part:'B',d:[0,2.4,0],label:'向上移开竖木',note:'无销约束，竖木可沿自身方向移走。'},
   {part:'A',d:[2.4,0,0],label:'向右移开横木',note:'三才立体锁完全拆解。'}],
   demo:{part:'P',shake:[1,0,0],msg:'主销被副销横锁着！必须先拔副销，才能动主销。'}};
}});
// 由易到难排序
KNOT.sort((a,b)=>a.star-b.star);
