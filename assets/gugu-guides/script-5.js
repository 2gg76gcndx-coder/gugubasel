
(function(){
  'use strict';
  function init(){
    const track=document.getElementById('page-scroll-track');
    const thumb=document.getElementById('page-scroll-thumb');
    if(!track||!thumb)return;
    let active=null,offset=0,frame=0;
    const root=()=>document.scrollingElement||document.documentElement;
    function scrollInfo(){
      const el=root();
      const viewport=window.visualViewport?window.visualViewport.height:window.innerHeight;
      const height=Math.max(el.scrollHeight,document.documentElement.scrollHeight,document.body.scrollHeight);
      const max=Math.max(0,height-window.innerHeight);
      const y=Math.max(0,Math.min(max,Math.max(window.scrollY||0,window.pageYOffset||0,el.scrollTop||0,document.body.scrollTop||0)));
      const rail=track.getBoundingClientRect().height;
      const size=Math.min(rail,Math.max(80,rail*(window.innerHeight/Math.max(height,1))));
      return {y,max,rail,size};
    }
    function draw(){
      frame=0;
      const m=scrollInfo();
      const fraction=m.max?m.y/m.max:0;
      thumb.style.setProperty('height',m.size+'px','important');
      thumb.style.setProperty('top',Math.round((m.rail-m.size)*fraction)+'px','important');
      track.setAttribute('aria-valuenow',String(Math.round(fraction*100)));
    }
    function refresh(){if(!frame)frame=requestAnimationFrame(draw);}
    function jump(y){
      const m=scrollInfo(),r=track.getBoundingClientRect();
      const fraction=Math.max(0,Math.min(1,(y-r.top-offset)/Math.max(1,m.rail-m.size)));
      window.scrollTo(0,Math.round(fraction*m.max));
      refresh();
    }
    track.addEventListener('pointerdown',function(e){
      if(e.pointerType==='mouse'&&e.button!==0)return;
      const t=thumb.getBoundingClientRect();
      offset=thumb.contains(e.target)?e.clientY-t.top:t.height/2;
      active=e.pointerId;
      try{track.setPointerCapture(active);}catch(_){}
      jump(e.clientY);e.preventDefault();
    });
    track.addEventListener('pointermove',function(e){if(active===e.pointerId){jump(e.clientY);e.preventDefault();}});
    function release(e){if(active!==e.pointerId)return;active=null;try{track.releasePointerCapture(e.pointerId);}catch(_){}}
    track.addEventListener('pointerup',release);
    track.addEventListener('pointercancel',release);
    track.addEventListener('keydown',function(e){
      let step=0;
      if(e.key==='ArrowDown')step=75;
      else if(e.key==='ArrowUp')step=-75;
      else if(e.key==='PageDown')step=window.innerHeight*.9;
      else if(e.key==='PageUp')step=-window.innerHeight*.9;
      else if(e.key==='Home')step=-Infinity;
      else if(e.key==='End')step=Infinity;
      else return;
      e.preventDefault();
      const m=scrollInfo();window.scrollTo(0,step===Infinity?m.max:step===-Infinity?0:m.y+step);
      refresh();
    });
    window.addEventListener('scroll',refresh,{passive:true});
    document.addEventListener('scroll',refresh,{passive:true,capture:true});
    window.addEventListener('resize',refresh,{passive:true});
    if(window.visualViewport)window.visualViewport.addEventListener('resize',refresh,{passive:true});
    document.addEventListener('toggle',refresh,true);
    document.addEventListener('change',refresh,true);
    if('ResizeObserver'in window)new ResizeObserver(refresh).observe(document.documentElement);
    // Also update in iOS preview environments where scrolling may not dispatch
    // an ordinary window scroll event on every frame.
    let lastY=-1,lastH=-1;
    function observe(){
      const m=scrollInfo();
      if(m.y!==lastY||m.max!==lastH){lastY=m.y;lastH=m.max;refresh();}
      requestAnimationFrame(observe);
    }
    draw();observe();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
