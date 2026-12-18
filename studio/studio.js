'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const reduced=matchMedia('(prefers-reduced-motion: reduce)'), fine=matchMedia('(hover:hover) and (pointer:fine)');
const arrow='<svg class="ne"><use href="#arrow"/></svg>', spark='<svg aria-hidden="true"><use href="#spark"/></svg>';
const art=(key,prefix='')=>'art/'+prefix+key+'.webp';
const pad=n=>String(n).padStart(2,'0');
const home=$('main'), sky=$('.sky'), page=$('#project'), bar=$('header'), dialog=$('#viewer');
const byId=id=>projects.find(p=>p.id===id);
const slides=[['1-1','1-1.2'],['1-3','1-3.6'],['1-2','1-2.3'],['3-2','3-2.3']];
let slide=0,last=0,category='best',active=null,listing=[],entries=[],pos=0,large=false;
const labels={best:'精选',1:'插画图库',2:'数字头像',3:'潮玩与产品',4:'角色 IP',5:'空间与手绘',6:'社交媒体',all:'全部'};
const tabOrder=['best','3','1','4','2','6','5','all'];
function sparkle(x,y,amount=9){
 if(reduced.matches)return;
 for(let i=0;i<amount;i++){
  const el=document.createElement('span'),a=i/amount*Math.PI*2,r=35+Math.random()*69;
  el.className='burst';el.innerHTML=spark;el.style.cssText='left:'+x+'px;top:'+y+'px;--dx:'+Math.cos(a)*r+'px;--dy:'+Math.sin(a)*r+'px;color:'+(i%2?'#fff68e':'#ffbade');
  sky.append(el);setTimeout(()=>el.remove(),900)
 }
}
function dust(){
 let seed=91;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 let html='';
 for(let i=0;i<130;i++){
  let x=rnd()*100,y=7+rnd()*83,r=1+rnd()*2.7;
  html+='<i style="left:'+x+'%;top:'+y+'%;width:'+r+'px;height:'+r+'px;opacity:'+(rnd()*.6+.24)+'"></i>'
 }
 for(let [x,y,w,tail] of [[4,28,25],[29,15,19,1],[47,20,41],[49,52,23],[43,74,35,1],[3,63,13],[53,84,16],[93,24,17],[93,69,34],[88,41,11],[58,13,25,1],[35,86,12],[19,20,11],[50,36,12],[11,81,10],[51,65,12],[68,10,9],[8,43,8],[97,52,12]]){
  if(tail)html+='<b style="left:'+x+'%;top:'+y+'%"></b>';
  html+='<svg style="left:calc('+x+'% - '+w/2+'px);top:calc('+y+'% - '+w/2+'px);width:'+w+'px;height:'+w+'px;animation-delay:-'+rnd()*4+'s"><use href="#spark"/></svg>'
 }
 $('.dust').innerHTML=html
}
dust();
sky.addEventListener('click',e=>{if(!e.target.closest('a,button'))sparkle(e.clientX,e.clientY-sky.getBoundingClientRect().top)});
const hero=$('#heroLink');
if(fine.matches)sky.addEventListener('pointermove',e=>{
 if(reduced.matches)return;
 hero.style.setProperty('--x',(e.clientX/innerWidth-.5)*23+'px');
 hero.style.setProperty('--y',(e.clientY/innerHeight-.5)*16+'px')
},{passive:true});
sky.addEventListener('pointerleave',()=>{hero.style.removeProperty('--x');hero.style.removeProperty('--y')});
new IntersectionObserver(([v])=>sky.classList.toggle('rest',!v.isIntersecting)).observe(sky);
let request=0;
function turn(step){
 slide=(slide+step+slides.length)%slides.length;
 const [id,key]=slides[slide],token=++request,im=new Image(),p=byId(id);
 im.onload=()=>{
  if(token!==request)return;
  im.alt=p.title;im.id='heroArt';im.draggable=false;
  $('#heroArt').replaceWith(im);
  if(!reduced.matches)im.animate([{opacity:0,transform:'translateX('+30*step+'px) scale(.94) rotate('+step*5+'deg)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'});
  const label=$('#heroCaption');label.textContent=p.title;label.href=hero.href='#series-'+id;hero.setAttribute('aria-label','查看'+p.title);$('#num').textContent=pad(slide+1)
 };
 im.onerror=()=>notify('封面加载失败，请重试');im.src=art(key,'h')
}
$('.pager .prev').onclick=()=>turn(-1);$('.pager .forward').onclick=()=>turn(1);
function swipe(el,callback){
 let x,y,blocked=false;
 el.addEventListener('touchstart',e=>{blocked=false;x=e.touches.length===1?e.touches[0].clientX:null;y=e.touches[0].clientY},{passive:true});
 el.addEventListener('touchend',e=>{if(x==null)return;const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4){blocked=true;callback(dx<0?1:-1)}x=null},{passive:true});
 el.addEventListener('click',e=>{if(blocked){blocked=false;e.preventDefault();e.stopPropagation()}},true)
}
swipe(hero,turn);
const observer=new IntersectionObserver(items=>items.forEach(({target,isIntersecting})=>{if(isIntersecting){target.src=target.dataset.src;observer.unobserve(target)}}),{rootMargin:'185px 0px'});
function lazy(scope){scope.querySelectorAll('img[data-src]').forEach(i=>{if(!i.hasAttribute('src'))observer.observe(i)})}
// Keep the image's proportions when categories change the neighboring card.
const layouts={
 '3-7':['city',1.60], '4-6':['waka',1.12], '6-1':['social',1.67],
 '3-1':['gentlemen',1.90], '3-2':['pair',1.57], '3-3':['meituan',1.73],
 '3-4':['coffee',520/281], '3-8':['radio',840/540], '5-1':['paper',840/473],
 '3-5':['poster',840/473], '3-6':['paper',840/571],
 '4-2':['stickers',1.91], '4-3':['friends',2.55],
 '4-4':['cityscape',1.68], '4-5':['paper',840/474]
};
function layout(p){
 if(p.id.startsWith('2-'))return ['avatars',1.5];
 if(layouts[p.id])return layouts[p.id];
 const [w,h]=images[p.cover[0]];
 return ['poster',w/h]
}
function card(p,i){
 const [kind,ratio]=layout(p);
 const frames=p.cover.map(k=>'<img data-src="'+art(k,'t')+'" alt="" decoding="async">').join('');
 const badge=kind==='social'?'<b>▶　两支短片</b>':'';
 return '<a href="#series-'+p.id+'" class="card" style="--tone:'+p.color+';--ratio:'+ratio+';animation-delay:'+Math.min(i*38,190)+'ms"><div class="pic" data-kind="'+kind+'">'+frames+badge+'</div><div class="meta"><div><strong>'+p.title+'</strong><small>'+p.tag+'</small></div>'+arrow+'</div></a>'
}
function rows(items){
 let html='';
 for(let i=0;i<items.length;){
  const n=items.length-i===3?3:2;
  const row=items.slice(i,i+n);
  html+='<div class="shelf">'+row.map((p,j)=>card(p,i+j)).join('')+'</div>';
  i+=n
 }
 return html
}

