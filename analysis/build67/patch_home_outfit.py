import pathlib
root=pathlib.Path.home()/"workspace/emptybox-companion-ios"
p=root/"EmptyBox/Resources/Web/js/unified-ui.js";s=p.read_text()
old="""    const c=v23Current();home.dataset.v23Char=c.id;
    const sprite=$('v23-sprite'),src='assets/chars/'+({load:'load_home1',zj:'zuo_home',lc:'lin_home'}[c.id])+'/neutral.webp';"""
new="""    const c=v23Current();home.dataset.v23Char=c.id;
    // build67: home follows the wardrobe outfit (eb_look_v1), per character.
    // New-Year outfit never shows on home: ignore eb_ny_outfit_v1 here and
    // show the underlying daily outfit instead.
    let look={};
    try{look=JSON.parse(localStorage.getItem('eb_look_v1')||'{}')||{};}catch(e){}
    if(!look[c.id]){
      try{const rootData=JSON.parse(localStorage.getItem('emptybox.daily.v3')||'{}');look=(rootData.companion&&rootData.companion.eb_look_v1)||look;}catch(e){}
    }
    const outfit=(look[c.id]&&look[c.id].outfit)||'';
    const hi={load:{casual:'load_home1/neutral',plaid:'load_home2/neutral',school:'load/normal'},
      zj:{sleep:'zuo_home/neutral',school:'zuo/xf_normal',casual:'zuo_side/neutral'},
      lc:{home:'lin_home/neutral',school:'lin/normal',shirt:'lin_side2/neutral'}}[c.id]||{};
    const daily='assets/chars/'+({load:'load_home1',zj:'zuo_home',lc:'lin_home'}[c.id])+'/neutral.webp';
    const src=hi[outfit]?'assets/chars/'+hi[outfit]+'.webp':(outfit?'Companion/outfits/'+c.id+'/'+outfit+'/normal.webp':daily);
    const sprite=$('v23-sprite');
    sprite.onerror=()=>{sprite.onerror=null;if(sprite.getAttribute('src')!==daily)sprite.src=daily;};"""
assert old in s;s=s.replace(old,new,1);p.write_text(s)

# v56-c: home guard must not reset to hardcoded daily (would undo wardrobe sync)
p=root/"EmptyBox/Resources/Web/js/v56-c.js";s=p.read_text()
old2="""  if(sprite){
    var c0=curChar(),cur0=sprite.getAttribute("src")||"";
    if(cur0.indexOf("assets/ny/")!==-1)sprite.src=CHARS[c0].daily;
    if(home)home.dataset.nyOutfit="";
  }"""
new2="""  if(sprite){
    var cur0=sprite.getAttribute("src")||"";
    /* build67: 主页跟随日常换装（unified-ui renderV23Home 负责），
       这里只保证元旦装不出现在主页，不再写回写死日常图。 */
    if(cur0.indexOf("assets/ny/")!==-1)sprite.src=CHARS[curChar()].daily;
    if(home)home.dataset.nyOutfit="";
  }"""
assert old2 in s;s=s.replace(old2,new2,1);p.write_text(s)
print("home outfit patched")
