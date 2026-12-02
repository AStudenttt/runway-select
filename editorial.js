/* Editorial layer: keeps the existing data model, import/export and saved records. */
'use strict';
let query='', compact=false;
const searchInput=$('search');
const normalize=v=>String(v??'').normalize('NFKC').toLowerCase().trim();
const countText=(n,unit='套')=>n+' '+unit;
const routeBrand=()=>brands.find(b=>location.hash==='#brand/'+b.id);
const coverLink=r=>images[r.id]?.full||r.url;
function pickButton(r){return button('pick',picked(r)?'已收藏':'收藏',r.id,'class="pick" aria-pressed="'+picked(r)+'" aria-label="收藏或取消 '+esc(r.brand.name)+' Look '+esc(r.number)+'"')}
photo=function(r,large=false){
 const entry=images[r.id],tag=esc(r.brand.name+' Look '+r.number);
 const img=entry?'<img '+(large?'fetchpriority="high" ':'loading="lazy" ')+'decoding="async" src="'+esc(large?entry.full:entry.thumb)+'" data-thumb="'+esc(entry.thumb)+'" alt="'+tag+'">':'';
 if(large)return '<div class="stage '+(!entry?'image-missing':'')+'" aria-label="造型图片">'+(img||'<span>暂无预览 · 请查看原始图册</span>')+'</div>';
 return '<button class="cover '+(!entry?'image-missing':'')+'" data-act="open" data-id="'+esc(r.id)+'" aria-label="预览 '+tag+'">'+(img||'<span>暂无预览 · 查看出处</span>')+'</button>';
};
function brandCard(b,list){
 const rep=list.find(r=>images[r.id])||list[0],id=esc(b.id),entry=images[rep.id];
 const img=entry?'<img loading="lazy" decoding="async" src="'+esc(entry.thumb)+'" alt="'+esc(b.name+' Look '+rep.number)+'">':'<span>暂无预览 · 进入系列</span>';
 return '<article class="brand"><a class="cover '+(!entry?'image-missing':'')+'" href="#brand/'+id+'" aria-label="浏览 '+esc(b.name)+'">'+img+'</a><div class="brand-meta"><small>'+esc(b.city)+' / '+esc(b.year)+' '+esc(b.season)+' · '+countText(list.length)+'</small><h2><a href="#brand/'+id+'">'+esc(b.name)+'</a></h2><p>'+esc(b.styles.join(' / '))+'</p></div></article>';
}
function lookCard(r,mine){return '<article class="look"><div class="image-wrap">'+photo(r)+pickButton(r)+'</div><div class="look-meta"><div><small>'+esc(r.brand.name)+'</small><br>'+button('open','Look '+r.number,r.id,'class="num"')+'</div><a href="'+esc(coverLink(r))+'" target="_blank" rel="noopener noreferrer">原图 ↗</a></div>'+(mine&&note(r)?'<p class="note">'+esc(note(r))+'</p>':'')+'</article>'}
paint=function(){
 const route=location.hash.slice(1),mine=route==='picks',all=route==='looks',b=routeBrand(),directory=!mine&&!all&&!b;
 const pool=rows.filter(r=>(!mine||picked(r))&&(!b||r.brand===b));
 const q=normalize(query).split(/\s+/).filter(Boolean);
 visible=pool.filter(r=>Object.entries(filters).every(([k,v])=>!v||values(r,k).includes(v))&&q.every(t=>normalize([r.brand.name,r.brand.city,r.brand.year,r.brand.season,r.gender,r.caption,r.brand.styles.join(' '),'Look '+r.number,r.number].join(' ')).includes(t)));
 $('count').textContent=rows.filter(picked).length;
 document.querySelectorAll('nav a').forEach(a=>a.toggleAttribute('aria-current',a.hash===(mine?'#picks':all?'#looks':'#archive')));
 const editions=[...new Set(brands.map(x=>x.year+' '+x.season))];
 const heading=mine?'我的选款':b?b.name:all?'All Looks':'Collections';
 const kicker=mine?'PERSONAL SELECTION':b?b.city+' / '+b.year+' '+b.season:editions.join(' / ')+' · PRIVATE ARCHIVE';
 const lead=b?b.description:mine?'比较收藏、整理备注，导出创作参考。':all?'跨品牌连续浏览完整造型。':'时装系列目录 / '+[...new Set(brands.map(x=>x.city))].join(' · ');
 $('intro').innerHTML='<div><div class="label">'+(b?'<a href="#archive">系列目录</a> / ':'')+esc(kicker)+'</div><h1>'+esc(heading)+'</h1></div><p class="intro-note">'+esc(lead)+'</p>';
 $('filters').innerHTML=Object.entries(fieldNames).filter(([k])=>!(b&&k==='name')).map(([k,v])=>{
 const opts=k==='gender'?['男装','女装','无性别','未分类']:[...new Set(pool.flatMap(r=>values(r,k)))];return '<select aria-label="'+v+'" data-filter="'+k+'"><option value="">'+v+' · 全部</option>'+opts.map(x=>'<option '+(filters[k]===x?'selected':'')+' value="'+esc(x)+'">'+esc(x)+'</option>').join('')+'</select>'}).join('')+button('clear','重置筛选');
 $('filtercount').textContent=Object.values(filters).filter(Boolean).length||'';
 const subset=brands.filter(x=>visible.some(r=>r.brand===x));
 const title=directory?'系列目录':mine?'入选造型':'秀场造型';
 const toolbar=mine?'<div class="actions">'+button('json','导出 JSON')+button('md','导出 Markdown')+button('import','导入 JSON')+'<input id="file" hidden type="file" accept=".json,application/json"></div>':b?link(b.gallery,'完整秀场图册 ↗'):'';
 const bar='<div class="bar"><div><h2>'+title+'</h2><small>'+(directory?subset.length+' 个系列 / ':'')+countText(visible.length)+'</small></div>'+toolbar+'</div>';
 let html=bar;
 if(!Object.keys(images).length)html+='<p class="hint">请点击顶部「导入图册」，选择你的个人 JSON 文件。已有收藏与备注将保留。</p>';
 if(directory)html+='<div class="brand-grid">'+subset.map(x=>brandCard(x,visible.filter(r=>r.brand===x))).join('')+'</div>';
 else html+='<div class="grid">'+visible.map(r=>lookCard(r,mine)).join('')+'</div>';
 if(!visible.length)html+='<p class="empty">'+(mine&&!pool.length?'还没有收藏的造型。':'没有符合当前条件的造型。')+'</p>';
 if(b?.videoId)html+='<details><summary>官方秀场影片</summary>'+film(b)+'</details>';
 $('content').innerHTML=html;
};
showLook=function(){
 const r=sequence[position],b=r.brand;scale=1;
 const tools=images[r.id]?'<div class="zoom-controls">'+button('out','−')+button('fit','完整造型')+button('in','＋')+'</div>':'';
 detail.innerHTML='<div class="viewer"><div class="viewer-top"><h2 id="looktitle">'+esc(b.name)+' <i>Look '+esc(r.number)+'</i></h2>'+button('close','关闭 Esc')+'</div>'+photo(r,true)+'<aside class="viewer-side"><small>'+esc(b.city+' / '+b.year+' '+b.season)+'<br>'+countText(position+1,'')+' / '+sequence.length+'</small><div class="controls">'+button('prev','← 上一套','',position===0?'disabled':'')+button('next','下一套 →','',position===sequence.length-1?'disabled':'')+'</div>'+tools+pickButton(r)+'<label>个人备注<textarea id="memo" rows="3" placeholder="记录服装细节或创作想法"></textarea></label><details id="metadata" open><summary>出处与编号</summary><small>'+esc([r.numberSource+(r.officialNumberConfirmed?' · 官方编号':' · 品牌编号未确认'),r.credit].join(' / '))+'</small><p>'+esc(r.caption||'')+'</p><div class="actions">'+link(coverLink(r),'图片来源 ↗')+link(r.url,'原始资料 ↗')+link(r.photoGallery,'摄影图册 ↗')+link(b.gallery,'完整系列 ↗')+'</div></details><small>← → 翻套 · F 收藏 · N 备注 · O 原图</small></aside></div>';
 $('memo').value=note(r);
};
zoom=function(value){
 const stage=detail.querySelector('.stage'),fit=detail.querySelector('[data-act=fit]');if(!stage||!fit)return;
 const x=(stage.scrollLeft+stage.clientWidth/2)/stage.scrollWidth,y=(stage.scrollTop+stage.clientHeight/2)/stage.scrollHeight;
 scale=Math.max(1,Math.min(4,value));stage.style.setProperty('--scale',scale);stage.classList.toggle('zoomed',scale>1);
 stage.scrollLeft=x*stage.scrollWidth-stage.clientWidth/2;stage.scrollTop=y*stage.scrollHeight-stage.clientHeight/2;
 fit.textContent=scale===1?'完整造型':Math.round(scale*100)+'%';
};
searchInput.addEventListener('input',()=>{query=searchInput.value;paint()});
window.addEventListener('hashchange',()=>{if(query){query='';searchInput.value='';paint()}$('filterpanel').open=false});
function setDensity(value){compact=value;document.body.classList.toggle('compact',value);$('largeGrid').setAttribute('aria-pressed',String(!value));$('smallGrid').setAttribute('aria-pressed',String(value));try{localStorage.setItem('runway-select.density',value?'compact':'large')}catch{}}
$('largeGrid').onclick=()=>setDensity(false);$('smallGrid').onclick=()=>setDensity(true);
try{setDensity(localStorage.getItem('runway-select.density')==='compact')}catch{}
document.addEventListener('keydown',e=>{if(!e.defaultPrevented&&!detail.open&&!help.open&&e.key==='/'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.target.closest('input,textarea,select,[contenteditable]')){e.preventDefault();searchInput.focus()}});
document.addEventListener('click',e=>{if(!e.target.closest('#filterpanel'))$('filterpanel').open=false});
document.addEventListener('error',e=>{const img=e.target;if(img.tagName!=='IMG')return;const parent=img.closest('.cover,.stage');if(!parent)return;if(img.dataset.thumb&&!img.dataset.retried&&img.getAttribute('src')!==img.dataset.thumb){img.dataset.retried='1';img.classList.remove('failed');img.src=img.dataset.thumb;return}parent.classList.add('image-error')},true);
let touch=null;
detail.addEventListener('touchstart',e=>{if(e.touches.length===1&&e.target.closest('.stage')&&scale===1)touch={x:e.touches[0].clientX,y:e.touches[0].clientY};else touch=null},{passive:true});
detail.addEventListener('touchend',e=>{if(!touch)return;const p=e.changedTouches[0],dx=p.clientX-touch.x,dy=p.clientY-touch.y;touch=null;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.5&&scale===1)step(dx<0?1:-1)},{passive:true});
detail.addEventListener('touchcancel',()=>touch=null,{passive:true});
detail.addEventListener('dblclick',e=>{if(e.target.closest('.stage'))zoom(scale===1?2:1)});
if(brands.length)paint();