const hashFor=id=>id==='best'?'#work':'#category-'+id;
const selectionSize=8;
const groupItems=id=>id==='best'?projects.slice(0,selectionSize):id==='all'?projects:projects.filter(p=>p.id[0]===id);
const filters=$('.filters'),grid=$('#grid'),more=$('.more');
const mosaic='<svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor"><rect x="1" y="1" width="8" height="8" rx="2"/><rect x="11" y="1" width="8" height="8" rx="2"/><rect x="1" y="11" width="8" height="8" rx="2"/><rect x="11" y="11" width="8" height="8" rx="2"/></svg>';
filters.innerHTML=tabOrder.map(id=>{
 const total=groupItems(id).length;
 return '<button type="button" data-id="'+id+'" aria-controls="grid" aria-label="'+labels[id]+'，'+total+' 个系列">'+(id==='best'?spark:id==='all'?mosaic:'')+'<span>'+labels[id]+'</span><b>'+total+'</b></button>'
}).join('');
$$('.filters button').forEach(b=>b.onclick=()=>{if(category!==b.dataset.id)go(hashFor(b.dataset.id),true)});
function syncControls(){
 for(const b of filters.children)b.setAttribute('aria-pressed',String(b.dataset.id===category));
 $('#gallery-status').textContent=labels[category]+'，展示 '+listing.length+' 个系列，共 '+projects.length+' 个系列';
 if(category==='all'){
  more.innerHTML='<span class="return-works">返回作品目录 <svg aria-hidden="true"><use href="#arrow"/></svg></span>';
  more.classList.add('to-index');return
 }
 const featured=category==='best',others=projects.filter(p=>!listing.includes(p));
 const picks=['1-3.6','3-2.3','4-3.1'].map(k=>'<img alt="" width="128" height="128" data-src="'+art(k,'t')+'">').join('');
 more.classList.remove('to-index');
 more.innerHTML='<span class="companions" aria-hidden="true">'+picks+'</span>'+
  '<span class="more-message"><strong>还有 '+others.length+' 个系列</strong><span>'+(featured?'当前展示精选作品':'当前分类 · '+labels[category])+'　'+listing.length+' / '+projects.length+'</span></span>'+
  '<span class="open-all">查看全部作品 <svg aria-hidden="true" class="'+(featured?'below':'')+'"><use href="#arrow"/></svg></span>'+spark+spark;
 if(!home.hidden)lazy(more)
}
function gallery(id){
 category=tabOrder.includes(id)?id:'best';listing=groupItems(category);
 grid.innerHTML=rows(listing);syncControls();
 if(!home.hidden)lazy(grid)
}
more.onclick=()=>{
 if(category==='all'){
  filters.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  scrollTo({top:getTop('work'),behavior:reduced.matches?'instant':'smooth'});return
 }
 if(category!=='best'){go('#category-all');return}
 // Keep the current eight cards mounted and expand immediately after them.
 const before=listing.length;
 history.replaceState({...history.state,y:scrollY,category},'');
 category='all';listing=groupItems(category);
 history.pushState({category},'',hashFor(category));
 grid.insertAdjacentHTML('beforeend',rows(listing.slice(before)));
 syncControls();lazy(grid);
 const next=grid.querySelectorAll('.card')[before];
 const top=Math.round(next.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(bar).height)-20);
 history.replaceState({category,y:top},'');
 next.focus({preventScroll:true});
 scrollTo({top,behavior:reduced.matches?'instant':'smooth'})
};


