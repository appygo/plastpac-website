(function(){
var d=document,root=d.documentElement;
var mq=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):null;
if(mq&&mq.matches)return;
root.classList.add('hiw-motion');
function clamp(v,a,b){a=a===undefined?0:a;b=b===undefined?1:b;return v<a?a:v>b?b:v}
function seg(p,a,b){return clamp((p-a)/(b-a))}
function ease(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2}
function eOut(t){return 1-Math.pow(1-t,3)}
function eIn(t){return t*t}
function lerp(a,b,t){return a+(b-a)*t}
function rnd(i){var x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
var DPR=Math.min(window.devicePixelRatio||1,2);
var scenes=[].slice.call(d.querySelectorAll('.hscene')).map(function(el){
  return {el:el,name:el.dataset.scene,ch:+el.dataset.ch,stage:el.querySelector('.stage'),
    caps:[].slice.call(el.querySelectorAll('.cap .c')),arts:[].slice.call(el.querySelectorAll('.art')),
    cv:el.querySelector('canvas'),last:-1};
});
function sizeCanvas(s){if(!s.cv)return;var r=s.cv.parentNode;var w=r.offsetWidth,h=r.offsetHeight;
  s.cv.width=Math.round(w*DPR);s.cv.height=Math.round(h*DPR);s.cw=w;s.ch_=h;s.ctx=s.cv.getContext('2d');s.ctx.setTransform(DPR,0,0,DPR,0,0)}
// particles: deterministic in p, so scrubbing back works
function drops(s,p,o){var c=s.ctx;if(!c)return;var W=s.cw,H=s.ch_;
  for(var i=0;i<o.n;i++){var k=i+(o.seed||0);
    var b=lerp(o.b0,o.b1,(i+rnd(k)*0.9)/o.n);var t=(p-b)/o.dur;if(t<0||t>1)continue;
    var x=(o.x+(rnd(k+7)-.5)*o.spread)*W;var y1=o.y1+rnd(k+3)*(o.land||0);
    var y=lerp(o.y0,y1,t*t)*H;var a=t>.82?(1-t)/.18:1;var sz=o.size*W*(.75+rnd(k+11)*.5);
    c.save();c.globalAlpha=a;c.translate(x,y);c.rotate(rnd(k+5)*6.28+t*(o.spin||2));
    if(o.kind==='flake'){var g=rnd(k+13);c.fillStyle=g<.18?'#3d7a55':(g<.55?'#f7f8f6':'#e4ebe6');
      c.beginPath();c.moveTo(-sz,-sz*.4);c.lineTo(sz*.7,-sz*.7);c.lineTo(sz,sz*.3);c.lineTo(-sz*.3,sz*.6);c.closePath();c.fill();
      c.strokeStyle='rgba(30,50,40,.18)';c.lineWidth=.6;c.stroke();}
    else if(o.kind==='ice'){c.fillStyle='rgba(240,248,252,.95)';c.beginPath();c.moveTo(-sz,0);c.lineTo(0,-sz*.8);c.lineTo(sz*.9,-sz*.1);c.lineTo(sz*.2,sz*.8);c.closePath();c.fill();
      c.strokeStyle='rgba(120,160,180,.35)';c.lineWidth=.6;c.stroke();}
    else{c.fillStyle='#f6f7f5';c.beginPath();c.ellipse(0,0,sz,sz*.72,0,0,6.283);c.fill();
      c.fillStyle='rgba(0,0,0,.10)';c.beginPath();c.ellipse(sz*.18,sz*.2,sz*.8,sz*.5,0,0,6.283);c.fill();
      c.fillStyle='#ffffff';c.beginPath();c.ellipse(-sz*.25,-sz*.2,sz*.45,sz*.3,0,0,6.283);c.fill();}
    c.restore();}
}
function clear(s){if(s.ctx)s.ctx.clearRect(0,0,s.cw,s.ch_)}
function camS(cam,s,fx,fy,W,H){cam.style.transform='translate('+(-(fx-.5)*W*s).toFixed(1)+'px,'+(-(fy-.5)*H*s).toFixed(1)+'px) scale('+s.toFixed(4)+')'}
function q(s,sel){return s.el.querySelector(sel)}
var U={};
U.resin=function(s,p){var cam=q(s,'.cam'),a=s.arts[0];camS(cam,lerp(1.06,1,p),.5,lerp(.42,.5,p),a.offsetWidth,a.offsetHeight);
  clear(s);drops(s,p,{n:150,x:.52,spread:.2,y0:-.08,y1:.335,land:.07,b0:0,b1:.92,dur:.14,size:.014});};
U.loop=function(s,p){var cam=q(s,'.cam'),a=s.arts[0];camS(cam,lerp(1.08,.9,ease(p)),.5,.47,a.offsetWidth,a.offsetHeight);
  clear(s);drops(s,p,{n:120,x:.52,spread:.2,y0:-.08,y1:.335,land:.07,b0:0,b1:.62,dur:.14,size:.014,seed:300});
  var r=q(s,'.ring.big');var arc=r.querySelector('.arc');arc.style.strokeDashoffset=(1-ease(seg(p,.42,.9))).toFixed(4);r.style.opacity=seg(p,.36,.5);};
U.line=function(s,p){var a=s.arts[0],cam=q(s,'.cam'),W=a.offsetWidth,H=a.offsetHeight,SW=s.stage.clientWidth;
  var mob=SW<700;var zc=mob?.34:.42;var fx,z;
  var tip=lerp(.31,.845,ease(seg(p,.1,.6)));
  if(p<.12){fx=lerp(.15,.27,ease(seg(p,0,.12)));z=zc}
  else if(p<.62){fx=Math.min(tip-.06,.8);z=zc}
  else if(p<.86){fx=lerp(Math.min(tip-.06,.8),.86,ease(seg(p,.62,.68)));z=zc}
  else{var t=ease(seg(p,.86,1));fx=lerp(.86,.5,t);z=lerp(zc,mob?.9:1.0,t)}
  var sc=SW/(z*W);
  camS(cam,sc,fx,.5,W,H);
  q(s,'.sheet').style.width=((tip-.31)*100).toFixed(2)+'%';
  q(s,'.glow').style.opacity=(seg(p,.03,.1)*(1-seg(p,.86,.95))*(.75+.25*Math.sin(p*90))).toFixed(3);
  var qq=seg(p,.62,.86),piece=q(s,'.piece'),blade=q(s,'.blade'),n=0,bd=0,shown=false;
  [.12,.45,.78].forEach(function(k){var u=seg(qq,k-.06,k+.2);if(qq>=k+.2)n++;
    if(u>0&&u<.3)bd=Math.max(bd,Math.sin(Math.PI*u/.3));
    if(u>=.25&&u<1){shown=true;var v=ease((u-.25)/.75);piece.style.left=(lerp(.79,.85,v)*100).toFixed(2)+'%';piece.style.width='10%';
      piece.style.top=(lerp(50.6,53.4-(n*1.0)-1.5,v)).toFixed(2)+'%';}});
  piece.style.opacity=shown?1:0;
  blade.style.opacity=p>.6&&p<.9?1:0;blade.style.transform='translateY('+(bd*1.4*H/100*6).toFixed(1)+'px)';
  q(s,'.stack').style.height=(n*1.0)+'%';
};
U.blank=function(s,p){var fin=q(s,'.flat-in'),flat=q(s,'.flat'),a=s.arts[0];
  if(!s.sc)s.sc=[].slice.call(s.el.querySelectorAll('.scrap'));
  var q0=eOut(seg(p,0,.07));
  var dl=q(s,'.dieline');dl.style.opacity=(seg(p,.06,.08)*(1-seg(p,.22,.27))).toFixed(3);dl.style.strokeDashoffset=(1-seg(p,.07,.17)).toFixed(4);
  var press=Math.sin(Math.PI*seg(p,.17,.21));
  s.sc.forEach(function(e,i){var st=.21+rnd(i+40)*.09;var u=seg(p,st,st+.13);
    e.style.transform=u>0?'translate('+((rnd(i+9)-.5)*60*u).toFixed(1)+'px,'+(eIn(u)*520).toFixed(1)+'px) rotate('+((rnd(i)-.5)*70*u).toFixed(1)+'deg)':'';
    e.style.opacity=(1-seg(u,.55,1)).toFixed(3);});
  if(!s.holes)s.holes=[].slice.call(s.el.querySelectorAll('.hole'));var ho=seg(p,.22,.27).toFixed(3);s.holes.forEach(function(h){h.style.opacity=ho});
  q(s,'.creases')&&s.el.querySelectorAll('.creases').forEach(function(g){g.style.opacity=seg(p,.2,.26).toFixed(3)});
  var q4=seg(p,.42,.58);d.getElementById('pclip').setAttribute('width',(q4*680).toFixed(1));
  var rl=q(s,'.roller');rl.style.opacity=q4>0&&q4<1?1:0;rl.style.left='calc('+((52+q4*660)/760*100).toFixed(2)+'% - 1.1%)';
  var q5=ease(seg(p,.6,.76));q(s,'.half.r').style.transform='rotateY('+(179.4*q5).toFixed(2)+'deg) translateZ('+(-Math.sin(Math.PI*q5)*6).toFixed(1)+'px)';
  var gl=Math.sin(Math.PI*seg(p,.76,.83));q(s,'.glue').style.background='rgba(31,91,58,'+(gl*.55).toFixed(3)+')';
  var q7=ease(seg(p,.82,.93));
  a.style.opacity=seg(p,.79,.87).toFixed(3);
  var fw=flat.offsetWidth,fh=flat.offsetHeight,fr=flat.getBoundingClientRect(),ar=a.getBoundingClientRect(),sr=s.stage.getBoundingClientRect();
  // piece centre (folded) in flat coords: x≈222/760, y .5
  var px=(fr.left+fr.right)/2-fw/2+fw*222/760, py=(fr.top+fr.bottom)/2;
  var tx=ar.left+ar.width*.62, ty=ar.top+ar.height*.29;
  var sc=lerp(1,(ar.width*.32)/(fw*341/760),q7);
  fin.style.transformOrigin=(222/760*100).toFixed(2)+'% 50%';
  fin.style.transform='translate3d('+((1-q0)*60).toFixed(2)+'vw,0,0) translate('+((tx-px)*q7).toFixed(1)+'px,'+((ty-py)*q7).toFixed(1)+'px) scale('+(sc*(1-.015*press)).toFixed(4)+')';
  flat.style.opacity=(1-seg(p,.9,.95)).toFixed(3);
};
U.erect=function(s,p){var u=s.el.querySelector('.box3d'),a=s.arts[0];
  var e=ease(seg(p,.08,.62)),c=ease(seg(p,.04,.7));
  var f2=q(s,'.f2'),f3=q(s,'.f3'),f4=q(s,'.f4');
  f2.style.transform='rotateY('+(90*e).toFixed(2)+'deg)';f3.style.transform='rotateY('+lerp(179.4,90,e).toFixed(2)+'deg)';f4.style.transform='rotateY('+(90*e).toFixed(2)+'deg)';
  var cs=getComputedStyle(u),uu=parseFloat(cs.getPropertyValue('--uval'))||0;
  if(!s.uu||s.dirty){var t=d.createElement('div');t.style.width='calc(100 * var(--u))';u.appendChild(t);s.uu=t.offsetWidth/100;u.removeChild(t);s.dirty=false}
  uu=s.uu;var cx=lerp(156.5,98,e)*uu,cz=58.5*e*uu;
  q(s,'.tube').style.transform='translate3d('+(-cx).toFixed(1)+'px,'+(-55*uu).toFixed(1)+'px,'+cz.toFixed(1)+'px)';
  var gz=ease(seg(p,.6,.86));q(s,'.pivot').style.transform='translateY('+(lerp(lerp(0,22,c),-8,gz)*uu).toFixed(1)+'px) scale('+lerp(1,1.22,gz).toFixed(3)+') rotateX('+lerp(0,-22,c).toFixed(2)+'deg) rotateY('+lerp(0,-34,c).toFixed(2)+'deg)';
  var sh=s.el.querySelectorAll('.f>.sh');sh[1].style.opacity=(.16*e).toFixed(3);sh[2].style.opacity=(.06+.04*e).toFixed(3);sh[3].style.opacity=(.12*e).toFixed(3);
  u.style.opacity=(1-seg(p,.74,.82)).toFixed(3);a.style.opacity=seg(p,.7,.8).toFixed(3);
};
U.fill=function(s,p){var a=s.arts[0],cam=q(s,'.cam');camS(cam,lerp(1,1.07,p),.5,.5,a.offsetWidth,a.offsetHeight);
  q(s,'.x1').style.opacity=seg(p,.1,.38).toFixed(3);q(s,'.x2').style.opacity=seg(p,.55,.8).toFixed(3);
  clear(s);drops(s,p,{kind:'ice',n:160,x:.5,spread:.34,y0:-.1,y1:.3,land:.1,b0:.44,b1:.78,dur:.1,size:.011,seed:80,spin:3});};
U.pallet=function(s,p){var a=s.arts[0],cam=q(s,'.cam'),im=q(s,'img.rev');camS(cam,lerp(1.1,1,ease(p)),.5,.52,a.offsetWidth,a.offsetHeight);
  var L=5,r=seg(p,.04,.8)*L,k=Math.floor(r),f=r-k;if(k>=L){k=L;f=0}
  var top=lerp(.80,.05,(k+eOut(seg(f,0,.4)))/L)*100;var m='linear-gradient(to bottom,transparent '+(top-3).toFixed(2)+'%,#000 '+top.toFixed(2)+'%)';im.style.webkitMaskImage=m;im.style.maskImage=m;};
U.retail=function(s,p){var a=s.arts[0],cam=q(s,'.cam'),W=a.offsetWidth,H=a.offsetHeight;
  if(!s.ts)s.ts=[].slice.call(s.el.querySelectorAll('.toss'));
  var shake=Math.sin(Math.PI*seg(p,.5,.6))*Math.sin(p*400)*3;
  cam.style.transform='translateY('+shake.toFixed(1)+'px) scale('+lerp(1.04,1,p).toFixed(4)+')';
  s.ts.forEach(function(e,i){var st=[.04,.16,.28][i],u=seg(p,st,st+.24),tw=e.offsetWidth,th=e.offsetHeight;
    var x=lerp(-.15,.53,ease(u))*W-tw/2,y=(lerp(.8,.64,u)-.3*Math.sin(Math.PI*u))*H-th/2;
    e.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) rotate('+lerp(-28,8,u).toFixed(1)+'deg) scale('+lerp(.9,.35,eIn(u)).toFixed(3)+')';
    e.style.opacity=u>0&&u<1?(1-seg(u,.82,1)).toFixed(3):0;});
  q(s,'.x1').style.opacity=seg(p,.6,.78).toFixed(3);};
U.inter=function(s,p){var arc=q(s,'.arc');arc.style.strokeDashoffset=(1-ease(seg(p,.05,.85))).toFixed(4);
  var h=q(s,'h2');h.style.opacity=seg(p,0,.25).toFixed(3);h.style.transform='translateY('+((1-eOut(seg(p,0,.3)))*24).toFixed(1)+'px)';};
U.shred=function(s,p){var a=s.arts[0],o=s.arts[1],cam=q(s,'.cam'),W=a.offsetWidth,H=a.offsetHeight;
  var b=q(s,'.bale');b.style.transform='translateY('+lerp(-30,135,eIn(seg(p,.04,.34))).toFixed(1)+'%)';
  var shake=Math.sin(Math.PI*seg(p,.3,.42))*Math.sin(p*500)*3;
  var z=ease(seg(p,.4,.66));camS(cam,lerp(1,1.35,z),lerp(.5,.33,z),lerp(.45,.66,z),W,H);cam.style.transform+=' translateY('+shake.toFixed(1)+'px)';
  clear(s);drops(s,p,{kind:'flake',n:150,x:.32,spread:.2,y0:.6,y1:.69,land:.05,b0:.32,b1:.76,dur:.07,size:.009,seed:500,spin:5});
  o.style.opacity=seg(p,.74,.9).toFixed(3);o.querySelector('.cam').style.transform='scale('+lerp(1.12,1,seg(p,.74,1)).toFixed(4)+')';};
U.pellet=function(s,p){var a=s.arts[0],o=s.arts[1],cam=q(s,'.cam'),W=a.offsetWidth,H=a.offsetHeight;
  var z=ease(seg(p,.3,.5))*(1-ease(seg(p,.64,.74)));camS(cam,lerp(1,1.45,z),lerp(.5,.8,z),lerp(.5,.64,z),W,H);
  clear(s);drops(s,p,{kind:'flake',n:60,x:.2,spread:.08,y0:-.06,y1:.3,land:.03,b0:0,b1:.3,dur:.12,size:.008,seed:900});
  drops(s,p,{n:170,x:.857,spread:.02,y0:.6,y1:.69,land:.03,b0:.3,b1:.74,dur:.05,size:.0045,seed:1200});
  o.style.opacity=seg(p,.7,.86).toFixed(3);o.querySelector('.cam').style.transform='scale('+lerp(1.1,1,seg(p,.7,1)).toFixed(4)+')';};
var rail=d.querySelector('.rail'),railA=rail?[].slice.call(rail.querySelectorAll('a')):[],skip=d.querySelector('.skip-story'),story=d.querySelector('.story');
var chs=[];
function measure(){chs=[0,1,2].map(function(c){var ss=scenes.filter(function(s){return s.ch===c});
  var a=ss[0].el.offsetTop,b=ss[ss.length-1].el.offsetTop+ss[ss.length-1].el.offsetHeight-innerHeight;return [a,b]});
  scenes.forEach(function(s){sizeCanvas(s);s.dirty=true;s.last=-1});}
function frame(){ticking=false;var vh=innerHeight,y=window.scrollY||pageYOffset;
  scenes.forEach(function(s){var r=s.el.getBoundingClientRect();if(r.bottom<-50||r.top>vh+50)return;
    var p=clamp(-r.top/(r.height-vh));if(Math.abs(p-s.last)<.0004)return;s.last=p;
    s.caps.forEach(function(c){var on=p>=+c.dataset.a&&p<+c.dataset.b;if(on!==c._on){c._on=on;c.classList.toggle('on',on)}});
    if(U[s.name])U[s.name](s,p);});
  var st=story.offsetTop,en=st+story.offsetHeight-vh;var inS=y>st-vh*.4&&y<en+vh*.2;
  rail.classList.toggle('show',inS);var cur=null;scenes.forEach(function(s){var r=s.el.getBoundingClientRect();if(r.top<=1&&r.bottom>vh*.5)cur=s});rail.classList.toggle('dark',!!(cur&&cur.name==='inter'));skip.classList.toggle('show',inS);
  chs.forEach(function(c,i){var pr=clamp((y-c[0])/(c[1]-c[0]));var b=railA[i].querySelector('b');
    b.style.transform=(innerWidth<700?'scaleX(':'scaleY(')+pr.toFixed(4)+')';railA[i].classList.toggle('on',y>=c[0]-2&&y<c[1]+vh*.5);});
}
var ticking=false;function req(){if(!ticking){ticking=true;requestAnimationFrame(frame)}}
addEventListener('scroll',req,{passive:true});
addEventListener('resize',function(){measure();req()});
d.querySelectorAll('.cam img').forEach(function(i){if(!i.complete)i.addEventListener('load',function(){scenes.forEach(function(s){s.last=-1});req()})});
railA.forEach(function(a){a.addEventListener('click',function(ev){ev.preventDefault();var t=d.querySelector(a.getAttribute('href'));window.scrollTo({top:t.offsetTop+2,behavior:'smooth'})})});
measure();frame();
window.__hiw={scenes:scenes,frame:function(){scenes.forEach(function(s){s.last=-1});frame()}};
})();