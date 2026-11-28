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
  var CJK=/[\u3400-\u9fff\uff01-\uff5e]/;
  var ZR=(window.__AR_ZH_RULES||[]).map(function(r){return [new RegExp(r[0],r[2]||''),r[1]]});
  function trZh(s){
    var r=look(s); if(r!==null)return r;
    var st=s.trim(); r=look(st); if(r!==null)return r;
    if(ZR.length&&ZR[0][0].test(s))return '';
    for(var i=1;i<ZR.length;i++){var m=st.match(ZR[i][0]); if(m){return ZR[i][1].replace(/\$(\d)/g,function(_,n){return m[+n]||''}).replace(/\s+$/,'');}}
    var nums=[]; var t=s.replace(/\d+(?:\.\d+)?/g,function(m){nums.push(m);return '⟨n⟩'});
    if(nums.length){ r=look(t); if(r!==null){var k=0; return r.replace(/⟨n⟩/g,function(){return nums[k++]||''});} }
    if(s.indexOf('\n')>=0){ var parts=s.split('\n'),ok=false; var o=parts.map(function(x){var y=x.trim()?trZh(x):null; if(y!==null&&y!==x){ok=true;return y} return x}); return ok?o.join('\n'):null; }
    return null;
  }
  function tr(s){
    if(typeof s==='string'&&/^\s*\d+s\s*$/.test(s))return s.replace('s','ث');
    if(typeof s==='string'&&CJK.test(s)&&!AR.test(s)){
      if(cache.has(s))return cache.get(s);
      var z=trZh(s); if(z===null){ if(s.length<300) missing.add(s); z=s; }
      if(cache.size<20000)cache.set(s,z); return z;
    }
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

  // ---- Cocos Creator (2.x / 3.x) ----
  function trRich(v){ return String(v).replace(/(^|>)([^<]+)(?=<|$)/g,function(m,a,b){var x=tr(b);return a+x}); }
  function hookCocos(){
    var cc=window.cc; if(!cc||!cc.Label||cc.__arHooked)return !!(cc&&cc.__arHooked); cc.__arHooked=true;
    function isBitmap(l){ try{ return !!(l.font&&cc.BitmapFont&&l.font instanceof cc.BitmapFont) || !!(l._bmFontOriginalSize>0&&l.font&&!l.useSystemFont&&l.font._fntConfig) }catch(e){return false} }
    function fix(l){
      try{ if(isBitmap(l))return; var v=l._string; if(typeof v!=='string'||!v)return; var t=tr(v);
        if(t!==v){ l._string=t; if(l.cacheMode)l.cacheMode=0; if(l.setVertsDirty)l.setVertsDirty(); if(l.markForUpdateRenderData)l.markForUpdateRenderData(true); if(l._forceUpdateRenderData)l._forceUpdateRenderData(); }
      }catch(e){}
    }
    [cc.Label].forEach(function(C){
      var P=C.prototype, d=null, o=P; while(o&&!(d=Object.getOwnPropertyDescriptor(o,'string')))o=Object.getPrototypeOf(o);
      if(d&&d.set){ Object.defineProperty(P,'string',{configurable:true,enumerable:d.enumerable,get:d.get,set:function(v){ if(!isBitmap(this)){var t=tr(v==null?'':String(v)); if(t!==v&&this.cacheMode)this.cacheMode=0; v=t;} d.set.call(this,v);} }); }
      ['onEnable','onLoad','__preload'].forEach(function(fn){ var f=P[fn]; if(typeof f==='function'){ P[fn]=function(){ fix(this); return f.apply(this,arguments); }; } });
    });
    if(cc.RichText){ var RP=cc.RichText.prototype,rd=null,ro=RP; while(ro&&!(rd=Object.getOwnPropertyDescriptor(ro,'string')))ro=Object.getPrototypeOf(ro);
      if(rd&&rd.set)Object.defineProperty(RP,'string',{configurable:true,get:rd.get,set:function(v){rd.set.call(this,trRich(v==null?'':v))}});
      var ron=RP.onEnable; if(typeof ron==='function')RP.onEnable=function(){ try{ if(typeof this._string==='string'){var t=trRich(this._string); if(t!==this._string){this._string=t; if(this._updateRichText)this._updateRichText();}} }catch(e){} return ron.apply(this,arguments); };
    }
    return true;
  }
  var tries=0, iv=setInterval(function(){ if(hookCocos()||++tries>600)clearInterval(iv); },25);
  // ---- رجوع للموقع ----
  window.addEventListener('message',function(e){ if(e.data==='ar:missing'){ try{parent.postMessage({arMissing:[...missing]},'*')}catch(_){} } });
})();