$('#random').onclick=()=>{let r;do{r=projects[Math.floor(Math.random()*projects.length)]}while(r.id===previousPick);previousPick=r.id;go('#series-'+r.id)};
let previousPick='';
const jobs=[['2025.07 — 至今','巨星传奇','角色原画','主导周同学形象升级、风格图库、盲盒与大娃原画，以及青年汇市集和快闪空间设计。'],['2023.07 — 2025.07','Soul APP','原画师','负责数字头像、卡通潮玩与衍生品原画，参与迪士尼等商业 IP 合作。搭建团队 AI 绘画流程，单图平均节省 33% 绘制时间。'],['2022.03 — 2023.07','极链科技','潮玩设计师','为腾讯《斗罗大陆》设计潮玩角色，参与湖南卫视明星周边开发。'],['2020.07 — 2020.12','三只松鼠','产品策划','参与文创产品策划，跟进打样、包装印刷与上线。'],['2016 — 2020','北京理工大学','本科','产品设计与工商管理双学位。']];
$('.jobs').innerHTML=jobs.map(([time,name,title,text])=>'<details><summary><small>'+time+'</small>'+name+'<small>'+title+'</small></summary><p>'+text+'</p></details>').join('');
function filmPair(){
 const films=[
 ['birthday','周杰伦生日短片','倒数三秒，烛火变成一颗星。周同学坐在蛋糕上弹着琴，按下暂停，看看自己抽到了哪句祝福。'],
 ['christmas','把围巾绕成一棵圣诞树','我负责并独立创作了这支圣诞短片。手指跟着节奏摆动，围巾越绕越长，最后一颗星落在帽子上。']
 ];
 return '<section class="films">'+films.map(([k,title,desc])=>'<div><div class="screen"><button class="play" data-film="'+k+'" aria-label="播放'+title+'"><img src="'+art(k)+'" width="960" height="1280" alt="'+title+'"><span><svg viewBox="0 0 24 24"><path d="M6 4 Q6 2 8 3 L21 11 Q23 12 21 13 L8 21 Q6 22 6 20 Z" fill="currentColor"/></svg>播放　00:12</span></button></div><h3>'+title+'</h3><p>'+desc+'</p></div>').join('')+'</section>'
}
function playFilm(button){
 const v=document.createElement('video'),k=button.dataset.film;
 v.setAttribute('aria-label',button.querySelector('img').alt);v.controls=true;v.playsInline=true;
 v.poster=art(k);v.src='films/'+k+'.mp4';v.preload='none';
 v.addEventListener('play',()=>$$('.screen video').forEach(other=>{if(other!==v)other.pause()}));
 v.addEventListener('error',()=>{v.replaceWith(button);notify('视频加载失败，请重新播放')},{once:true});
 button.replaceWith(v);v.focus({preventScroll:true});v.play().catch(()=>{})
}
function extra(p){
 if(p.id==='6-1')return filmPair()+'<section class="results"><h3>圣诞短片 · 微信视频号表现</h3><div class="metrics">'+[['8,799','爱心'],['6,738','点赞'],['1,302','转发'],['95','评论']].map(([n,t])=>'<div><strong>'+n+'</strong>'+t+'</div>').join('')+'</div><p>这支短片的爱心数是同期截图中其余 7 条视频最高值（933）的 <b>9.4 倍</b>。</p></section><section class="group notes"><h3>小红书作品</h3>'+[[2,'围巾圣诞树','376 赞 · 73 收藏 · 37 评论'],[0,'雪人也怕冷吗？','302 赞 · 56 收藏 · 31 评论'],[1,'周同学电脑桌宠','464 赞 · 96 收藏 · 106 评论']].map(([n,t,stats])=>'<a href="'+notes[n]+'" target="_blank" rel="noopener noreferrer"><span>'+t+'</span><small>'+stats+'</small>'+arrow+'</a>').join('')+'<p>数据记录于 2026 年 12 月 18 日</p></section>';
 if(p.id==='3-8')return '<section class="group launch"><h3>首发构想 · 三篇小红书笔记</h3>'+[['07.13','神秘电台开始试音','让调频声先于产品出现，留一个悬念。'],['07.15','明晚七点十六分，请准时收听','公布开售时间与首批 716 个挂件的九折规则。'],['07.16','周同学电台，今日开售','19:16 发布新品图文，同步开售，第二批 1,000 个恢复常规价。']].map(([date,t,desc])=>'<div><b>'+date+'</b><div><strong>'+t+'</strong><p>'+desc+'</p></div></div>').join('')+'</section>';
 return ''
}
function moodSwitch(){
 const group=page.querySelector('.duo + .group');
 const row=document.createElement('div');row.className='moods';row.setAttribute('aria-label','切换角色情绪');
 const states=['恋爱','活泼','忧伤','稳重'];
 row.innerHTML=states.map((s,i)=>'<button aria-pressed="false" style="--mood:'+['#ff99cc','#ffdb4a','#73d3ff','#9077f8'][i]+'">'+s+'</button>').join('');
 group.querySelector('h3').after(row);
 Array.from(row.children).forEach((button,i)=>button.onclick=()=>{
  Array.from(row.children).forEach(b=>b.setAttribute('aria-pressed',String(button===b)));
  group.querySelectorAll('figure').forEach((f,j)=>{f.hidden=Math.floor(j/2)!==i;if(!f.hidden)f.classList.add('appear')});
 });
 row.firstChild.click()
}
function project(p){
 active=p;entries=[];document.title=p.title+' · 袁嘉明作品集';
 const groupHTML=p.groups.map(([title,n,keys,desc])=>{
 const cells=keys.map((k,j)=>{
 const [w,h,label,story]=images[k],i=entries.length,alt=label||((title||p.title)+' '+(j+1));
 entries.push({k,alt,story,w,h});
 const src=n===1||k==='coffee'||(n===2&&innerWidth>940)||(k.startsWith('2-')&&devicePixelRatio>=2&&innerWidth>780)?'':'t',small=art(k,src);
 return '<figure><button class="plate" data-i="'+i+'" aria-label="放大查看 '+alt+'"><img '+(i===0?'src':'data-src')+'="'+small+'" '+' width="'+w+'" height="'+h+'" alt="'+alt+'" decoding="async"></button>'+(story?'<figcaption><b>'+alt+'</b>'+story+'</figcaption>':'')+'</figure>'
 }).join('');
 return '<section class="group'+(keys[0]==='ed-wa1'?' duo':'')+'">'+(title?'<h3>'+title+'</h3>':'')+(desc?'<p>'+desc+'</p>':'')+'<div class="plates n'+n+'">'+cells+'</div></section>'
 }).join('');
 const pool=listing.includes(p)&&listing.length>1?listing:projects,nxt=pool[(pool.indexOf(p)+1)%pool.length];
 page.dataset.id=p.id;
 page.style.setProperty('--tone',p.color);
 page.innerHTML='<div class="wrap case"><a class="back" href="'+hashFor(category)+'">← 返回作品展厅</a><div class="intro"><div><span class="eyebrow">'+p.tag+'</span><h1 tabindex="-1">'+p.title+'</h1></div><p class="desc">'+p.desc+'</p></div>'+(p.id==='4-6'?'<div class="waka"><img src="art/ed-mark.webp" alt="WAKAEMO"><img src="art/ted-hero.webp" alt="WAKAEMO 角色设定"></div>':'')+groupHTML+extra(p)+'<div class="finish"><a class="back" href="'+hashFor(category)+'">← 返回作品展厅</a><a href="#series-'+nxt.id+'">下一个项目 <b>'+nxt.title+'</b> '+arrow+'</a></div></div>';
 if(p.id==='4-6')moodSwitch();
 lazy(page)
}
page.addEventListener('click',e=>{const trigger=e.target.closest('.play');if(trigger)return playFilm(trigger);const button=e.target.closest('.plate');if(button)openImage(+button.dataset.i)});
function draw(){
 const {k,alt,story,w,h}=entries[pos];large=false;
 $('#stage').innerHTML='<img src="'+art(k)+'" alt="'+alt+'">';
 $('#stage').className=h/w>2?'long':'';
 $('#stage').scrollTop=0;$('#stage').scrollLeft=0;
 $('#zoom').textContent='＋';$('#zoom').setAttribute('aria-label','放大');
 $('#caption').textContent=alt+(story?'　'+story:'');
 $('.tools span').textContent=pad(pos+1)+'  /  '+pad(entries.length);
 $$('#viewer .circle').forEach(b=>b.hidden=entries.length<2)
}
function openImage(i){pos=i;draw();dialog.showModal();$('#close').focus({preventScroll:true})}
function flip(d){pos=(pos+d+entries.length)%entries.length;draw()}
$('#viewer .prev').onclick=()=>flip(-1);$('#viewer .forward').onclick=()=>flip(1);$('#close').onclick=()=>dialog.close();
swipe($('#stage'),d=>{if(!large)flip(d)});
function zoom(e){
 const area=$('#stage'),b=area.firstChild.getBoundingClientRect(),x=e.target===area.firstChild?(e.clientX-b.left)/b.width:.5,y=e.target===area.firstChild?(e.clientY-b.top)/b.height:.5;
 large=!large;area.classList.toggle('zoomed',large);$('#zoom').textContent=large?'−':'＋';$('#zoom').setAttribute('aria-label',large?'缩小':'放大');
 area.scrollLeft=area.scrollWidth*x-area.clientWidth/2;area.scrollTop=area.scrollHeight*y-area.clientHeight/2
}
$('#zoom').onclick=zoom;$('#stage').onclick=e=>{if(e.target.id==='stage')dialog.close();else zoom(e)};
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 const d=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
 if(dialog.open){if(d&&!large){e.preventDefault();flip(d)}}
 else if(d&&!active&&scrollY<sky.offsetHeight*.4)turn(d);
 else if(e.key==='Escape'&&active)go(hashFor(category))
});
let timer;function notify(t){clearTimeout(timer);$('.toast').textContent=t;timer=setTimeout(()=>$('.toast').textContent='',2400)}
$('#copy').onclick=async()=>{
 const email='2568808450@qq.com';
 try{await navigator.clipboard.writeText(email);notify('邮箱已复制')}catch{
 const t=document.createElement('textarea');t.value=email;document.body.append(t);t.select();const ok=document.execCommand('copy');t.remove();notify(ok?'邮箱已复制':'请长按邮箱复制')
 }
};
const getTop=id=>Math.max(0,document.getElementById(id).getBoundingClientRect().top+scrollY-(id==='work'||id==='about'?26:90));
function route(h,smooth=false,restore){
 $$('.screen video').forEach(v=>v.pause());observer.disconnect();dialog.close();lazy($('#contact'));
 const id=h.slice(1),p=id.startsWith('series-')&&byId(id.slice(7));
 const was=active;let y=0;
 if(p){
 home.hidden=true;page.hidden=false;
 if(!listing.length||restore?.category)gallery(restore?.category||'best');
 project(p);page.querySelector('h1').focus({preventScroll:true})
 }else{
 active=null;home.hidden=false;page.hidden=true;
 document.title='袁嘉明作品集 · 角色原画、IP 设计与潮玩';
 if(!listing.length||id.startsWith('category-')||id==='work')gallery(id.startsWith('category-')?id.slice(9):id==='work'?'best':restore?.category||category);
 else {lazy(grid);lazy(more)}
 lazy($('#about'));
 const target=id.startsWith('category-')?'work':id;
 y=['about','work','contact','skills'].includes(target)?getTop(target):0
 }
 if(restore?.y!=null)y=restore.y;
 bar.classList.remove('tuck');bar.classList.toggle('solid',!!active||y>90);
 last=y;scrollTo({top:y,behavior:smooth&&!p&&!was&&!reduced.matches?'smooth':'instant'});
 if(!p&&restore?.from){const el=$('#grid [href="#series-'+restore.from+'"]');el?.focus({preventScroll:true})}
}
history.scrollRestoration='manual';
function go(h,replace=false){
 if(active&&(h===hashFor(category)||h==='#work')&&history.state?.origin){history.back();return}
 const p=h.startsWith('#series-');
 const origin=!!(p&&!active&&scrollY>sky.offsetHeight*.55&&scrollY<getTop('about'));
 history.replaceState({...history.state,y:scrollY,category,from:p?h.slice(8):null},'');
 if(active&&p)replace=true;
 history[replace?'replaceState':'pushState']({category,origin:origin||!!(active&&p&&history.state?.origin)},'',h);
 route(h,!replace)
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(e.defaultPrevented||!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 e.preventDefault();go(a.getAttribute('href'))
});
window.addEventListener('popstate',e=>route(location.hash,false,e.state));
window.addEventListener('scroll',()=>{
 let y=Math.max(0,scrollY);
 if(Math.abs(y-last)<6&&y>15)return;
 bar.classList.toggle('solid',!!active||y>85);bar.classList.toggle('tuck',y>125&&y>last&&y+innerHeight<document.documentElement.scrollHeight-10);last=y
},{passive:true});
route(location.hash||'#home',false,history.state);

