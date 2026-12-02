'use strict';
const $ = id => document.getElementById(id);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link = (url,label) => '<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(label)+'</a>';
const fieldNames = {name:'品牌',gender:'类别',city:'城市',year:'年份',season:'季度',style:'风格'};
const key='runway-select.v1';
let brands=[], rows=[], saved={}, visible=[], sequence=[], position=0, filters={}, timer;
const detail=$('detail'), help=$('help');
function tell(message){$('status').textContent=message;clearTimeout(timer);timer=setTimeout(()=>$('status').textContent='',4200)}
function persist(next){try{localStorage.setItem(key,JSON.stringify(next));saved=next;return true}catch{alert('浏览器未能保存。请检查存储空间或浏览器权限。');return false}}
const picked=r=>Boolean(saved[r.id]?.picked);
const note=r=>saved[r.id]?.note || '';
function change(r,entry){return persist({...saved,[r.id]:entry})}
function toggle(r){change(r,{picked:!picked(r),note:note(r)})}
function button(action,label,id='',attrs=''){return '<button data-act="'+action+'" data-id="'+esc(id)+'" '+attrs+'>'+esc(label)+'</button>'}
function mark(r){return button('pick',picked(r)?'已收藏':'收藏',r.id,'aria-pressed="'+picked(r)+'"')}
function photo(r){return r.image?'<img loading="lazy" src="'+esc(r.image)+'" alt="'+esc(r.brand.name+' Look '+r.number)+'">':''}
function values(r,k){return k==='style'?r.brand.styles:[String(k==='gender'?r.gender:r.brand[k])]}
function film(b){
 if(!b?.videoId)return '';
 return '<aside class="film"><iframe loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen title="'+esc(b.name+' 本季官方秀场影片')+'" src="https://www.youtube-nocookie.com/embed/'+esc(b.videoId)+'"></iframe><div><small>SHOW FILM</small><h3>'+esc(b.name)+'</h3><p>'+esc(b.year+' '+b.season)+' · 官方秀场影片</p>'+link(b.videoUrl||'https://www.youtube.com/watch?v='+b.videoId,'前往原站观看')+'</div></aside>';
}
function paint(){
 const route=location.hash.slice(1), mine=route==='picks', b=brands.find(x=>route==='brand/'+x.id);
 const directory=!mine&&!b;
 const pool=rows.filter(r=>(!mine||picked(r))&&(!b||r.brand===b));
 visible=pool.filter(r=>Object.entries(filters).every(([k,v])=>!v||values(r,k).includes(v)));
 $('count').textContent=rows.filter(picked).length;
 document.querySelectorAll('nav a').forEach(a=>a.toggleAttribute('aria-current',a.hash===(mine?'#picks':'#archive')));
 const cities=[...new Set(brands.map(x=>x.city))], editions=[...new Set(brands.map(x=>x.year+' '+x.season))];
 const firstEdition=cities.length===1&&cities[0]==='纽约'&&editions.length===1&&editions[0]==='2026 秋冬';
 const lead=b?b.description:mine?'跨品牌对照入选造型，整理创作备注。':cities.join('、')+'时装周 · '+editions.join(' ／ ')+'选款档案';
 $('intro').innerHTML='<div class="label">'+(mine?'PERSONAL SELECTION':b?esc(b.city+' ／ '+b.year+' '+b.season):firstEdition?'RUNWAY ARCHIVE　／　FW 2026':'RUNWAY ARCHIVE')+'</div><h1>'+esc(mine?'我的选款':b?b.name:firstEdition?'New York':'秀场档案')+'</h1><div>'+esc(lead)+'</div>';
 $('filters').innerHTML=Object.entries(fieldNames).filter(([k])=>!(b&&k==='name')).map(([k,v])=>{
 const opts=k==='gender'?['男装','女装','无性别','未分类']:[...new Set(pool.flatMap(r=>values(r,k)))];return '<select aria-label="'+v+'" data-filter="'+k+'"><option value="">'+v+' · 全部</option>'+opts.map(x=>'<option '+(filters[k]===x?'selected':'')+' value="'+esc(x)+'">'+esc(x)+'</option>').join('')+'</select>'}).join('')+button('clear','重置');
 const subset=brands.filter(x=>visible.some(r=>r.brand===x));
 let title=directory?'品牌目录':b?'秀场造型':'入选造型';
 let toolbar=mine?'<div class="actions">'+button('json','导出 JSON')+button('md','导出 Markdown')+button('import','导入 JSON')+'<input id="file" hidden type="file" accept=".json,application/json"></div>':b?link(b.gallery,'完整秀场图册'):'';
 let html='<div class="bar"><h2>'+title+'</h2><small>'+ (directory?subset.length+' 个品牌 · ':'')+visible.length+' 套</small>'+toolbar+'</div>';
 if(!directory && visible.some(r=>!r.image))html+='<p>逐套照片在原始图册中查看。打开详情后按 O 看原图，返回此标签可继续选款。</p>';
 if(directory && subset.some(x=>x.videoId))html=film(subset.find(x=>x.videoId))+html;
 if(b?.videoId)html=film(b)+html;
 if(directory)html+=subset.map(x=>{const rep=visible.find(r=>r.brand===x);return '<article class="brand"><div>'+photo(rep)+'<small>'+esc(x.city)+' ／ '+esc(x.year)+' '+esc(x.season)+'</small><h2><a href="#brand/'+esc(x.id)+'">'+esc(x.name)+'</a></h2></div><div><div class="tags">'+x.styles.map(esc).join('　／　')+'</div><p>'+esc(x.description)+'</p>'+link(rep.url,'查看代表造型 · Look '+rep.number)+'</div><div class="actions"><a class="btn" href="#brand/'+esc(x.id)+'">浏览 '+x.looks.length+' 套</a>'+link(x.gallery,'完整图册')+'</div></article>'}).join('');
 else html+='<div class="grid">'+visible.map(r=>'<article class="look">'+photo(r)+'<small>'+esc(r.brand.name)+' ／ '+esc(r.brand.year)+' '+esc(r.brand.season)+'</small><div class="num">Look '+esc(r.number)+'</div><p>'+esc(r.caption||r.gender)+'</p>'+(mine&&note(r)?'<p class="note">'+esc(note(r))+'</p>':'')+'<div class="actions">'+button('open','查看详情',r.id)+mark(r)+link(r.url,'看原图')+'</div></article>').join('')+'</div>';
 if(!visible.length)html+='<p class="empty">'+(mine&&!pool.length?'还没有入选造型。在品牌档案中点击「收藏」即可加入。':'没有符合筛选条件的造型。')+'</p>';
 $('content').innerHTML=html;
}
function showLook(){
 const r=sequence[position],b=r.brand;
 detail.innerHTML='<div class="bar"><small>'+esc(b.city+' ／ '+b.year+' '+b.season)+'</small>'+button('close','关闭')+'</div><h2 id="looktitle">'+esc(b.name)+' <i>Look '+esc(r.number)+'</i></h2>'+photo(r)+'<p>'+esc(r.caption||'')+'</p><div class="actions">'+link(r.url,'打开此套原图')+link(b.gallery,'完整图册')+link(b.source,'系列资料')+'</div><p><small>'+esc((r.numberSource||b.numberSource||'原始图册')+(b.officialNumberConfirmed===false?'编号，品牌官方编号未确认':''))+' · '+esc(r.gender)+'</small></p><label>个人备注<textarea id="memo" rows="3"></textarea></label><div class="actions">'+button('prev','上一套','',position===0?'disabled':'')+button('next','下一套','',position===sequence.length-1?'disabled':'')+mark(r)+'</div>';
 $('memo').value=note(r);
}
function step(delta){const n=position+delta;if(n<0||n>=sequence.length)return;position=n;showLook();detail.querySelector('[data-act=close]').focus()}
function exportData(format){
 const items=rows.filter(r=>picked(r)||(format==='json'&&note(r))).map(r=>({id:r.id,brand:r.brand.name,city:r.brand.city,year:r.brand.year,season:r.brand.season,look:r.number,image:r.image,original:r.url,source:r.brand.source,gallery:r.brand.gallery,numberSource:r.brand.numberSource,officialNumberConfirmed:r.brand.officialNumberConfirmed,picked:picked(r),note:note(r)}));
 const content=format==='json'?JSON.stringify({version:1,items},null,2):'# 绒鸭 · 我的选款\n\n'+items.map(x=>'## '+x.brand+' · Look '+x.look+'\n\n'+x.numberSource+'编号'+(x.officialNumberConfirmed?'（品牌已确认）':'（品牌官方编号未确认）')+'\n\n'+[x.city,x.year,x.season].join(' ')+'\n\n[造型原图]('+ (x.image||x.original)+') · [资料来源]('+x.source+')\n\n'+x.note).join('\n\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:format==='json'?'application/json':'text/markdown;charset=utf-8'}));a.download='runway-select.'+format;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
async function restore(file){try{
 const data=JSON.parse(await file.text()), next={...saved};if(data.version!==1||!Array.isArray(data.items))throw Error();
 for(const x of data.items){if(!rows.some(r=>r.id===x.id)||typeof x.note!=='string'||typeof x.picked!=='boolean')throw Error();next[x.id]={picked:x.picked,note:x.note}}
 if(persist(next)){paint();tell('已合并 '+data.items.length+' 条记录')}
 }catch{tell('导入失败：文件格式或造型编号与档案不匹配。')}}
document.addEventListener('change',e=>{if(e.target.dataset.filter){filters[e.target.dataset.filter]=e.target.value;paint();document.querySelector('[data-filter="'+e.target.dataset.filter+'"]').focus()}if(e.target.id==='file'&&e.target.files[0])restore(e.target.files[0])});
document.addEventListener('input',e=>{if(e.target.id==='memo'){const r=sequence[position];change(r,{picked:picked(r),note:e.target.value})}});
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el)return;const a=el.dataset.act,r=rows.find(x=>x.id===el.dataset.id);
 if(a==='open'){sequence=[...visible];position=sequence.indexOf(r);showLook();detail.showModal()}
 if(a==='pick'){toggle(r);if(detail.open){el.textContent=picked(r)?'已收藏':'收藏';el.setAttribute('aria-pressed',picked(r))}else{paint();document.querySelector('[data-act=pick][data-id="'+CSS.escape(r.id)+'"]')?.focus()}}
 if(a==='close')detail.close();if(a==='prev')step(-1);if(a==='next')step(1);
 if(a==='clear'){filters={};paint()}if(a==='json'||a==='md')exportData(a);if(a==='import')$('file').click();
});
detail.addEventListener('close',()=>{const id=sequence[position]?.id;paint();(document.querySelector('[data-act=open][data-id="'+CSS.escape(id||'')+'"]')||$('keys')).focus()});
$('keys').onclick=()=>help.showModal();
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.isComposing||e.keyCode===229||e.altKey||e.metaKey||e.ctrlKey||e.repeat||e.target.closest('textarea,input,select,[contenteditable=true]'))return;
 if(help.open)return;
 if(e.key==='?'){e.preventDefault();help.showModal();return}if(!detail.open)return;
 const k=e.key.toLowerCase();if(!['arrowleft','arrowright','f','n','o'].includes(k))return;e.preventDefault();
 if(k==='o')detail.querySelector('a[target=_blank]').click();if(k==='n')$('memo').focus();if(k==='f')detail.querySelector('[data-act=pick]').click();if(k==='arrowleft')step(-1);if(k==='arrowright')step(1);
});
window.addEventListener('hashchange',()=>{if(detail.open)detail.close();filters={};paint();scrollTo(0,0)});
async function start(){try{const response=await fetch('./data.json');if(!response.ok)throw Error();brands=await response.json();rows=brands.flatMap(b=>b.looks.map(r=>({...r,id:b.id+'/'+r.number,brand:b})));
 try{const stored=JSON.parse(localStorage.getItem(key)||'{}');if(!stored||typeof stored!=='object'||Array.isArray(stored))throw Error();saved=stored}catch{tell('本地收藏读取失败，请检查浏览器存储或恢复备份。')}paint()}catch{$('content').textContent='秀场数据读取失败，请刷新页面重试。'}}
start();
