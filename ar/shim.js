/* ألعاب فرفشة — طبقة تعريب وقت التشغيل لألعاب OpenGame (Apache-2.0).
   تترجم نصوص الواجهة (DOM + Canvas) من قاموس عربي بدون تعديل منطق اللعبة. */
(function(){
  'use strict';
  try{Object.defineProperty(Navigator.prototype,'language',{get:function(){return 'en-US'},configurable:true});
      Object.defineProperty(Navigator.prototype,'languages',{get:function(){return ['en-US','en']},configurable:true});}catch(e){}
  var D=Object.assign({},window.__AR_COMMON||{},window.__AR_GAME||{});
  var RULES=[].concat(window.__AR_GAME_RULES||[],window.__AR_COMMON_RULES||[]).map(function(r){return [new RegExp(r[0],r[2]||''),r[1]]});
  var U={};Object.keys(D).forEach(function(k){U[norm(k).toUpperCase()]=D[k]});
  var cache=new Map(), missing=new Set(); window.__arMissing=missing;
  var AR=/[\u0600-\u06FF]/;
  function norm(s){return String(s).replace(/\s+/g,' ').trim()}
  function look(s){
    if(Object.prototype.hasOwnProperty.call(D,s))return D[s];
    var u=s.toUpperCase(); if(Object.prototype.hasOwnProperty.call(U,u))return U[u];
    return null;
  }
  function core(s){
    var r=look(s); if(r!==null)return r;
    for(var i=0;i<RULES.length;i++){var m=RULES[i][0]; if(m.test(s)){return s.replace(m,function(){var a=arguments;return RULES[i][1].replace(/\$(\d)/g,function(_,n){var v=a[+n]||'';return /[A-Za-z]{2}/.test(v)?(core(v)||v):v})})}}
    // "WORD 12" / "WORD: 12" / "WORD 3/5"
    var m1=s.match(/^([A-Za-z][A-Za-z .!'’&-]*?)([\s:·#×x]*)([-+−$#]?\d[\d.,:/%s ]*[A-Za-z%]{0,3})$/);
    if(m1){var p=look(norm(m1[1])); if(p!==null)return p+' '+m1[3].trim();}
    // "12 WORD"
    var m2=s.match(/^([-+−$]?\d[\d.,:/%]*)(\s*[·x×]?\s*)([A-Za-z][A-Za-z .!'’-]*)$/);
    if(m2){var q=look(norm(m2[3])); if(q!==null)return m2[1]+' '+q;}
    // split by " · " / " / "
    if(/ [·|\/] /.test(s)){var parts=s.split(/( [·|\/] )/),ok=true,out=parts.map(function(p,j){if(j%2)return p; var t=norm(p); if(!/[A-Za-z]{2}/.test(t))return p; var x=core(t); if(x===null){ok=false;return p} return x}); if(ok)return out.join('');}
    return null;
  }
  function tr(s){
    if(typeof s==='string'&&/^\s*\d+s\s*$/.test(s))return s.replace('s','ث');
    if(typeof s!=='string'||!/[A-Za-z]{2}/.test(s)||AR.test(s))return s;
    if(cache.has(s))return cache.get(s);
    var lead=s.match(/^\s*/)[0],trail=s.match(/\s*$/)[0],n=norm(s),r=core(n);
    if(r===null){ if(n.length<1200) missing.add(n); r=s;} else r=lead+r+trail;
    if(cache.size<5000)cache.set(s,r); return r;
  }
  window.__arTr=tr;
  // ---- Canvas ----
  function patch(P){
    if(!P)return;
    ['fillText','strokeText'].forEach(function(fn){
      var o=P[fn]; if(!o)return;
      P[fn]=function(t,x,y,w){
        var s=tr(typeof t==='string'?t:String(t));
        if(s!==t&&AR.test(s)){
          var d=this.direction,a=this.textAlign,ls=this.letterSpacing;if(ls&&ls!=='0px')this.letterSpacing='0px';
          if(a==='start')this.textAlign='left'; else if(a==='end')this.textAlign='right';
          this.direction='rtl';
          var res=arguments.length>3?o.call(this,s,x,y,w):o.call(this,s,x,y);
          this.direction=d;this.textAlign=a;if(ls&&ls!=='0px')this.letterSpacing=ls;return res;
        }
        return arguments.length>3?o.call(this,s,x,y,w):o.call(this,s,x,y);
      };
    });
    var mt=P.measureText; if(mt)P.measureText=function(t){return mt.call(this,tr(typeof t==='string'?t:String(t)))};
  }
  patch(window.CanvasRenderingContext2D&&CanvasRenderingContext2D.prototype);
  patch(window.OffscreenCanvasRenderingContext2D&&OffscreenCanvasRenderingContext2D.prototype);
  // ---- DOM ----
  var ATTRS=['placeholder','title','aria-label','alt'];
  function doText(n){
    var p=n.parentNode; if(!p||p.nodeName==='SCRIPT'||p.nodeName==='STYLE')return;
    var v=n.nodeValue, s=tr(v);
    if(s!==v){n.nodeValue=s; if(p.classList&&p.nodeName!=='TITLE')p.classList.add('ar-t');}
  }
  function doEl(el){
    if(el.nodeType!==1)return;
    for(var i=0;i<ATTRS.length;i++){var a=el.getAttribute(ATTRS[i]); if(a){var s=tr(a); if(s!==a)el.setAttribute(ATTRS[i],s);}}
    if(el.nodeName==='INPUT'&&/^(button|submit)$/i.test(el.type)&&el.value){var s2=tr(el.value); if(s2!==el.value)el.value=s2;}
  }
  function walk(root){
    if(root.nodeType===3){doText(root);return}
    if(root.nodeType!==1&&root.nodeType!==9)return;
    if(root.nodeType===1){ if(root.nodeName==='SCRIPT'||root.nodeName==='STYLE')return; doEl(root);}
    var w=document.createTreeWalker(root,5,null),n;
    while((n=w.nextNode())){ if(n.nodeType===3)doText(n); else doEl(n); }
  }
  var busy=false;
  var mo=new MutationObserver(function(list){
    if(busy)return; busy=true;
    try{for(var i=0;i<list.length;i++){var m=list[i];
      if(m.type==='characterData')doText(m.target);
      else if(m.type==='attributes')doEl(m.target);
      else for(var j=0;j<m.addedNodes.length;j++)walk(m.addedNodes[j]);}}
    finally{busy=false}
  });
  mo.observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS});
  var st=document.createElement('style');
  st.textContent='.ar-t{unicode-bidi:plaintext;letter-spacing:0!important}';
  document.documentElement.appendChild(st);
  document.addEventListener('DOMContentLoaded',function(){walk(document.documentElement); document.documentElement.lang='ar'; document.head&&document.head.appendChild(st);});
  // ---- رجوع للموقع ----
  window.addEventListener('message',function(e){ if(e.data==='ar:missing'){ try{parent.postMessage({arMissing:[...missing]},'*')}catch(_){} } });
})();
