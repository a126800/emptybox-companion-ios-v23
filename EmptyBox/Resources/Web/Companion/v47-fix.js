/* build47 约会：进页默认图书馆场景（与空间预览一致），结束约会不自动重开 */
(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
var armed=false;
function maybeStart(){
 var screen=$("screen-date"),room=$("dateRoom");
 if(!screen||!room)return;
 if(screen.hidden){armed=false;return}
 if(armed||!room.hidden)return;
 var chip=document.querySelector('#datePlaces .v41-place[data-key="library"]');
 if(!chip)return;
 armed=true;
 setTimeout(function(){if(!screen.hidden&&room.hidden)chip.click()},60);
}
var screen=$("screen-date");
if(screen)new MutationObserver(maybeStart).observe(screen,{attributes:true,attributeFilter:["hidden"]});
maybeStart();
})();
