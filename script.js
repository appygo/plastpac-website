(function(){
  var d=document,root=d.documentElement;root.classList.add('js');
  var mq=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):null;
  var reduce=!!(mq&&mq.matches);
  function clamp(v,a,b){return v<a?a:v>b?b:v}
  function smooth(a,b,x){var t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}

  // DAY / NIGHT SHIFT
  var KEY='plastpac-shift';
  function apply(n){d.body.classList.toggle('night',n);
    d.querySelectorAll('.shift').forEach(function(b){b.setAttribute('aria-pressed',n?'true':'false');
      b.setAttribute('aria-label',n?'Night shift on. Switch to day shift':'Day shift on. Switch to night shift');});}
  var night=false;try{night=localStorage.getItem(KEY)==='night'}catch(e){}
  apply(night);
  d.querySelectorAll('.shift').forEach(function(b){b.addEventListener('click',function(){
    night=!night;apply(night);try{localStorage.setItem(KEY,night?'night':'day')}catch(e){}});});

  // MENU
  var mb=d.querySelector('.menu-btn'),nav=d.querySelector('.nav');
  if(mb&&nav){mb.addEventListener('click',function(){var o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o?'true':'false');mb.setAttribute('aria-label',o?'Close menu':'Open menu');});
    nav.addEventListener('click',function(e){if(e.target.tagName==='A'){nav.classList.remove('open');mb.setAttribute('aria-expanded','false')}});}

  // HEADER HEIGHT + SCROLLED STATE
  var head=d.querySelector('.site-head'),hh=64;
  function measure(){hh=head?head.offsetHeight:64;root.style.setProperty('--hh',hh+'px');}
  measure();

  // FORMS: validate, then a real thank-you state
  d.querySelectorAll('form.lead').forEach(function(f){
    var err=d.createElement('p');err.className='err-msg';err.setAttribute('role','alert');err.textContent='Please fill in the highlighted fields.';
    var sub=f.querySelector('[type=submit]');if(sub&&sub.parentNode)sub.parentNode.insertBefore(err,sub.nextSibling);
    f.addEventListener('submit',function(ev){ev.preventDefault();var ok=true;
      f.querySelectorAll('[required]').forEach(function(el){var bad=!el.value.trim()||(el.type==='email'&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.value));
        el.closest('label').classList.toggle('field-err',bad);if(bad)ok=false;});
      f.classList.toggle('invalid',!ok);if(!ok){var first=f.querySelector('.field-err input,.field-err select');if(first)first.focus();return;}
      var lines=[];f.querySelectorAll('input,select,textarea').forEach(function(el){if(!el.name||!el.value.trim())return;var l=el.closest('label');var t=l?l.childNodes[0].textContent.trim():el.name;lines.push(t+': '+el.value.trim());});var subj=f.getAttribute('data-subject')||'Website request';location.href='mailto:info@plastpac.com?subject='+encodeURIComponent(subj)+'&body='+encodeURIComponent(lines.join('\n'));var s=f.parentNode.querySelector('.sent');var nm=(f.querySelector('[name=name]')||{}).value||'';
      if(s){var h=s.querySelector('h3');if(nm&&h&&!h.getAttribute('data-base'))h.setAttribute('data-base',h.textContent);
        if(h)h.textContent=(nm?('Thanks, '+nm.trim().split(' ')[0]+'. '):'')+(h.getAttribute('data-base')||h.textContent);
        f.classList.add('done');s.classList.add('show');s.focus();
        var y=s.getBoundingClientRect().top+window.pageYOffset-hh-20;window.scrollTo({top:y,behavior:reduce?'auto':'smooth'});}});
    var s=f.parentNode.querySelector('.sent');if(s){var a=s.querySelector('.again');if(a)a.addEventListener('click',function(){f.reset();f.classList.remove('done');s.classList.remove('show');var h=s.querySelector('h3');if(h&&h.getAttribute('data-base'))h.textContent=h.getAttribute('data-base');});}
  });

  // REVEAL ON SCROLL
  var auto=d.querySelectorAll('main section:not(.hero):not(.scrolly) .card, main section:not(.hero):not(.scrolly) .sec-head:not([data-reveal]), main section:not(.hero):not(.scrolly) .two>div:not([data-reveal]), main .tblwrap:not([data-reveal]), main .cross:not([data-reveal]), main .loopgrid>a, main .builder>*, main .lt-grid>*');
  auto.forEach(function(el){if(!el.closest('[data-reveal]'))el.setAttribute('data-reveal','')});
  d.querySelectorAll('[data-reveal-group]').forEach(function(g){Array.prototype.forEach.call(g.children,function(c,i){c.classList.add('rv');c.style.transitionDelay=(i*0.09)+'s'})});
  var revs=d.querySelectorAll('[data-reveal],.rv');
  // stagger siblings in grids
  d.querySelectorAll('.cards,.loopgrid').forEach(function(g){Array.prototype.forEach.call(g.children,function(c,i){c.style.transitionDelay=(i%4*0.08)+'s'})});
  if(reduce||!('IntersectionObserver' in window)){revs.forEach(function(el){el.classList.add('in')})}
  else{var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -12% 0px',threshold:0.08});
    revs.forEach(function(el){io.observe(el)});}

  // PARALLAX targets
  var heroArt=d.querySelector('[data-parallax-hero]'),heroCopy=d.querySelector('[data-hero-copy]');
  var subHero=heroArt?null:d.querySelector('.hero .art');
  var pars=[].slice.call(d.querySelectorAll('[data-parallax]'));

  // SCROLLY sections
  var scrollies=[];
  function pinned(sec){var pin=sec.querySelector('.pin');return pin&&getComputedStyle(pin).position.indexOf('sticky')>-1}
  function goStep(sc,i){
    if(sc.isPinned){var r=sc.el.getBoundingClientRect(),top=r.top+window.pageYOffset-hh,len=sc.el.offsetHeight-sc.pin.offsetHeight;
      var p=(i+0.4)/sc.n;window.scrollTo({top:Math.round(top+p*len)+1,behavior:reduce?'auto':'smooth'});}
    else sc.render((i+0.4)/sc.n);}

  // ICE TEST
  var ice=d.getElementById('icetest');
  if(ice){(function(){
    var data=JSON.parse(d.getElementById('ice-data').textContent),n=data.length,last=n-1;
    var imgs=[].slice.call(ice.querySelectorAll('.ice-img')),ni=imgs.length;
    var btns=[].slice.call(ice.querySelectorAll('.stage-btn')),bar=ice.querySelector('.prog span');
    var frame=ice.querySelector('.ice-frame'),dim=ice.querySelector('.ice-dim'),copy=ice.querySelector('.ice-copy');
    var num=copy.querySelector('.stage-num'),title=copy.querySelector('.stage-title'),desc=copy.querySelector('.stage-desc');
    var stats=[].slice.call(copy.querySelectorAll('.boxstat')),hint=ice.querySelector('.ice-hint');
    imgs.forEach(function(im){im.removeAttribute('loading')});
    var cur=-1;
    function setText(i){if(i===cur)return;cur=i;var s=data[i];
      num.textContent=i<last?('Stage '+(i+1)+' of '+(n-1)):'The result';title.textContent=s.title;desc.textContent=s.desc;
      stats.forEach(function(el,k){el.setAttribute('data-state',s.boxes[k][0]);el.querySelector('.st').textContent=s.boxes[k][1]});
      btns.forEach(function(b,j){if(j===i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');b.classList.toggle('done',j<i)});
      frame.classList.toggle('final',i===last);
      if(!reduce){copy.classList.remove('tick');void copy.offsetWidth;copy.classList.add('tick');}
      if(hint)hint.classList.toggle('gone',i===last);}
    function render(p){p=clamp(p,0,0.99999);var local=p*n,i=Math.floor(local),fr=local-i;
      var base=Math.min(i,ni-1);
      for(var k=0;k<ni;k++){var o=(k===base)?1:0;
        if(k===base+1&&i<ni-1)o=reduce?0:smooth(0.62,1,fr);
        imgs[k].style.opacity=o;}
      dim.style.opacity=i===last?smooth(0,0.3,fr):(i===last-1?smooth(0.8,1,fr)*0.5:0);
      if(bar)bar.style.width=(p*100).toFixed(2)+'%';
      setText(i);}
    var sc={el:ice,pin:ice.querySelector('.pin'),n:n,render:render};scrollies.push(sc);
    btns.forEach(function(b){b.addEventListener('click',function(){goStep(sc,+b.getAttribute('data-step'))})});
    // swipe fallback on the picture
    var x0=null,y0=null;
    frame.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
    frame.addEventListener('touchend',function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;
      if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)goStep(sc,clamp(cur+(dx<0?1:-1),0,last));x0=null},{passive:true});
    render(0);
  })();}

  // LOOP
  var lp=d.querySelector('.loop-scrolly');
  if(lp){(function(){
    var nodes=[].slice.call(lp.querySelectorAll('.lp-node')),pics=[].slice.call(lp.querySelectorAll('.lp-img')),steps=[].slice.call(lp.querySelectorAll('.lp-step'));
    var arc=lp.querySelector('.lp-arc'),n=steps.length,cur=-1;
    function render(p){p=clamp(p,0,0.99999);var i=Math.floor(p*n);
      // arc reaches each node as its step begins, closes the circle at the end
      arc.style.strokeDashoffset=(100-clamp(p*1.12,0,1)*100).toFixed(2);
      if(i===cur)return;cur=i;
      nodes.forEach(function(el,k){el.classList.toggle('on',k<=i)});
      pics.forEach(function(el,k){el.classList.toggle('on',k===i)});
      steps.forEach(function(el,k){el.classList.toggle('on',k===i)});}
    var sc={el:lp,pin:lp.querySelector('.pin'),n:n,render:render};scrollies.push(sc);
    nodes.forEach(function(el,k){el.style.cursor='pointer';el.addEventListener('click',function(){goStep(sc,k)})});
    render(0);
  })();}

  // ONE SCROLL LOOP
  var vh=window.innerHeight,ticking=false;
  function frameFn(){ticking=false;var y=window.pageYOffset;
    if(head)head.classList.toggle('scrolled',y>8);
    if(!reduce){
      if(heroArt&&y<vh*1.3){heroArt.style.transform='translate3d(0,'+(y*0.32).toFixed(1)+'px,0) scale('+(1+y/vh*0.06).toFixed(4)+')';
        if(heroCopy){heroCopy.style.transform='translate3d(0,'+(y*0.12).toFixed(1)+'px,0)';heroCopy.style.opacity=clamp(1-y/(vh*0.75),0,1).toFixed(3);}}
      if(subHero&&y<vh*1.3){subHero.style.transform='translate3d(0,'+(y*0.28).toFixed(1)+'px,0)';}
      for(var i=0;i<pars.length;i++){var el=pars[i],r=el.parentNode.getBoundingClientRect();if(r.bottom<-100||r.top>vh+100)continue;
        var sp=parseFloat(el.getAttribute('data-parallax'))||0.1,c=(r.top+r.height/2-vh/2);
        el.style.transform='translate3d(0,'+(-c*sp).toFixed(1)+'px,0)';}
    }
    for(var j=0;j<scrollies.length;j++){var sc=scrollies[j];if(!sc.isPinned)continue;
      var rr=sc.el.getBoundingClientRect(),len=sc.el.offsetHeight-sc.pin.offsetHeight;
      if(rr.bottom<-50||rr.top>vh+50)continue;
      sc.render(len>0?(hh-rr.top)/len:0);}
  }
  function onScroll(){if(!ticking){ticking=true;requestAnimationFrame(frameFn)}}
  function onResize(){vh=window.innerHeight;measure();scrollies.forEach(function(sc){sc.isPinned=pinned(sc.el)});onScroll();}
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',onResize);
  window.addEventListener('orientationchange',onResize);
  if(mq&&mq.addEventListener)mq.addEventListener('change',function(e){reduce=e.matches});
  onResize();

  // BACK-ROOM CHECK
  var bc=document.getElementById('backcheck');
  if(bc){var out=bc.querySelector('.bc-out');function score(){var n=bc.querySelectorAll('input:checked').length;
    var msg=['Tick what you see in your back room.','One problem box in the mix. Worth asking your growers about.','Your back room is paying for wax and foam. That is where the supplier letter helps.','Your back room is paying for wax and foam. That is where the supplier letter helps.','Most of your waste stream is boxes that cannot go back. Time for the letter.','Most of your waste stream is boxes that cannot go back. Time for the letter.'][Math.min(n,5)];
    out.querySelector('strong').textContent=n+' of '+bc.querySelectorAll('input').length;out.querySelector('span').textContent=msg;}
    bc.addEventListener('change',score);score();}
  // SUPPLIER LETTER
  var lt=document.getElementById('letter');
  if(lt){var body=lt.querySelector('.letter-body');
    function fill(){lt.querySelectorAll('[data-f]').forEach(function(inp){var v=inp.value.trim()||inp.getAttribute('placeholder');
      body.querySelectorAll('[data-v="'+inp.getAttribute('data-f')+'"]').forEach(function(s){s.textContent=v})})}
    lt.addEventListener('input',fill);fill();
    var cp=lt.querySelector('.copy');cp.addEventListener('click',function(){var t=body.innerText;
      function done(){cp.textContent='Copied \u2713';setTimeout(function(){cp.textContent='Copy letter'},2000)}
      if(navigator.clipboard){navigator.clipboard.writeText(t).then(done,function(){fallback(t);done()})}else{fallback(t);done()}});
    function fallback(t){var ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(e){}ta.remove()}
    lt.querySelector('.print').addEventListener('click',function(){window.print()});
    var em=lt.querySelector('.email');if(em)em.addEventListener('click',function(){location.href='mailto:?subject='+encodeURIComponent('Shipping to us in ecoBox')+'&body='+encodeURIComponent(body.innerText)});}
})();
