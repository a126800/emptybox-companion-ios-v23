(function(){function go(){var s=document.getElementById('three-person-scene');if(!s||s.dataset.v46)return;s.dataset.v46=1;
var name=s.querySelector('.who-name');if(name)name.textContent='三人修罗场';
var st=s.querySelector('#tp-title');if(st)st.textContent='你正和 Load 聊天，左见突然闯入…';
var top=s.querySelector('.tp-top');if(top&&!top.querySelector('.v46-live')){var l=document.createElement('span');l.className='v46-live';l.textContent='事件进行中';top.appendChild(l);}
var sub=s.querySelector('.tp-subtitle');
if(sub&&!s.querySelector('.v46-chips')){var c=document.createElement('div');c.className='v46-chips';c.innerHTML='<span>林创 · 在侧</span><span>Load · 你身边</span><span class="hot">左见 · 闯入！</span>';sub.parentNode.insertBefore(c,sub);}
try{if(window.ThreePersonActors&&ThreePersonActors.outfit){['load','zuo','lin'].forEach(function(id){ThreePersonActors.outfit(id,'home').catch(function(){});});}}catch(e){}
}
new MutationObserver(go).observe(document.body,{childList:true,subtree:true});go();})();
