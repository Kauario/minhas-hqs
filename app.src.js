
(function(){
var $=function(i){return document.getElementById(i)};
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
var TABS=[['home','⌂','Início'],['lib','▤','Biblioteca'],['add','+','Adicionar']];
var curTab='home';var nav=$('tabs');
TABS.forEach(function(t){var b=el('button');b.setAttribute('role','tab');b.id='t-'+t[0];var i=el('i',null,t[1]);b.appendChild(i);b.appendChild(el('span',null,t[2]));b.onclick=function(){show(t[0])};nav.appendChild(b)});
function show(id,keep){if(id==='cad'||id==='drv')id='add';if(id==='sea')id='lib';curTab=id;libGen++;homeGen++;tgGen++;
TABS.forEach(function(t){$('p-'+t[0]).classList.toggle('on',t[0]===id);$('t-'+t[0]).setAttribute('aria-selected',t[0]===id)});
$('p-set').classList.toggle('on',id==='set');window.scrollTo(0,0);
if(id==='home'){homeView=null;renderHome()}if(id==='lib'){if(!keep)folder=null;renderLib()}
if(id==='set')storInfo();if(id==='add')tgRender()}
function openMenu(title,items){$('menuT').textContent=title;var b=$('menuB');b.textContent='';
items.forEach(function(it){var x=el('button','mi'+(it.danger?' danger':''));x.appendChild(el('span',null,it.label));
if(it.sub)x.appendChild(el('small',null,it.sub));
x.onclick=function(){if(x.disabled)return;x.disabled=true;closeMenu();if(it.fn)it.fn()};b.appendChild(x)});
$('menu').classList.add('on')}
function closeMenu(){$('menu').classList.remove('on')}
$('menuX').onclick=closeMenu;
$('menu').addEventListener('click',function(e){if(e.target===$('menu'))closeMenu()});
$('setBtn').onclick=function(){show('set')};
var APPV='__VERSAO__';
function verCmp(a,b){var x=a.split('.').map(Number),y=b.split('.').map(Number);for(var i=0;i<Math.max(x.length,y.length);i++){if((x[i]||0)!==(y[i]||0))return (x[i]||0)-(y[i]||0)}return 0}
$('updBtn').onclick=async function(){var st=$('updSt');st.textContent='Buscando…';try{
var r=await fetch('https://api.github.com/repos/Kauario/minhas-hqs/releases/latest');
if(!r.ok)throw 0;var d=await r.json();var v=(d.tag_name||'').replace(/^v/,'');
var asset=(d.assets||[]).filter(function(a){return /\.apk$/i.test(a.name)})[0];
if(APPV.indexOf('__')===0||APPV==='teste'){st.textContent='Versão de teste. Última oficial: '+v+'.';return}
if(verCmp(v,APPV)>0){st.textContent='Nova versão: '+v+' (você está na '+APPV+'). Toque para baixar.';
st.style.textDecoration='underline';st.onclick=function(){if(asset)window.open(asset.browser_download_url,'_blank')}}
else st.textContent='Você já está na mais recente ('+APPV+').';
}catch(e){st.textContent='Não consegui verificar. Tente de novo.'}};
var _cv=$('cvKey');if(_cv){_cv.value=cvKey();
_cv.onchange=function(){try{localStorage.setItem('hq:cvkey',_cv.value.trim())}catch(e){}
toast(_cv.value.trim()?'Chave do Comic Vine salva neste aparelho':'Chave removida')}}
var _cm=$('metaAll');if(_cm)_cm.onclick=function(){completarMeta($('metaSt'))};
var _ra=$('arcRe');if(_ra)_ra.onclick=async function(){_ra.disabled=true;
var st=$('metaSt');st.textContent='Reanalisando nomes de arquivo…';
var recs=await all(),n=0;
for(var i=0;i<recs.length;i++){var r=recs[i];if(r.arc)continue;
var ag=arcGuess(r.fname||'');
if(ag.arc){r.arc=ag.arc;r.arcNum=r.arcNum||ag.arcNum;r.arcTotal=ag.arcTotal;
r.arcSrc='file';r.arcConf=ag.arcConf;await put(r);n++}}
st.textContent=n?n+' edição(ões) ganharam arco pelo nome do arquivo.':'Nenhum arco novo encontrado pelos nomes.';
_ra.disabled=false;autoBk()};
$('helpBtn').onclick=function(){$('help').classList.add('on')};
$('helpX').onclick=function(){$('help').classList.remove('on')};
$('help').addEventListener('click',function(e){if(e.target===$('help'))$('help').classList.remove('on')});
function toast(m){var t=$('toast');t.textContent=m;t.style.display='block';clearTimeout(toast.k);toast.k=setTimeout(function(){t.style.display='none'},2600)}
var S={theme:'',acc:'#d62828',fitH:false,rtl:false,gb:true,sw:'',curl:false,br:100,gs:'n',bl:true,abk:false,bgdl:true,nav:window.Capacitor?'t':'b'};
try{Object.assign(S,JSON.parse(localStorage.getItem('hq:set')||'{}'))}catch(e){}
function placeNav(){var n=$('tabs'),a=$('awn');if(!n||!a)return;if(S.nav==='t'){if(n.previousElementSibling!==a)a.after(n);document.body.classList.add('navtop')}else{if(n.nextElementSibling)document.body.appendChild(n);document.body.classList.remove('navtop')}}
function apply(){placeNav();var r=document.documentElement;r.style.setProperty('--acc',S.acc);if(S.theme)r.setAttribute('data-theme',S.theme);else r.removeAttribute('data-theme');$('stage').classList.toggle('h',S.fitH);r.style.setProperty('--br',(S.br||100)/100);try{localStorage.setItem('hq:set',JSON.stringify(S))}catch(e){}}
function seg(id,opts,key){var b=$(id);b.textContent='';opts.forEach(function(o){var x=el('button',null,o[1]);x.setAttribute('aria-pressed',S[key]===o[0]);x.onclick=function(){S[key]=o[0];apply();seg(id,opts,key)};b.appendChild(x)})}
function swatches(){var b=$('sAcc');b.textContent='';['#d62828','#1d4ed8','#f4a300','#0f766e','#7c3aed'].forEach(function(c){var x=el('button','sw');x.style.background=c;x.setAttribute('aria-label','Cor '+c);x.setAttribute('aria-pressed',S.acc===c);x.onclick=function(){S.acc=c;apply();swatches()};b.appendChild(x)})}
seg('sTheme',[['','Automático'],['light','Claro'],['dark','Escuro']],'theme');
seg('sFit',[[false,'Largura'],[true,'Página inteira']],'fitH');
seg('sRtl',[[false,'Ocidental →'],[true,'Mangá ←']],'rtl');
seg('sBl',[[true,'Ligado'],[false,'Desligado']],'bl');
seg('sSw',[['','Desligado'],['h','Horizontal'],['v','Vertical']],'sw');
seg('sCurl',[[false,'Desligado'],[true,'Ligado']],'curl');
seg('sGs',[['c','Conservadora'],['n','Normal'],['d','Detalhada']],'gs');
seg('sBr',[[100,'100%'],[80,'80%'],[60,'60%']],'br');
seg('sNav',[['b','Embaixo'],['t','Em cima']],'nav');
seg('sAbk',[[false,'Desligado'],[true,'Ligado']],'abk');
swatches();apply();
var _bg=$('bgDlT');if(_bg){_bg.checked=S.bgdl!==false;
_bg.onchange=function(){S.bgdl=_bg.checked;apply();
toast(S.bgdl?'Downloads em segundo plano ativados':'Downloads só com o app aberto')}}
var _dbP=null;
function db(){if(_dbP)return _dbP;return _dbP=new Promise(function(res,rej){var r=indexedDB.open('hq',1);r.onupgradeneeded=function(){r.result.createObjectStore('c',{keyPath:'id'})};r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}})}
function tx(mode,fn){return db().then(function(d){return new Promise(function(res,rej){var t=d.transaction('c',mode),q=fn(t.objectStore('c'));t.oncomplete=function(){res(q&&q.result)};t.onerror=function(){rej(t.error)}})})}
var _allC=null;
var all=function(){if(_allC)return Promise.resolve(_allC);
return tx('readonly',function(s){return s.getAll()}).then(function(r){_allC=r||[];return _allC})};
var put=function(r){_allC=null;return tx('readwrite',function(s){return s.put(r)})};
var del=function(id){_allC=null;return tx('readwrite',function(s){return s.delete(id)})};
var clr=function(){_allC=null;return tx('readwrite',function(s){return s.clear()})};
var MIME={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',bmp:'image/bmp'};
function ext(n){return n.split('.').pop().toLowerCase()}
function isImg(n){return !!MIME[ext(n)]&&n.indexOf('__MACOSX')<0&&n.split('/').pop()[0]!=='.'}
function toData(b,n){return Promise.resolve(URL.createObjectURL(new Blob([b],{type:MIME[ext(n)]||'image/jpeg'})))}
function parseRar(buf){
var u8=new Uint8Array(buf),dv=new DataView(buf),out=[],td=new TextDecoder('utf-8'),pos,uns=false;
if(!(u8[6]===1&&u8[7]===0)){pos=7;
while(pos+7<=u8.length){var type=u8[pos+2],fl=dv.getUint16(pos+3,true),hs=dv.getUint16(pos+5,true),add=0;if(hs<7)break;if(fl&0x8000)add=dv.getUint32(pos+7,true);
if(type===0x74){var m=u8[pos+25],nl=dv.getUint16(pos+26,true),no=pos+32+((fl&0x100)?8:0),nb=u8.subarray(no,no+nl),z=nb.indexOf(0);if(z>-1)nb=nb.subarray(0,z);
if((fl&0xE0)!==0xE0){if((fl&4)||m!==0x30)uns=true;else out.push({name:td.decode(nb).replace(/\\/g,'/'),start:pos+hs,len:add})}}
else if(type===0x7B)break;pos+=hs+add}
}else{pos=8;
while(pos+8<=u8.length){var p=pos+4;var vint=function(){var r=0,s=0,b;do{b=u8[p++];r+=(b&127)*Math.pow(2,s);s+=7}while(b&128);return r};
var hsz=vint(),h0=p,bt=vint(),bf=vint();if(bf&1)vint();var ds=(bf&2)?vint():0,he=h0+hsz;
if(bt===2){var ff=vint();vint();vint();if(ff&2)p+=4;if(ff&4)p+=4;var ci=vint();vint();var nl2=vint(),nm=td.decode(u8.subarray(p,p+nl2));
if(!(ff&1)){if(((ci>>7)&7)!==0)uns=true;else out.push({name:nm,start:he,len:ds})}}
else if(bt===4)uns=true;else if(bt===5)break;pos=he+ds}
}
return{uns:uns,all:out,imgs:out.filter(function(e){return isImg(e.name)&&e.len<=157286400}).map(function(e){return{name:e.name,get:function(){return Promise.resolve(u8.subarray(e.start,e.start+e.len))}}})};
}
function loadLib(){return new Promise(function(res,rej){if(window.unrarit)return res();var s=document.createElement('script');s.src='unrarit.umd.js';s.onload=function(){window.unrarit?res():rej(new Error('biblioteca RAR indisponível'))};s.onerror=function(){rej(new Error('biblioteca RAR bloqueada'))};document.head.appendChild(s)})}
function parseComicInfo(b){try{var x=new DOMParser().parseFromString(new TextDecoder('utf-8').decode(b),'text/xml');if(x.querySelector('parsererror'))return null;
var g=function(t){var e=x.getElementsByTagName(t)[0];return e?e.textContent.trim().slice(0,200):''};
var m={title:g('Series')||g('Title'),volume:g('Volume'),chapter:g('Number'),author:g('Writer')||g('Publisher'),year:g('Year'),chars:g('Characters'),
arc:g('StoryArc'),arcNum:g('StoryArcNumber'),altSeries:g('AlternateSeries'),altNum:g('AlternateNumber'),
seriesGroup:g('SeriesGroup'),genre:g('Genre'),tags:g('Tags'),desc:g('Summary').slice(0,600),arcSrc:'ci'};
return (m.title||m.author||m.volume||m.chapter||m.arc)?m:null}catch(e){return null}}
function mergeMeta(g,m){if(!m)return g;
['title','volume','chapter','author','year','chars','arc','arcNum','altSeries','altNum','seriesGroup','genre','tags','desc'].forEach(function(k){if(m[k])g[k]=m[k]});
if(m.arc)g.arcSrc='ci';return g}
function arcGuess(n){
var part=n.match(/\b(?:parte|part)\s*0*(\d+)\s*(?:de|of|\/)\s*0*(\d+)/i);
var arc='',conf=0;
var m=n.match(/\b(?:saga|arco|story\s*arc)\s*[:\-–—]?\s*([^\[\]()\-–—|]+)/i);
if(m){arc=m[1].trim();conf=.85}
if(!arc){var ps=n.split(/\s[-–—|]\s/);
if(ps.length>=3){arc=ps[1].replace(/\b(?:vol|cap|parte|part)\b.*$/i,'').trim();if(arc.length>2)conf=.7}}
arc=arc.replace(/\.(cbr|cbz|rar|zip)$/i,'').replace(/\b(?:cap|vol|parte|part|#)\.?\s*\d+.*$/i,'').replace(/\s+/g,' ').replace(/^[\s\-–—:]+|[\s\-–—:]+$/g,'');
if(arc.length<3||/^\d+$/.test(arc))arc='';
return{arc:arc,arcNum:part?part[1]:'',arcTotal:part?part[2]:'',arcSrc:arc?'file':'',arcConf:arc?conf:0}}
async function pagesOf(buf){
var u8=new Uint8Array(buf.slice(0,8)),list=[],ci=null;
function isCI(p){var n=p.split('/').pop().toLowerCase();return n==='comicinfo.xml'||n==='metroninfo.xml'}
function zipList(z){z.forEach(function(p,f){if(f.dir)return;if(isCI(p)){ci=function(){return f.async('uint8array')};return}if(!isImg(p)||list.length>=5000)return;var us=f._data&&f._data.uncompressedSize;if(us&&us>157286400)return;list.push({name:p,get:function(){return f.async('uint8array')}})})}
if(u8[0]===0x50&&u8[1]===0x4B)zipList(await JSZip.loadAsync(buf));
else if(u8[0]===0x52&&u8[1]===0x61&&u8[2]===0x72){
var r=parseRar(buf);list=r.imgs;
var ce=(r.all||[]).filter(function(e){return isCI(e.name)})[0];
if(ce){var U=new Uint8Array(buf);ci=function(){return Promise.resolve(U.subarray(ce.start,ce.start+ce.len))}}
if(r.uns||!list.length){try{await loadLib();var info=await window.unrarit.unrar(new Uint8Array(buf));list=[];
Object.keys(info.entries).forEach(function(n){var e=info.entries[n];if(e.isDirectory)return;if(isCI(n)){ci=function(){return e.arrayBuffer().then(function(a){return new Uint8Array(a)})};return}if(isImg(n)&&list.length<5000&&(!e.size||e.size<=157286400))list.push({name:n,get:function(){return e.arrayBuffer().then(function(a){return new Uint8Array(a)})}})})}
catch(err){throw new Error('CBR comprimido não aberto ('+((err&&err.message)||err)+'). Converta para CBZ.')}}
}else{try{zipList(await JSZip.loadAsync(buf))}catch(x){throw new Error('Formato não reconhecido. Use CBR ou CBZ.')}}
if(!list.length)throw new Error('Não encontrei imagens neste arquivo.');
list.sort(function(a,b){return a.name.localeCompare(b.name,undefined,{numeric:true,sensitivity:'base'})});
if(list.length>5000)list.length=5000;
if(ci){try{list.meta=parseComicInfo(await ci())}catch(e){}}
return list;
}
async function coverOf(list){try{var b=await list[0].get(),bm=await createImageBitmap(new Blob([b])),w=160,h=Math.round(bm.height*w/bm.width),c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(bm,0,0,w,h);return c.toDataURL('image/jpeg',.65)}catch(e){return ''}}
async function analyze(file){var buf=await file.arrayBuffer(),list=await pagesOf(buf),hash='';
try{var h=await crypto.subtle.digest('SHA-256',buf);hash=Array.prototype.map.call(new Uint8Array(h),function(x){return x.toString(16).padStart(2,'0')}).join('')}catch(e){}
return{pages:list.length,cover:await coverOf(list),meta:list.meta||null,hash:hash}}
async function isDup(hash){if(!hash)return false;var recs=await all();return recs.some(function(r){return r.hash&&r.hash===hash})}
function guess(n){n=n.replace(/\.(cbr|cbz|rar|zip)$/i,'').replace(/_+/g,' ');
var v=n.match(/\b(?:vol(?:ume)?|v|tomo)\.?\s*0*(\d+)/i),c=n.match(/\b(?:cap(?:[ií]tulo)?|ch(?:apter)?|c|#)\.?\s*0*(\d+(?:\.\d+)?)/i),a=n.match(/\[([^\]]+)\]|\(([^)]+)\)/);
var t=n.replace(/\[[^\]]*\]|\([^)]*\)/g,'').replace(/\b(?:vol(?:ume)?|v|tomo)\.?\s*\d+/ig,'').replace(/\b(?:cap(?:[ií]tulo)?|ch(?:apter)?|c|#)\.?\s*\d+(?:\.\d+)?/ig,'').replace(/\s+/g,' ').replace(/^[\s\-–—]+|[\s\-–—]+$/g,'');
var ag=arcGuess(n);return{title:t,volume:v?v[1]:'',chapter:c?c[1]:'',author:a?(a[1]||a[2]):'',arc:ag.arc,arcNum:ag.arcNum,arcTotal:ag.arcTotal,arcSrc:ag.arcSrc,arcConf:ag.arcConf}}
async function saveRec(file,m,info){var r={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),title:m.title||'Sem título',volume:m.volume,chapter:m.chapter,author:m.author,year:m.year||'',chars:m.chars||'',desc:m.desc||'',arc:m.arc||'',arcNum:m.arcNum||'',arcTotal:m.arcTotal||'',altSeries:m.altSeries||'',altNum:m.altNum||'',seriesGroup:m.seriesGroup||'',genre:m.genre||'',tags:m.tags||'',arcSrc:m.arcSrc||'',arcConf:m.arcConf||(m.arc?1:0),fname:file.name,size:file.size,pages:info.pages,cover:info.cover,added:Date.now(),hash:info.hash||'',blob:file};await put(r);autoBk();return r}
var pend=null;
$('fileCad').onchange=function(e){var f=e.target.files[0];e.target.value='';if(f)cadAdd(f)};
var cadQ=[],cadBusy=false;
function cadAdd(f){if(pend||cadBusy){cadQ.push(f);toast('Na fila do Adicionar: '+cadQ.length)}else cadLoad(f)}
function cadNext(){var f=cadQ.shift();if(f)cadLoad(f)}
async function cadLoad(f){cadBusy=true;
$('cadSt').textContent='Analisando o arquivo…';$('cadForm').style.display='none';
try{var info=await analyze(f);
if(await isDup(info.hash)){pend=null;$('cadSt').textContent='Este arquivo já está na biblioteca.';toast('Já está na biblioteca');return}
var g=mergeMeta(guess(f.name),info.meta);pend={f:f,info:info};
$('fT').value=g.title;$('fV').value=g.volume;$('fC').value=g.chapter;$('fA').value=g.author;
$('cadCover').src=info.cover;$('cadInfo').textContent=f.name+' · '+info.pages+' páginas'+(info.meta?' · dados preenchidos pelo ComicInfo.xml':'');
$('cadForm').style.display='block';$('cadSt').textContent='Arquivo compatível.'}
catch(err){var inner=null;if(window.HQZip){try{inner=await window.HQZip.extractComicsFromZip(f)}catch(e2){}}
if(inner&&inner.length){toast(inner.length+(inner.length>1?' quadrinhos dentro do ZIP':' quadrinho dentro do ZIP'));inner.slice(1).forEach(cadAdd);cadBusy=false;return cadLoad(inner[0])}
pend=null;$('cadSt').textContent=err.message;toast('Não compatível: '+f.name)}
finally{cadBusy=false}
if(!pend)cadNext()}
$('cadCancel').onclick=function(){pend=null;$('cadForm').style.display='none';$('cadSt').textContent='Nenhum arquivo escolhido.';cadNext()};
$('cadSave').onclick=async function(){if(!pend||this.disabled)return;this.disabled=true;
try{await saveRec(pend.f,{title:$('fT').value.trim(),volume:$('fV').value.trim(),chapter:$('fC').value.trim(),author:$('fA').value.trim()},pend.info);
pend=null;$('cadForm').style.display='none';$('cadSt').textContent='Salvo. Escolha outro arquivo para continuar.';toast('Salvo na biblioteca');cadNext()}
catch(err){$('cadSt').textContent='Não foi possível salvar neste navegador.'}
finally{this.disabled=false}};
var edCb=null;
function openEd(o){$('edH').textContent=o.head;var _aw=$('eArcW');if(_aw){_aw.style.display=o.vc?'block':'none';$('eArc').value=o.arc||'';$('eArcNum').value=o.arcNum||''}$('eTW').style.display=o.tf!==false?'block':'none';$('eT').value=o.title||'';$('eA').value=o.author||'';
$('eVC').style.display=o.vc?'grid':'none';if(o.vc){$('eV').value=o.volume;$('eC').value=o.chapter}
edCb=o.save;$('ed').hidden=false;setTimeout(function(){$(o.tf!==false?'eT':'eA').focus()},50)}
function closeEd(){$('ed').hidden=true;edCb=null}
$('eCancel').onclick=closeEd;
$('eSave').onclick=async function(){var cb=edCb;if(!cb||this.disabled)return;this.disabled=true;
try{await cb({title:$('eT').value.trim(),author:$('eA').value.trim(),volume:$('eV').value.trim(),chapter:$('eC').value.trim(),arc:$('eArc')?$('eArc').value.trim():'',arcNum:$('eArcNum')?$('eArcNum').value.trim():''});closeEd();toast('Alterações salvas')}
catch(err){toast('Não foi possível salvar')}finally{this.disabled=false}};
var folder=null,by='t',flt='todos',sortBy='titulo';try{var _lp=JSON.parse(localStorage.getItem('hq:lib')||'{}');if(_lp.by==='a'||_lp.by==='t'||_lp.by==='arc')by=_lp.by;if(_lp.flt)flt=_lp.flt;if(_lp.sort)sortBy=_lp.sort}catch(e){}
function norm(s){return (s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,'').replace(/\s+/g,' ').trim()}
function num(x){return parseFloat(x)||0}
function ord(a,b){return num(a.volume)-num(b.volume)||num(a.chapter)-num(b.chapter)||a.fname.localeCompare(b.fname,undefined,{numeric:true})}
function label(r,withTitle){var p=[];if(withTitle)p.push(r.title);if(r.volume!=='')p.push('Vol. '+r.volume);if(r.chapter!=='')p.push('Cap. '+r.chapter);return p.join(' · ')||r.fname}
function prog(r){var q=NaN;try{q=parseInt(localStorage.getItem('hq:pos:'+r.id),10)}catch(e){}return isNaN(q)?r.pages+' pág.':'pág. '+(q+1)+' de '+r.pages}
var STKEY='hq_reader_status_map_v1',STLIST=['nenhum','lendo','lido','pausado','desistido'];
function stMap(){if(window.HQStatus)return window.HQStatus.loadStatusMap();try{var m=JSON.parse(localStorage.getItem(STKEY)||'{}');return m&&typeof m==='object'&&!Array.isArray(m)?m:{}}catch(e){return{}}}
function stOf(id){return stMap()[id]||'nenhum'}
function stSet(id,s){if(window.HQStatus){window.HQStatus.setItemStatus(id,s);return}var m=stMap();if(!s||s==='nenhum')delete m[id];else m[id]=s;try{localStorage.setItem(STKEY,JSON.stringify(m))}catch(e){}var esc=(window.CSS&&CSS.escape)?CSS.escape(id):id;document.querySelectorAll('[data-item-id="'+esc+'"]').forEach(function(e){e.dataset.status=s||'nenhum'})}
function stLabel(s){return{nenhum:'Sem status',lendo:'Lendo',lido:'Lido',pausado:'Pausado',desistido:'Desistido'}[s]||'Sem status'}
function stNext(s){return STLIST[(STLIST.indexOf(s)+1)%STLIST.length]}
function stAgg(list){var m=stMap(),ss=list.map(function(r){return m[r.id]||'nenhum'});if(ss.every(function(s){return s==='lido'}))return'lido';if(ss.every(function(s){return s==='desistido'}))return'desistido';if(ss.some(function(s){return s==='lendo'})||(ss.some(function(s){return s==='lido'})&&ss.some(function(s){return s==='nenhum'})))return'lendo';if(ss.some(function(s){return s==='pausado'}))return'pausado';return'nenhum'}
function rows(box,list,withTitle,after){list.forEach(function(r){var it=el('div','item');it.dataset.itemId=r.id;it.dataset.status=stOf(r.id);
var im=r.cover?el('img'):el('div','ph');if(r.cover){im.src=r.cover;im.alt='Capa de '+(r.title||'HQ')}it.appendChild(im);
var m=el('div','m');m.appendChild(el('b',null,label(r,withTitle)));
var st=stOf(r.id);
m.appendChild(el('span',null,(r.author||'Autor não informado')+' · '+prog(r)+(st!=='nenhum'?' · '+stLabel(st):'')));
it.appendChild(m);
it.title='Toque para ler';
it.onclick=function(){openReader(r)};
var dots=el('button','dots','⋯');dots.setAttribute('aria-label','Opções de '+label(r,true));
dots.onclick=function(e){e.stopPropagation();openMenu(label(r,true),[
{label:'▶ Ler',sub:prog(r),fn:function(){openReader(r)}},
{label:'Status: '+stLabel(stOf(r.id)),sub:'Mudar status',fn:function(){
openMenu('Status de leitura',STLIST.map(function(x){return{label:(stOf(r.id)===x?'✓ ':'')+stLabel(x),fn:function(){
stSet(r.id,x);try{navigator.vibrate&&navigator.vibrate(8)}catch(e2){}
toast(x==='nenhum'?'Status removido':'Status: '+stLabel(x));after()}}}))}},
{label:isFav(r.id)?'★ Na minha lista':'☆ Adicionar à minha lista',sub:'Fileira Minha lista',fn:function(){toast(toggleFav(r.id)?'Adicionado à minha lista':'Tirado da minha lista');after()}},
{label:'Editar dados',sub:'Título, volume, capítulo e autor',fn:function(){
openEd({head:'Editar HQ',tf:true,title:r.title,author:r.author||'',volume:r.volume,chapter:r.chapter,vc:true,arc:r.arc||'',arcNum:r.arcNum||'',
save:async function(v){var _oldT=r.title;r.title=v.title||'Sem título';r.author=v.author;r.volume=v.volume;r.chapter=v.chapter;
var arcChanged=v.arc!==(r.arc||'');r.arc=v.arc;r.arcNum=v.arcNum;
if(arcChanged){r.arcSrc=v.arc?'manual':'';r.arcConf=v.arc?1:0}
await put(r);autoBk();after();offerTitleRule(_oldT,r.title,r.id,after);
if(arcChanged&&v.arc){var recs2=await all();
var viz=recs2.filter(function(x){return x.id!==r.id&&norm(x.title)===norm(r.title)&&!x.arc});
if(viz.length)openMenu('Aplicar o arco "'+v.arc+'" também às '+viz.length+' edição(ões) da série sem arco?',[
{label:'Aplicar a todas',fn:async function(){for(var k=0;k<viz.length;k++){viz[k].arc=v.arc;viz[k].arcSrc='manual';viz[k].arcConf=1;await put(viz[k])}autoBk();toast('Arco aplicado');after()}},
{label:'Só nesta edição'}])}}})}},
{label:'Excluir HQ',sub:'Apaga arquivo e progresso',danger:true,fn:function(){
openMenu('Excluir '+label(r,true)+'?',[
{label:'Sim, excluir',danger:true,fn:function(){stSet(r.id,'nenhum');
try{localStorage.removeItem('hq:pos:'+r.id);localStorage.removeItem('hq:fi:'+r.id);localStorage.removeItem('hq:at:'+r.id)}catch(e2){}
del(r.id).then(function(){toast('HQ excluída');after()})}},
{label:'Cancelar'}])}}
])};it.appendChild(dots);box.appendChild(it)})}
function cvKey(){try{return localStorage.getItem('hq:cvkey')||''}catch(e){return''}}
async function metaMangaDex(title){
var u='https://api.mangadex.org/manga?limit=8&includes[]=author&includes[]=cover_art&title='+encodeURIComponent(title);
var r=await fetch(u);if(!r.ok)throw new Error('MangaDex respondeu '+r.status);
var d=await r.json();
return (d.data||[]).map(function(m){var a=m.attributes||{};
var author=(m.relationships||[]).filter(function(x){return x.type==='author'})[0];
var cover=(m.relationships||[]).filter(function(x){return x.type==='cover_art'})[0];
var desc=(a.description&&(a.description['pt-br']||a.description.en))||'';
return{src:'MangaDex',title:(a.title&&(a.title.en||a.title['ja-ro']||Object.values(a.title)[0]))||title,
author:author&&author.attributes?author.attributes.name||'':'',year:a.year?String(a.year):'',
chars:(a.tags||[]).map(function(t){return t.attributes&&t.attributes.name?t.attributes.name.en:''}).filter(Boolean).slice(0,8).join(', '),
desc:desc.replace(/\[Written by[^\]]*\]/g,'').trim().slice(0,600),
cover:cover&&cover.attributes?'https://uploads.mangadex.org/covers/'+m.id+'/'+cover.attributes.fileName+'.256.jpg':''}})}
async function metaComicVine(title){
var k=cvKey();if(!k)return[];
var u='https://comicvine.gamespot.com/api/search/?api_key='+encodeURIComponent(k)+
'&format=json&resources=volume&limit=8&field_list=name,start_year,publisher,deck,description,image,count_of_issues&query='+encodeURIComponent(title);
var r=await fetch(u);if(!r.ok)throw new Error('Comic Vine respondeu '+r.status);
var d=await r.json();if(d.error&&d.error!=='OK')throw new Error('Comic Vine: '+d.error);
return (d.results||[]).map(function(v){return{src:'Comic Vine',title:v.name||title,
author:v.publisher?v.publisher.name||'':'',year:v.start_year?String(v.start_year):'',
chars:'',desc:String(v.deck||v.description||'').replace(/<[^>]+>/g,'').trim().slice(0,600),
cover:v.image?v.image.thumb_url||'':''}})}
async function applyMeta(items,cand){
var n=0;for(var i=0;i<items.length;i++){var r=items[i],changed=false;
if(!r.author&&cand.author){r.author=cand.author;changed=true}
if(!r.year&&cand.year){r.year=cand.year;changed=true}
if(!r.chars&&cand.chars){r.chars=cand.chars;changed=true}
if(!r.desc&&cand.desc){r.desc=cand.desc;changed=true}
if(changed){await put(r);n++}}
autoBk();return n}
async function buscarMeta(items,title,after){
toast('Buscando metadados de '+title+'…');
var cands=[],errs=[];
try{cands=cands.concat(await metaMangaDex(title))}catch(e){errs.push(e.message)}
try{cands=cands.concat(await metaComicVine(title))}catch(e){errs.push(e.message)}
if(!cands.length){toast(errs.length?'Não consegui buscar: '+errs.join('; '):'Nenhum candidato encontrado para '+title);return}
openMenu('Metadados de '+title,cands.slice(0,10).map(function(c){
return{label:c.title+(c.year?' ('+c.year+')':''),sub:c.src+(c.author?' · '+c.author:'')+(c.desc?' — '+c.desc.slice(0,90)+'…':''),
fn:async function(){var n=await applyMeta(items,c);
toast(n?'Metadados aplicados em '+n+' edição(ões)':'Nada novo pra preencher');after()}}}))}
async function completarMeta(st){
var recs=await all(),series=seriesOf(recs,stMap())
.filter(function(sr){return sr.items.some(function(r){return !r.author||!r.year})});
if(!series.length){st.textContent='Todas as séries já têm autor e ano.';return}
var ok=0,duvidas=[];
for(var i=0;i<series.length;i++){var sr=series[i];
st.textContent='Completando metadados: '+(i+1)+' de '+series.length+' — '+sr.title;
var cands=[];try{cands=cands.concat(await metaMangaDex(sr.title))}catch(e){}
try{cands=cands.concat(await metaComicVine(sr.title))}catch(e){}
var exact=cands.filter(function(c){return norm(c.title)===norm(sr.title)});
if(exact.length===1){await applyMeta(sr.items,exact[0]);ok++}
else duvidas.push(sr.title);
await new Promise(function(res){setTimeout(res,350)})}
st.textContent=ok+' série(s) completada(s) automaticamente.'+
(duvidas.length?' Para revisar na página da série (Buscar metadados): '+duvidas.join(', ')+'.':'')}
var libGen=0;
async function renderLib(){
var _g=++libGen,body=$('libBody');
var recs;try{recs=await all()}catch(e){if(_g!==libGen)return;body.textContent='';body.appendChild(el('p','sub','Armazenamento indisponível.'));return}
if(_g!==libGen)return;body.textContent='';
if(!recs.length){$('libFlt').style.display='none';$('res').style.display='none';body.style.display='block';$('libSub').textContent='Nada aqui ainda.';var b=el('button','p','Adicionar HQ');b.onclick=function(){show('add')};body.appendChild(b);return}
if(!folder&&$('q').value.trim()){$('libFlt').style.display='none';body.style.display='none';$('res').style.display='block';
$('libSub').textContent='Resultados da busca.';renderSea(recs);return}
$('res').style.display='none';body.style.display='block';
$('libFlt').style.display=folder?'none':'flex';
document.querySelectorAll('#libFlt button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.f===flt)});
var key=function(r){return by==='t'?norm(r.title):by==='arc'?(norm(r.arc)||'sem arco'):norm(r.author)||'sem autor'},
name=function(r){return by==='t'?r.title:by==='arc'?(r.arc||'Sem arco'):(r.author||'Sem autor')};
if(folder){var items=recs.filter(function(r){return key(r)===folder}).sort(by==='arc'?function(a,b){return num(a.arcNum)-num(b.arcNum)||ord(a,b)}:ord);
if(!items.length){folder=null;return renderLib()}
$('libSub').textContent=name(items[0])+' · '+items.length+' itens';
var back=el('button',null,'← Todas as pastas');back.style.marginBottom='12px';back.onclick=function(){folder=null;renderLib()};body.appendChild(back);
var t0=items[0].title,a0=items[0].author||'';
var ef=el('button',null,'⋯ Opções');ef.style.cssText='margin:0 0 12px 8px';
ef.onclick=function(){var opts=[];
if(by==='t')opts.push({label:'Criar trilha desta série',sub:'Trilha com estas edições',fn:function(){
trailDraft={id:'',name:t0,onlyEss:false,items:items.map(function(r){return{id:r.id,kind:'e'}})};
homeView={type:'edit'};show('home',true);homeView={type:'edit'};renderHome()}});
if(by==='t'){opts.push({label:'🔎 Buscar metadados',sub:'MangaDex'+(cvKey()?' e Comic Vine':''),fn:function(){buscarMeta(items,t0,renderLib)}});
opts.push({label:'Ver no site oficial da Marvel',sub:'Busca no marvel.com',fn:function(){
window.open('https://www.marvel.com/search?query='+encodeURIComponent(t0),'_blank')}})}
opts.push({label:'Editar pasta',sub:by==='t'?'Renomear série/autor':'Trocar o autor',fn:function(){
openEd({head:'Editar pasta',tf:by==='t',title:t0,author:a0,vc:false,save:async function(v){for(var k=0;k<items.length;k++){var q=items[k];if(by==='t'&&v.title&&v.title!==t0)q.title=v.title;if(v.author!==a0)q.author=v.author;await put(q)}folder=null;autoBk();renderLib()}})}});
openMenu(name(items[0]),opts)};body.appendChild(ef);
if(by==='t'){var sm2=stMap(),pct2=Math.round(100*items.reduce(function(a,r){return a+frac(r,sm2)},0)/items.length);
var nx=nextToRead(items,sm2),hero=el('div','hero shero');
var him=items[0].cover?el('img'):el('div','ph');if(items[0].cover){him.src=items[0].cover;him.alt='Capa de '+items[0].title}hero.appendChild(him);
var hm=el('div','hm');hm.appendChild(el('b',null,items[0].title));
hm.appendChild(el('span',null,(items[0].author||'Autor não informado')+' · '+items.length+(items.length>1?' edições':' edição')+' · '+items.reduce(function(a,r){return a+(r.pages||0)},0)+' páginas'));
var pb2=el('div','pbar');var pf2=el('i');pf2.style.width=pct2+'%';pb2.appendChild(pf2);hm.appendChild(pb2);
hm.appendChild(el('span',null,pct2+'% da série lido'));
var _desc=(items.filter(function(r){return r.desc})[0]||{}).desc;
if(_desc){var dp=el('p','sub',_desc);dp.style.margin='8px 0 0';hm.appendChild(dp)}
var hb=el('button','p',nx?((posOf(nx)>0||sm2[nx.id]==='lendo'?'▶ Continuar · ':'▶ Ler · ')+label(nx,false)):'↻ Reler do início');
hb.onclick=function(){if(nx)openReader(nx);else{var f=items[0];try{localStorage.removeItem('hq:pos:'+f.id);localStorage.removeItem('hq:fi:'+f.id)}catch(e){}stSet(f.id,'lendo');openReader(f)}};
hm.appendChild(hb);hero.appendChild(hm);body.appendChild(hero);
var gps=gapsOf(items);if(gps.length){var gc=el('div','card gapCard');gc.appendChild(el('b',null,'Mapa de lacunas'));
var gp=el('p','sub','Edições que faltam entre as que você tem:');gp.style.margin='6px 0 10px';gc.appendChild(gp);
gps.slice(0,40).forEach(function(g){gc.appendChild(el('span','badge','Falta '+(g.volume!==''&&g.volume!=null?'Vol. '+g.volume+' · ':'')+'Cap. '+g.chapter))});
if(gps.length>40)gc.appendChild(el('span','badge','+'+(gps.length-40)+' outras'));
var _fb=el('button','p','🔎 Buscar as que faltam no Telegram');_fb.style.cssText='display:block;margin-top:12px';
var _fr=el('div');_fr.style.marginTop='10px';
_fb.onclick=async function(){_fb.disabled=true;_fr.textContent='';
try{await loadTG();if(!TG()||typeof TG().search!=='function')throw new Error('cliente do Telegram indisponível nesta versão');
var stt=await TG().state();if(!stt||!stt.loggedIn)throw new Error('conecte sua conta do Telegram em Adicionar primeiro');
var title=items[0].title,found=0;
for(var gi=0;gi<Math.min(gps.length,20);gi++){var g=gps[gi];
_fb.textContent='Buscando Cap. '+g.chapter+' ('+(gi+1)+' de '+Math.min(gps.length,20)+')…';
var r=await TG().search(title+' '+g.chapter).catch(function(){return null});
var its=((r&&r.items)||[]).filter(function(x){
var m=String(x.name||'').match(/(\d+)\s*\.(cbz|cbr|zip|rar)$/i);
return m&&+m[1]===g.chapter});
if(!its.length)continue;found++;
its.slice(0,3).forEach(function(x){var row=el('div','item'),m2=el('div','m');
m2.appendChild(el('b',null,x.name));
m2.appendChild(el('span',null,x.chat+' · '+fmtMB(x.size)));
row.appendChild(m2);
var ib=el('button','p','Importar');
ib.onclick=async function(){ib.disabled=true;
try{if(bgDl()&&bgDl().startFg)bgDl().startFg({title:'Baixando do Telegram…'}).catch(function(){});
var out=await TG().fetch(x.key,x.id,{onProgress:function(d,t){ib.textContent=t?Math.round(d*100/t)+'%':fmtMB(d)}});
var f=await asComic(out.blob,out.name||x.name);
var rr=await impOne(f);
if(bgDl()&&bgDl().stopFg)bgDl().stopFg().catch(function(){});
ib.textContent=rr<0?'Já estava na biblioteca':'Importado ✓';
toast(rr<0?'Essa edição já estava na biblioteca':'Edição importada');renderLib()}
catch(err){if(bgDl()&&bgDl().stopFg)bgDl().stopFg().catch(function(){});
ib.disabled=false;ib.textContent='Importar';toast('Erro: '+((err&&err.message)||err))}};
row.appendChild(ib);_fr.appendChild(row)})}
_fb.textContent='🔎 Buscar as que faltam no Telegram';
if(!found)_fr.appendChild(el('p','sub','Não achei essas edições nos seus canais do Telegram.'))}
catch(err){_fb.textContent='🔎 Buscar as que faltam no Telegram';
_fr.appendChild(el('p','sub','Erro: '+((err&&err.message)||err)))}
_fb.disabled=false};
gc.appendChild(_fb);gc.appendChild(_fr);
body.appendChild(gc)}}
if(items.some(function(r){return r.arc})){
var _sm=stMap(),_groups={},_order=[];
items.forEach(function(r){var k=r.arc||'Edições avulsas';
if(!_groups[k]){_groups[k]=[];_order.push(k)}_groups[k].push(r)});
_order.sort(function(a,b){if(a==='Edições avulsas')return 1;if(b==='Edições avulsas')return-1;
return Math.min.apply(null,_groups[a].map(function(r){return num(r.chapter)||1e9}))-
Math.min.apply(null,_groups[b].map(function(r){return num(r.chapter)||1e9}))});
_order.forEach(function(k){var list=_groups[k].slice().sort(function(a,b){return num(a.arcNum)-num(b.arcNum)||ord(a,b)});
var read=list.filter(function(r){return _sm[r.id]==='lido'}).length;
body.appendChild(el('h2','secT',k));
body.appendChild(el('p','secS',read+' de '+list.length+' lida(s)'));
var _miss=arcGaps(list);
if(_miss.length){var _gp=el('p','sub','Falta: '+_miss.map(function(n){return 'Parte '+n}).join(', '));
_gp.style.margin='0 0 8px';body.appendChild(_gp)}
var _tb=el('button',null,'Criar trilha deste arco');_tb.style.marginBottom='10px';
_tb.onclick=function(){trailDraft={id:'',name:k,onlyEss:false,
items:list.map(function(r){return{id:r.id,kind:r.arcNum?'e':'c'}})};
homeView={type:'edit'};show('home',true);homeView={type:'edit'};renderHome()};
if(k!=='Edições avulsas')body.appendChild(_tb);
rows(body,list,by!=='t',renderLib)})}
else rows(body,items,by!=='t',renderLib);
return}
var sm=stMap(),sc={lido:0,lendo:0,pausado:0,desistido:0};recs.forEach(function(r){if(sc[sm[r.id]]!=null)sc[sm[r.id]]++});
var shown=flt==='todos'?recs:recs.filter(function(r){return (sm[r.id]||'nenhum')===flt});
var extra=[];if(sc.lido)extra.push(sc.lido+' lido'+(sc.lido>1?'s':''));if(sc.lendo)extra.push(sc.lendo+' lendo');if(sc.pausado)extra.push(sc.pausado+' pausado'+(sc.pausado>1?'s':''));if(sc.desistido)extra.push(sc.desistido+' desistido'+(sc.desistido>1?'s':''));
$('libSub').textContent=recs.length+' itens.'+(extra.length?' · '+extra.join(' · '):'');
var lid='';try{lid=localStorage.getItem('hq:last')||''}catch(e){}
var lr=recs.filter(function(r){return r.id===lid})[0];
if(lr){var cb=el('button','p','▶ Continuar: '+label(lr,true)+' · '+prog(lr));cb.style.cssText='width:100%;margin-bottom:14px;text-align:left';cb.onclick=function(){openReader(lr)};body.appendChild(cb)}
if(!shown.length){body.appendChild(el('p','sub','Nenhuma HQ com esse status ainda.'));var bf=el('button','p','Mostrar todas');bf.onclick=function(){flt='todos';saveLibPrefs();renderLib()};body.appendChild(bf);return}
var g={};shown.forEach(function(r){var k=key(r);(g[k]=g[k]||{n:name(r),c:r.cover,l:[]}).l.push(r)});
var ks=Object.keys(g);
var gmet=function(k){var l=g[k].l;return{added:Math.max.apply(null,l.map(function(r){return r.added||0})),
at:Math.max.apply(null,l.map(readAt)),pct:l.reduce(function(a,r){return a+frac(r,sm)},0)/l.length}};
ks.sort(function(a,b){if(sortBy==='recentes')return gmet(b).added-gmet(a).added;
if(sortBy==='leitura')return gmet(b).at-gmet(a).at;
if(sortBy==='progresso')return gmet(b).pct-gmet(a).pct;
return g[a].n.localeCompare(g[b].n,undefined,{sensitivity:'base'})});
var grid=el('div','grid');ks.forEach(function(k){var f=el('button','fold');f.dataset.status=stAgg(g[k].l);var im=g[k].c?el('img'):el('div','ph');if(g[k].c){im.src=g[k].c;im.alt='Capa de '+g[k].n}
f.appendChild(im);f.appendChild(el('b',null,g[k].n));f.appendChild(el('span',null,g[k].l.length+(g[k].l.length>1?' itens':' item')));
var pct=Math.round(100*g[k].l.reduce(function(a,r){return a+frac(r,sm)},0)/g[k].l.length);
var pb=el('div','pbar');var pf=el('i');pf.style.width=pct+'%';pb.appendChild(pf);f.appendChild(pb);
f.setAttribute('aria-label',g[k].n+', '+g[k].l.length+(g[k].l.length>1?' itens':' item')+', '+pct+'% lido');
f.onclick=function(){folder=k;renderLib();window.scrollTo(0,0)};grid.appendChild(f)});
body.appendChild(grid)}
$('libMenu').onclick=function(){var so=[['titulo','Título (A–Z)'],['recentes','Recém-adicionadas'],['leitura','Última leitura'],['progresso','Mais progresso']];
openMenu('Biblioteca',[
{label:(by==='t'?'✓ ':'')+'Agrupar por título',sub:'Uma pasta para cada série',fn:function(){by='t';folder=null;saveLibPrefs();renderLib()}},
{label:(by==='a'?'✓ ':'')+'Agrupar por autor',sub:'Uma pasta para cada autor ou editora',fn:function(){by='a';folder=null;saveLibPrefs();renderLib()}},
{label:(by==='arc'?'✓ ':'')+'Agrupar por arco',sub:'Uma pasta para cada arco ou evento',fn:function(){by='arc';folder=null;saveLibPrefs();renderLib()}}
].concat(so.map(function(o){return{label:(sortBy===o[0]?'✓ ':'')+'Ordenar: '+o[1],fn:function(){sortBy=o[0];saveLibPrefs();renderLib()}}})))};
document.querySelectorAll('#libFlt button').forEach(function(b){b.onclick=function(){flt=b.dataset.f;folder=null;saveLibPrefs();renderLib()}});
function frac(r,sm){if(sm[r.id]==='lido')return 1;var q=NaN;try{q=parseInt(localStorage.getItem('hq:pos:'+r.id),10)}catch(e){}return isNaN(q)||!r.pages?0:Math.min(1,(q+1)/r.pages)}
function posOf(r){var q=NaN;try{q=parseInt(localStorage.getItem('hq:pos:'+r.id),10)}catch(e){}return isNaN(q)?0:q}
function readAt(r){var q=0;try{q=parseInt(localStorage.getItem('hq:at:'+r.id),10)||0}catch(e){}return q}
function contHide(){try{var a=JSON.parse(localStorage.getItem('hq:contHide')||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}}
function lsArr(k){try{var a=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function favs(){return lsArr('hq:fav')}
function isFav(id){return favs().indexOf(id)>=0}
function toggleFav(id){var a=favs(),i=a.indexOf(id);if(i>=0)a.splice(i,1);else a.push(id);lsSet('hq:fav',a);autoBk();return i<0}
function recHide(){return lsArr('hq:recHide')}
function dayKey(t){var d=new Date(t||Date.now());return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function logPage(){try{var o=JSON.parse(localStorage.getItem('hq:log')||'{}');if(!o||typeof o!=='object'||Array.isArray(o))o={};
var k=dayKey();o[k]=(o[k]||0)+1;var ks=Object.keys(o).sort();while(ks.length>400)delete o[ks.shift()];
localStorage.setItem('hq:log',JSON.stringify(o))}catch(e){}}
function libPrefs(){try{var o=JSON.parse(localStorage.getItem('hq:lib')||'{}');return o&&typeof o==='object'?o:{}}catch(e){return{}}}
function saveLibPrefs(){lsSet('hq:lib',{by:by,flt:flt,sort:sortBy})}
function nextToRead(items,sm){for(var i=0;i<items.length;i++){var st=sm[items[i].id]||'nenhum';if(st!=='lido'&&st!=='desistido')return items[i]}return null}
function seriesOf(recs,sm){var g={};recs.forEach(function(r){var k=norm(r.title);(g[k]=g[k]||{key:k,title:r.title,author:r.author||'',items:[]}).items.push(r)});
return Object.keys(g).map(function(k){var s=g[k];s.items.sort(ord);s.cover=(s.items.filter(function(r){return r.cover})[0]||{}).cover||'';
s.pct=Math.round(100*s.items.reduce(function(a,r){return a+frac(r,sm)},0)/s.items.length);
s.added=Math.max.apply(null,s.items.map(function(r){return r.added||0}));
s.at=Math.max.apply(null,s.items.map(readAt));s.next=nextToRead(s.items,sm);if(s.next&&s.next.cover)s.cover=s.next.cover;return s})}
function coverEl(src,alt){var im=src?el('img'):el('div','ph');if(src){im.src=src;im.alt=alt||''}return im}
function pbarEl(pct){var pb=el('div','pbar');var pf=el('i');pf.style.width=pct+'%';pb.appendChild(pf);return pb}
function cardSeries(s,sub){var c=el('button','rcard');c.appendChild(coverEl(s.cover,'Capa de '+s.title));c.appendChild(el('b',null,s.title));
c.appendChild(el('small',null,sub||(s.items.length+(s.items.length>1?' edições':' edição')+(s.pct?' · '+s.pct+'% lido':''))));
if(s.pct>0&&s.pct<100)c.appendChild(pbarEl(s.pct));
c.setAttribute('aria-label','Abrir a série '+s.title);
c.onclick=function(){by='t';folder=s.key;show('lib',true)};return c}
function cardItem(r,sm){var c=el('button','rcard');c.appendChild(coverEl(r.cover,'Capa de '+r.title));c.appendChild(el('b',null,label(r,true)));
c.appendChild(el('small',null,prog(r)));var pct=Math.round(100*frac(r,sm));if(pct>0&&pct<100)c.appendChild(pbarEl(pct));
c.setAttribute('aria-label','Continuar '+label(r,true)+', '+prog(r));
c.onclick=function(){openReader(r)};return c}
function rail(body,title,sub,cards){if(!cards.length)return;body.appendChild(el('h2','secT',title));if(sub)body.appendChild(el('p','secS',sub));
var r=el('div','rail');cards.forEach(function(c){r.appendChild(c)});body.appendChild(r)}
var homeView=null,trailDraft=null,trailEdit=false;
function loadTrails(){try{var a=JSON.parse(localStorage.getItem('hq:trails')||'[]');if(!Array.isArray(a))return[];
return a.filter(function(t){return t&&typeof t.id==='string'&&typeof t.name==='string'&&Array.isArray(t.items)})
.map(function(t){return{id:t.id,name:t.name.slice(0,80),onlyEss:!!t.onlyEss,created:t.created||0,
items:t.items.filter(function(x){return x&&typeof x.id==='string'}).map(function(x){return{id:x.id,kind:x.kind==='c'?'c':'e'}})}})}catch(e){return[]}}
function saveTrails(a){try{localStorage.setItem('hq:trails',JSON.stringify(a))}catch(e){}autoBk()}
function trailById(id){return loadTrails().filter(function(t){return t.id===id})[0]||null}
function recMapOf(recs){var m={};recs.forEach(function(r){m[r.id]=r});return m}
function trailNext(t,map,sm,fromIdx,anyStatus){for(var i=(fromIdx==null?0:fromIdx);i<t.items.length;i++){var e=t.items[i],r=map[e.id];
if(!r)continue;if(t.onlyEss&&e.kind==='c')continue;var st=sm[r.id]||'nenhum';
if(anyStatus||(st!=='lido'&&st!=='desistido'))return{entry:e,rec:r,idx:i}}return null}
function trailStats(t,map,sm){var ex=t.items.filter(function(e){return map[e.id]}),done=ex.filter(function(e){return sm[e.id]==='lido'}).length;
var pct=ex.length?Math.round(100*ex.reduce(function(a,e){return a+frac(map[e.id],sm)},0)/ex.length):0;
return{total:t.items.length,existing:ex.length,done:done,pct:pct,next:trailNext(t,map,sm)}}
function titleRule(oldT,newT){
if(!oldT||oldT===newT)return null;
var pre=0;while(pre<oldT.length&&pre<newT.length&&oldT[pre]===newT[pre])pre++;
var suf=0;while(suf<oldT.length-pre&&suf<newT.length-pre&&
oldT[oldT.length-1-suf]===newT[newT.length-1-suf])suf++;
var from=oldT.slice(pre,oldT.length-suf),to=newT.slice(pre,newT.length-suf);
if(from.length<2)return null;
return{from:from,to:to}}
async function offerTitleRule(oldT,newT,selfId,after){
var rule=titleRule(oldT,newT);if(!rule)return;
var recs=await all();
var cand=recs.filter(function(x){return x.id!==selfId&&x.title.indexOf(rule.from)>-1});
if(!cand.length)return;
var ex=cand.slice(0,3).map(function(x){return x.title+' → '+x.title.split(rule.from).join(rule.to)}).join(' · ');
openMenu('Trocar "'+rule.from+'" por "'+rule.to+'" em '+cand.length+' outra(s)?',
[{label:'Aplicar em todas',sub:ex,fn:async function(){
var undo=cand.map(function(x){return{id:x.id,title:x.title}});
for(var k=0;k<cand.length;k++){cand[k].title=cand[k].title.split(rule.from).join(rule.to);await put(cand[k])}
autoBk();toast('Títulos atualizados');after();
openMenu('Desfazer?',[{label:'Desfazer em lote',fn:async function(){
var recs2=await all(),map={};recs2.forEach(function(x){map[x.id]=x});
for(var k=0;k<undo.length;k++){var q=map[undo[k].id];if(q){q.title=undo[k].title;await put(q)}}
autoBk();toast('Alteração desfeita');after()}},{label:'Manter assim'}])}},
{label:'Só nesta'}])}
function arcGaps(items){var have={},total=0;
items.forEach(function(r){var n=parseInt(r.arcNum,10);if(n>0)have[n]=1;
var t=parseInt(r.arcTotal,10);if(t>total)total=t});
if(!total){var ns=Object.keys(have).map(Number);if(ns.length<2)return[];total=Math.max.apply(null,ns)}
var out=[];for(var i=1;i<=total;i++)if(!have[i])out.push(i);return out}
function gapsOf(items){var byVol={};items.forEach(function(r){var c=parseFloat(r.chapter);if(!isFinite(c)||Math.floor(c)!==c)return;
var v=(r.volume==null?'':String(r.volume));(byVol[v]=byVol[v]||{})[c]=1});
var out=[];Object.keys(byVol).forEach(function(v){var cs=Object.keys(byVol[v]).map(Number).sort(function(a,b){return a-b});
for(var i=1;i<cs.length;i++)for(var c=cs[i-1]+1;c<cs[i]&&out.length<200;c++)out.push({volume:v,chapter:c})});
return out}
function cardTrail(t,map,sm){var st=trailStats(t,map,sm),cover=st.next?st.next.rec.cover:'';
if(!cover){var f=t.items.filter(function(e){return map[e.id]&&map[e.id].cover})[0];cover=f?map[f.id].cover:''}
var c=el('button','rcard');c.appendChild(coverEl(cover,'Capa da trilha '+t.name));c.appendChild(el('b',null,t.name));
c.appendChild(el('small',null,st.done+' de '+st.existing+' lidas'+(st.pct?' · '+st.pct+'%':'')));
if(st.pct>0&&st.pct<100)c.appendChild(pbarEl(st.pct));
c.setAttribute('aria-label','Abrir a trilha '+t.name);
c.onclick=function(){homeView={type:'trail',id:t.id};trailEdit=false;renderHome();window.scrollTo(0,0)};return c}
function openInTrail(t,idx,map){var e=t.items[idx],r=map[e.id];if(!r)return;
if(stOf(r.id)==='lido'){try{localStorage.removeItem('hq:pos:'+r.id);localStorage.removeItem('hq:fi:'+r.id)}catch(x){}stSet(r.id,'lendo')}
openReader(r,t.id)}
function renderTrailPage(body,t,recs,sm){var map=recMapOf(recs),st=trailStats(t,map,sm);
var back=el('button',null,'← Início');back.style.marginBottom='12px';
back.onclick=function(){homeView=null;renderHome()};body.appendChild(back);
var cover=st.next?st.next.rec.cover:'';if(!cover){var f=t.items.filter(function(e){return map[e.id]&&map[e.id].cover})[0];cover=f?map[f.id].cover:''}
var hero=el('div','hero shero');hero.appendChild(coverEl(cover,'Capa da trilha '+t.name));
var hm=el('div','hm');hm.appendChild(el('span',null,'Trilha de leitura'));hm.appendChild(el('b',null,t.name));
hm.appendChild(el('span',null,st.done+' de '+st.existing+' edições lidas'+(st.total>st.existing?' · '+(st.total-st.existing)+' removida(s)':'')));
hm.appendChild(pbarEl(st.pct));hm.appendChild(el('span',null,st.pct+'% da trilha'));
if(st.next){var cb=el('button','p','▶ Continuar trilha · '+label(st.next.rec,true));
cb.onclick=function(){openInTrail(t,st.next.idx,map)};hm.appendChild(cb)}
else if(st.existing){var rb=el('button','p','↻ Reler a trilha');rb.onclick=function(){
var i=t.items.map(function(e){return!!map[e.id]}).indexOf(true);openInTrail(t,i,map)};hm.appendChild(rb);
hm.appendChild(el('span',null,'Trilha concluída 🎉'))}
var menuB=el('button',null,'⋯ Opções da trilha');
menuB.onclick=function(){openMenu(t.name,[
{label:(t.onlyEss?'✓ ':'')+'Só essenciais',sub:'Ligado, o avanço automático pula os complementares',fn:function(){
var a=loadTrails(),x=a.filter(function(y){return y.id===t.id})[0];if(x){x.onlyEss=!x.onlyEss;saveTrails(a)}renderHome()}},
{label:'Editar trilha',sub:'Nome, edições e ordem',fn:function(){
trailDraft={id:t.id,name:t.name,onlyEss:!!t.onlyEss,items:t.items.map(function(e){return{id:e.id,kind:e.kind}})};
homeView={type:'edit'};renderHome();window.scrollTo(0,0)}},
{label:'Excluir trilha',sub:'As HQs continuam na biblioteca',danger:true,fn:function(){
openMenu('Excluir a trilha '+t.name+'?',[
{label:'Sim, excluir',danger:true,fn:function(){saveTrails(loadTrails().filter(function(y){return y.id!==t.id}));
homeView=null;toast('Trilha excluída');renderHome()}},
{label:'Cancelar'}])}}
])};hm.appendChild(menuB);
hero.appendChild(hm);body.appendChild(hero);
var listHead=el('div','row');listHead.style.cssText='justify-content:space-between;margin:4px 0 10px';
listHead.appendChild(el('h2','secT','Edições'));
var editT=el('button',null,trailEdit?'Concluir':'Editar ordem');
editT.title='Mostra os controles de mover, essencial/complementar e tirar';
editT.onclick=function(){trailEdit=!trailEdit;renderHome()};listHead.appendChild(editT);body.appendChild(listHead);
if(trailEdit)body.appendChild(el('p','secS','Use ↑ ↓ para mudar a ordem. Essencial é o que a história exige; complementar é opcional.'));
if(!t.items.length){body.appendChild(el('p','sub','Trilha vazia. Toque em Editar trilha para adicionar edições.'));return}
t.items.forEach(function(e,i){var r=map[e.id];
if(i>0){var prev=map[t.items[i-1].id];
if(prev&&r&&norm(prev.title)===norm(r.title)&&String(prev.volume||'')===String(r.volume||'')){
var c1=parseFloat(prev.chapter),c2=parseFloat(r.chapter);
if(isFinite(c1)&&isFinite(c2)&&Math.floor(c1)===c1&&Math.floor(c2)===c2&&c2>c1+1){
for(var c=c1+1;c<c2&&c<c1+6;c++){var gh=el('div','trow ghost');gh.appendChild(el('div','ph'));
var gm2=el('div','tm');gm2.appendChild(el('b',null,'Falta o Cap. '+c));
gm2.appendChild(el('span',null,r.title+' · edição que você ainda não tem'));gh.appendChild(gm2);body.appendChild(gh)}
if(c2>c1+6){var gh2=el('div','trow ghost');var gm3=el('div','tm');
gm3.appendChild(el('b',null,'Faltam os Cap. '+(c1+6)+' a '+(c2-1)));gh2.appendChild(gm3);body.appendChild(gh2)}}}}
var row=el('div','trow'+(r?' tap':' ghost'));if(r&&!trailEdit){row.title='Toque para ler';row.onclick=function(){openInTrail(t,i,map)}}
row.appendChild(r?coverEl(r.cover,'Capa de '+r.title):el('div','ph'));
var m=el('div','tm');
m.appendChild(el('b',null,(i+1)+'. '+(r?label(r,true):'Edição removida da biblioteca')));
var meta=el('span',null,r?((r.author||'Autor não informado')+' · '+prog(r)+' · '+stLabel(sm[r.id]||'nenhum')):'Ela continua na trilha até você limpar.');
m.appendChild(meta);
var bd=el('span','badge'+(e.kind==='c'?' comp':''),e.kind==='c'?'Complementar':'Essencial');m.appendChild(bd);
if(r&&sm[r.id]==='lido')m.appendChild(el('span','badge done','Lida ✓'));
row.appendChild(m);
if(trailEdit){var ta=el('div','ta');
var up=el('button',null,'↑');up.setAttribute('aria-label','Mover para cima');up.disabled=i===0;
up.onclick=function(){moveTrailItem(t.id,i,-1)};ta.appendChild(up);
var dn=el('button',null,'↓');dn.setAttribute('aria-label','Mover para baixo');dn.disabled=i===t.items.length-1;
dn.onclick=function(){moveTrailItem(t.id,i,1)};ta.appendChild(dn);
var kd=el('button',null,e.kind==='c'?'Virar essencial':'Virar complementar');
kd.onclick=function(){var a=loadTrails(),x=a.filter(function(y){return y.id===t.id})[0];
if(x&&x.items[i]){x.items[i].kind=x.items[i].kind==='c'?'e':'c';saveTrails(a)}renderHome()};ta.appendChild(kd);
var rm=el('button','d','✕');rm.setAttribute('aria-label','Tirar da trilha');
rm.onclick=function(){var a=loadTrails(),x=a.filter(function(y){return y.id===t.id})[0];
if(x){x.items.splice(i,1);saveTrails(a)}renderHome()};ta.appendChild(rm);
row.appendChild(ta)}
body.appendChild(row)})}
function moveTrailItem(id,i,d){var a=loadTrails(),t=a.filter(function(y){return y.id===id})[0];if(!t)return;
var j=i+d;if(j<0||j>=t.items.length)return;var tmp=t.items[i];t.items[i]=t.items[j];t.items[j]=tmp;saveTrails(a);renderHome()}
function renderTrailEdit(body,recs,sm){var map=recMapOf(recs),d=trailDraft;
var back=el('button',null,'← Voltar');back.style.marginBottom='12px';
back.onclick=function(){homeView=d.id?{type:'trail',id:d.id}:null;trailDraft=null;renderHome()};body.appendChild(back);
body.appendChild(el('h2','secT',d.id?'Editar trilha':'Nova trilha'));
var name=el('input');name.type='text';name.placeholder='Nome da trilha — ex.: Guerras Secretas';name.value=d.name||'';
name.setAttribute('aria-label','Nome da trilha');name.oninput=function(){d.name=name.value};body.appendChild(name);
var info=el('p','secS','');info.style.marginTop='10px';body.appendChild(info);
var selBox=el('div');body.appendChild(selBox);
var save=el('button','p','Salvar trilha');save.style.cssText='width:100%;margin:6px 0 18px';
save.onclick=function(){var a=loadTrails(),nm=(d.name||'').trim()||'Nova trilha';
if(d.id){var x=a.filter(function(y){return y.id===d.id})[0];
if(x){x.name=nm;x.onlyEss=!!d.onlyEss;x.items=d.items}else a.push({id:d.id,name:nm,onlyEss:!!d.onlyEss,created:Date.now(),items:d.items})}
else{d.id=Date.now().toString(36)+Math.random().toString(36).slice(2,6);
a.push({id:d.id,name:nm,onlyEss:!!d.onlyEss,created:Date.now(),items:d.items})}
saveTrails(a);homeView={type:'trail',id:d.id};trailDraft=null;toast('Trilha salva');renderHome();window.scrollTo(0,0)};
body.appendChild(save);
var q=el('input');q.type='search';q.placeholder='Buscar edição para adicionar';q.setAttribute('aria-label','Buscar edição');
body.appendChild(q);
var list=el('div');list.style.marginTop='14px';body.appendChild(list);
function refreshSel(){info.textContent=d.items.length+(d.items.length===1?' edição na trilha':' edições na trilha')+
' — toque nas edições abaixo para adicionar ou tirar.';
selBox.textContent='';
d.items.forEach(function(e,i){var r=map[e.id],row=el('div','trow'+(r?'':' ghost'));
row.appendChild(r?coverEl(r.cover,''):el('div','ph'));
var m=el('div','tm');m.appendChild(el('b',null,(i+1)+'. '+(r?label(r,true):'Edição removida')));
m.appendChild(el('span','badge'+(e.kind==='c'?' comp':''),e.kind==='c'?'Complementar':'Essencial'));row.appendChild(m);
var ta=el('div','ta');
var up=el('button',null,'↑');up.disabled=i===0;up.onclick=function(){var tmp=d.items[i];d.items[i]=d.items[i-1];d.items[i-1]=tmp;refreshSel();refreshList()};ta.appendChild(up);
var dn=el('button',null,'↓');dn.disabled=i===d.items.length-1;dn.onclick=function(){var tmp=d.items[i];d.items[i]=d.items[i+1];d.items[i+1]=tmp;refreshSel();refreshList()};ta.appendChild(dn);
var kd=el('button',null,e.kind==='c'?'Essencial':'Complementar');
kd.onclick=function(){e.kind=e.kind==='c'?'e':'c';refreshSel()};ta.appendChild(kd);
var rm=el('button','d','✕');rm.onclick=function(){d.items.splice(i,1);refreshSel();refreshList()};ta.appendChild(rm);
row.appendChild(ta);selBox.appendChild(row)})}
function refreshList(){list.textContent='';var query=norm(q.value);
seriesOf(recs,sm).sort(function(a,b){return a.title.localeCompare(b.title,undefined,{sensitivity:'base'})}).forEach(function(sr){
var items=sr.items.filter(function(r){return !query||norm(r.title+' '+(r.author||'')+' '+(r.volume||'')+' '+(r.chapter||'')).indexOf(query)>=0});
if(!items.length)return;
var head=el('div','row');head.style.cssText='justify-content:space-between;margin:16px 0 8px';
head.appendChild(el('b',null,sr.title));
var allB=el('button',null,'Adicionar série inteira');
allB.onclick=function(){sr.items.forEach(function(r){
if(!d.items.some(function(e){return e.id===r.id}))d.items.push({id:r.id,kind:'e'})});
refreshSel();refreshList()};head.appendChild(allB);list.appendChild(head);
var gps=gapsOf(sr.items);
if(gps.length){var gp=el('p','secS','Lacunas: '+gps.slice(0,12).map(function(g){return 'falta Cap. '+g.chapter}).join(' · ')+(gps.length>12?' · +'+(gps.length-12):''));list.appendChild(gp)}
items.forEach(function(r){var idx=-1;d.items.forEach(function(e,i){if(e.id===r.id)idx=i});
var b=el('button','pick',label(r,false)+(idx>=0?'  ·  na trilha, posição '+(idx+1):''));
b.setAttribute('aria-pressed',idx>=0);
b.onclick=function(){if(idx>=0)d.items.splice(idx,1);else d.items.push({id:r.id,kind:'e'});refreshSel();refreshList()};
list.appendChild(b)})});
if(!list.children.length)list.appendChild(el('p','sub','Nada encontrado para essa busca.'))}
q.oninput=refreshList;refreshSel();refreshList()}
var homeGen=0;
async function renderHome(){
var _g=++homeGen,body=$('homeBody');if(!body)return;
var recs;try{recs=await all()}catch(e){if(_g!==homeGen)return;body.textContent='';body.appendChild(el('p','sub','Armazenamento indisponível.'));return}
if(_g!==homeGen)return;body.textContent='';
if(homeView&&homeView.type==='edit'&&trailDraft){renderTrailEdit(body,recs,stMap());return}
if(homeView&&homeView.type==='trail'){var tr=trailById(homeView.id);
if(tr){renderTrailPage(body,tr,recs,stMap());return}homeView=null}
if(!recs.length){body.appendChild(el('p','sub','Sua banca está vazia. Adicione a primeira HQ.'));
var b1=el('button','p','Adicionar HQ');b1.onclick=function(){show('add')};body.appendChild(b1);return}
var sm=stMap(),hide=contHide(),last='';try{last=localStorage.getItem('hq:last')||''}catch(e){}
var cont=recs.filter(function(r){var st=sm[r.id]||'nenhum';return st!=='lido'&&st!=='desistido'&&hide.indexOf(r.id)<0&&(st==='lendo'||st==='pausado'||posOf(r)>0||r.id===last)})
.sort(function(a,b){return (b.id===last)-(a.id===last)||readAt(b)-readAt(a)||(b.added||0)-(a.added||0)});
if(cont.length){var r0=cont[0],hero=el('div','hero');hero.appendChild(coverEl(r0.cover,'Capa de '+r0.title));
var hm=el('div','hm');hm.appendChild(el('span',null,'Continuar lendo'));hm.appendChild(el('b',null,label(r0,true)));
hm.appendChild(el('span',null,(r0.author||'Autor não informado')+' · '+prog(r0)));
hm.appendChild(pbarEl(Math.round(100*frac(r0,sm))));
var hb=el('button','p','▶ Continuar');hb.onclick=function(){openReader(r0)};hm.appendChild(hb);
var hx=el('button','quiet','tirar daqui');hx.title='Remove do Continuar lendo';
hx.onclick=function(){var h=contHide();if(h.indexOf(r0.id)<0)h.push(r0.id);try{localStorage.setItem('hq:contHide',JSON.stringify(h))}catch(e){}renderHome()};
hm.appendChild(hx);hero.appendChild(hm);body.appendChild(hero)}
rail(body,'Continuar lendo','',cont.slice(1,13).map(function(r){return cardItem(r,sm)}));
var seriesAll=seriesOf(recs,sm),favSet=favs();
(function(){var arcs={};
recs.forEach(function(r){if(r.arc)(arcs[norm(r.arc)]=arcs[norm(r.arc)]||{name:r.arc,items:[]}).items.push(r)});
var cards=Object.keys(arcs).map(function(k){var a=arcs[k];
a.items.sort(function(x,y){return num(x.arcNum)-num(y.arcNum)||ord(x,y)});
var read=a.items.filter(function(r){return sm[r.id]==='lido'}).length;
var next=a.items.filter(function(r){return sm[r.id]!=='lido'})[0];
return{name:a.name,items:a.items,read:read,next:next}})
.filter(function(a){return a.read>0&&a.next});
rail(body,'Continue o arco','Arcos em andamento.',
cards.map(function(a){var c=el('button','rcard');
c.appendChild(coverEl(a.next.cover,'Capa de '+a.name));
c.appendChild(el('b',null,a.name));
c.appendChild(el('small',null,a.read+' de '+a.items.length+' lidas · próxima: '+(a.next.arcNum?'Parte '+a.next.arcNum:label(a.next,false))));
c.onclick=function(){openReader(a.next)};return c}))})();
rail(body,'Minha lista','Favoritas ★.',
seriesAll.filter(function(sr){return sr.items.some(function(r){return favSet.indexOf(r.id)>=0})})
.map(function(sr){return cardSeries(sr,'★ Na sua lista · '+sr.items.length+(sr.items.length>1?' edições':' edição'))}));
var hideKeys=recHide(),readAuthors={},startedKeys={};
recs.forEach(function(r){var st=sm[r.id]||'nenhum';
if((st==='lido'||st==='lendo')&&r.author)readAuthors[norm(r.author)]=r.title;
if(st==='lendo'||posOf(r)>0)startedKeys[norm(r.title)]=1});
var recsOut=[];
seriesAll.forEach(function(sr){if(hideKeys.indexOf(sr.key)>=0||sr.pct>=100)return;
var reason='';
if(startedKeys[sr.key]&&sr.pct>0)reason='Série que você começou · '+sr.pct+'% lido';
else if(sr.author&&readAuthors[norm(sr.author)]&&norm(readAuthors[norm(sr.author)])!==sr.key)
reason='Mesmo autor de '+readAuthors[norm(sr.author)];
else if(sr.items.some(function(r){return favSet.indexOf(r.id)>=0})&&sr.pct===0)reason='Da sua lista, ainda não lida';
if(reason)recsOut.push({sr:sr,reason:reason})});
recsOut.sort(function(a,b){return b.sr.at-a.sr.at||b.sr.added-a.sr.added});
rail(body,'Porque você leu…','Sugestões da sua própria coleção, com o motivo em cada capa.',
recsOut.slice(0,12).map(function(o){var c=cardSeries(o.sr,o.reason);
var wrap=el('div','recWrap');wrap.appendChild(c);
var nb=el('button','quiet','não me interessa');nb.title='Esconde '+o.sr.title+' das recomendações';
nb.onclick=function(){var h=recHide();if(h.indexOf(o.sr.key)<0)h.push(o.sr.key);lsSet('hq:recHide',h);autoBk();toast('Não vou recomendar '+o.sr.title);renderHome()};
wrap.appendChild(nb);return wrap}));
var map0=recMapOf(recs),trailCards=loadTrails().map(function(t){return cardTrail(t,map0,sm)});
var newCard=el('button','rcard newTrail');newCard.appendChild(el('i',null,'+'));newCard.appendChild(el('span',null,'Nova trilha'));
newCard.onclick=function(){trailDraft={id:'',name:'',onlyEss:false,items:[]};homeView={type:'edit'};renderHome();window.scrollTo(0,0)};
trailCards.push(newCard);
rail(body,'Minhas trilhas','Suas ordens de leitura, misturando séries.',trailCards);
var series=seriesOf(recs,sm);
rail(body,'Recém-adicionadas','',series.slice().sort(function(a,b){return b.added-a.added}).slice(0,12).map(function(s){return cardSeries(s)}));
rail(body,'Séries em andamento','',series.filter(function(s){return s.pct>0&&s.pct<100}).sort(function(a,b){return b.at-a.at}).slice(0,12).map(function(s){return cardSeries(s)}));
}
async function storInfo(){try{var r=await all(),s=r.reduce(function(a,x){return a+(x.size||0)},0);$('stInfo').textContent=r.length+' arquivos · '+(s/1048576).toFixed(1)+' MB neste aparelho.';
var sm=stMap(),lidas=r.filter(function(x){return sm[x.id]==='lido'});
var pagLidas=lidas.reduce(function(a,x){return a+(x.pages||0)},0)+
r.filter(function(x){return sm[x.id]!=='lido'}).reduce(function(a,x){return a+posOf(x)},0);
var series=seriesOf(r,sm),concl=series.filter(function(sr){return sr.pct>=100}).length;
var log={};try{log=JSON.parse(localStorage.getItem('hq:log')||'{}')}catch(e){}
var sem=0;for(var d=0;d<7;d++)sem+=log[dayKey(Date.now()-d*86400000)]||0;
var seq=0,off=log[dayKey()]?0:1;while(log[dayKey(Date.now()-(seq+off)*86400000)])seq++;
var sb=$('statsBox');if(sb)sb.textContent=lidas.length+' edições lidas · '+pagLidas+' páginas · '+
concl+' séries concluídas · '+sem+' páginas nos últimos 7 dias'+(seq?' · '+seq+(seq>1?' dias seguidos lendo':' dia lendo'):'')+'.'
}catch(e){$('stInfo').textContent='Armazenamento indisponível.'}}
$('wipe').onclick=function(){var b=this;if(b.dataset.s){try{localStorage.removeItem(STKEY);localStorage.removeItem('hq:last');localStorage.removeItem('hq:trails');localStorage.removeItem('hq:contHide');localStorage.removeItem('hq:fav');localStorage.removeItem('hq:recHide');localStorage.removeItem('hq:log');Object.keys(localStorage).filter(function(k){return k.indexOf('hq:pos:')===0||k.indexOf('hq:fi:')===0||k.indexOf('hq:at:')===0}).forEach(function(k){localStorage.removeItem(k)})}catch(e){}clr().then(function(){b.dataset.s='';b.textContent='Apagar toda a biblioteca';$('wipeNo').style.display='none';storInfo();toast('Biblioteca apagada')})}else{b.dataset.s=1;b.textContent='Toque de novo para confirmar';$('wipeNo').style.display='inline-block'}};
$('wipeNo').onclick=function(){var b=$('wipe');b.dataset.s='';b.textContent='Apagar toda a biblioteca';this.style.display='none'};
$('fileDrv').onchange=function(e){var fs=Array.prototype.slice.call(e.target.files);e.target.value='';if(fs.length)impFiles(fs,$('drvSt'))};
function directUrl(u){var m=u.match(/drive\.google\.com\/file\/d\/([\w-]+)/)||u.match(/drive\.google\.com\/open\?id=([\w-]+)/);return m?'https://drive.google.com/uc?export=download&id='+m[1]:u}
function bgDl(){if(S.bgdl===false)return null;return window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.BgDl}
async function bgDownload(du,u,st,tag){
var P=bgDl(),pend={};try{pend=JSON.parse(localStorage.getItem('hq:bgdl')||'{}')}catch(e){}
var nm;try{nm=decodeURIComponent(du.split('?')[0].split('/').pop())||'arquivo.cbz'}catch(e){nm='arquivo.cbz'}
if(!/\.(cbz|cbr|zip|rar)$/i.test(nm))nm+='.cbz';
var id=pend[u];
if(id!=null){var s0=await P.status({id:id}).catch(function(){return null});
if(!s0||s0.state==='gone'||s0.state==='failed'){delete pend[u];id=null}}
if(id==null){var r=await P.start({url:du,name:nm});id=r.id;pend[u]=id;
try{localStorage.setItem('hq:bgdl',JSON.stringify(pend))}catch(e){}}
st.textContent=tag+'em segundo plano…';
for(;;){var s1=await P.status({id:id});
if(s1.state==='done')break;
if(s1.state==='failed'||s1.state==='gone'){delete pend[u];
try{localStorage.setItem('hq:bgdl',JSON.stringify(pend))}catch(e){}
throw new Error('o download falhou (código '+(s1.reason||'?')+')')}
st.textContent=tag+(s1.total>0?Math.round(s1.done*100/s1.total)+'%':'em segundo plano…');
await sleep(900)}
var parts=[],off=0,CH=2097152;
for(;;){var c=await P.read({id:id,offset:off,length:CH});
if(!c.data)break;
var bin=atob(c.data),arr=new Uint8Array(bin.length);
for(var i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);
parts.push(arr);off+=arr.length;
if(off>1073741824){await P.remove({id:id});throw new Error('arquivo maior que 1 GB')}
if(off>=c.size)break}
await P.remove({id:id});delete pend[u];
try{localStorage.setItem('hq:bgdl',JSON.stringify(pend))}catch(e){}
var b=new Blob(parts),h=new Uint8Array(await b.slice(0,4).arrayBuffer()),
rar=h[0]===0x52&&h[1]===0x61&&h[2]===0x72,zip=h[0]===0x50&&h[1]===0x4B;
if(!rar&&!zip)throw new Error('não é um arquivo CBZ ou CBR');
var n=nm;if(!/\.(cbz|cbr)$/i.test(n))n=n.replace(/\.(zip|rar)$/i,'')+(rar?'.cbr':'.cbz');
return new File([b],n)}
async function getLink(u,st,tag){
if(tgParse(u))return tgGet(u,st,tag);
var du=directUrl(u);if(!/^https:\/\//i.test(du))throw new Error('use um link https://');
if(bgDl())return bgDownload(du,u,st,tag);
var r=await fetch(du);if(!r.ok)throw new Error('o site respondeu '+r.status);
var len=+r.headers.get('content-length')||0,parts=[],got=0,rs=r.body&&r.body.getReader(),MAXDL=1073741824;
if(len>MAXDL)throw new Error('arquivo maior que 1 GB');
if(rs){for(;;){var x=await rs.read();if(x.done)break;got+=x.value.length;if(got>MAXDL){try{rs.cancel()}catch(e){}throw new Error('arquivo maior que 1 GB')}parts.push(x.value);st.textContent=tag+(len?Math.round(got*100/len)+'%':(got/1048576).toFixed(1)+' MB')}}
else{var ab=await r.arrayBuffer();if(ab.byteLength>MAXDL)throw new Error('arquivo maior que 1 GB');parts.push(new Uint8Array(ab))}
var b=new Blob(parts),h=new Uint8Array(await b.slice(0,4).arrayBuffer()),rar=h[0]===0x52&&h[1]===0x61&&h[2]===0x72,zip=h[0]===0x50&&h[1]===0x4B;
if(!rar&&!zip)throw new Error('não é um arquivo CBZ ou CBR');
var cd=r.headers.get('content-disposition')||'',nm=(cd.match(/filename\*?=(?:UTF-8'')?"?([^";]+)/i)||[])[1],n;
try{n=decodeURIComponent(nm||u.split('?')[0].split('/').pop())}catch(e){n=nm||'arquivo'}
if(!/\.(cbz|cbr)$/i.test(n))n=n.replace(/\.(zip|rar)$/i,'')+(rar?'.cbr':'.cbz');
return new File([b],n)}
async function impOne(f){try{var info=await analyze(f);if(await isDup(info.hash))return -1;await saveRec(f,mergeMeta(guess(f.name),info.meta),info);return 1}catch(err){
if(window.HQZip){try{var inner=await window.HQZip.extractComicsFromZip(f),ok=0;
for(var j=0;j<inner.length;j++){try{var ii=await analyze(inner[j]);if(await isDup(ii.hash))continue;await saveRec(inner[j],mergeMeta(guess(inner[j].name),ii.meta),ii);ok++}catch(e2){}}
if(ok)return ok}catch(e3){}}
throw err}}
async function impFiles(fs,st){var ok=0,bad=[],dup=0;
for(var i=0;i<fs.length;i++){st.textContent='Importando '+(i+1)+' de '+fs.length+'…';
try{var r=await impOne(fs[i]);if(r<0)dup++;else ok+=r}catch(err){bad.push(fs[i].name)}}
st.textContent=ok+' importados.'+(dup?' '+dup+' já estavam na biblioteca.':'')+(bad.length?' Falharam: '+bad.join(', ')+'.':'');if(ok)toast('Importação concluída')}
var lnkQueue=[],lnkBusy=false,lnkCancel=false;
function lnkRender(){var box=$('lnkQ');if(!box)return;box.textContent='';
lnkQueue.forEach(function(it,i){var row=el('div','trow');
var m=el('div','tm');m.appendChild(el('b',null,it.name||it.url));
m.appendChild(el('span',null,it.state));row.appendChild(m);
if(it.status==='erro'){var rb=el('button',null,'Tentar de novo');
rb.onclick=function(){it.status='espera';it.state='Na fila';lnkRender();lnkRun()};row.appendChild(rb)}
box.appendChild(row)});
var st=$('lnkSt'),done=lnkQueue.filter(function(x){return x.status==='ok'}).length,
err=lnkQueue.filter(function(x){return x.status==='erro'}).length;
if(lnkQueue.length)st.textContent=done+' de '+lnkQueue.length+' concluído(s)'+(err?' · '+err+' com erro':'')+(lnkBusy?' · processando…':'')}
async function lnkRun(){if(lnkBusy)return;lnkBusy=true;lnkCancel=false;
if(bgDl()&&bgDl().startFg)bgDl().startFg({title:'Baixando da fila de links…'}).catch(function(){});
var cb=$('lnkCancel');if(cb)cb.style.display='inline-block';
for(var i=0;i<lnkQueue.length;i++){var it=lnkQueue[i];
if(it.status!=='espera')continue;
if(lnkCancel){it.state='Cancelado';it.status='erro';continue}
it.status='baixando';it.state=bgDl()&&!tgParse(it.url)?'Baixando em segundo plano — pode sair do app':'Baixando…';lnkRender();
try{var fakeSt={};Object.defineProperty(fakeSt,'textContent',{set:function(v){it.state=v;lnkRender()}});
var gf=await getLink(it.url,fakeSt,'Baixando… ');
it.name=gf.name;
if(tgParse(it.url)){cadAdd(gf);it.status='ok';it.state='Enviado ao Adicionar ✓'}
else{it.state='Importando…';lnkRender();
var r=await impOne(gf);
it.status='ok';it.state=r<0?'Já estava na biblioteca':(r>1?r+' quadrinhos importados ✓':'Importado ✓')}}
catch(err){it.status='erro';
it.state='Erro: '+((err&&err.message)||err)+(/fetch|network|CORS/i.test(String(err&&err.message))?' (pode ser bloqueio do site/CORS)':'')}
lnkRender()}
lnkBusy=false;if(cb)cb.style.display='none';
if(bgDl()&&bgDl().stopFg)bgDl().stopFg().catch(function(){});
var left=lnkQueue.filter(function(x){return x.status==='erro'});
$('lnk').value=left.map(function(x){return x.url}).join('\n');
if(lnkQueue.some(function(x){return x.status==='ok'}))toast('Fila de links concluída');
lnkRender()}
$('lnkGo').onclick=function(){var us=$('lnk').value.split(/\s+/).filter(Boolean);
var seen={};us=us.filter(function(u){if(seen[u])return false;seen[u]=1;return true});
if(!us.length){toast('Cole ao menos um link');return}
us.forEach(function(u){if(!lnkQueue.some(function(x){return x.url===u&&x.status!=='erro'}))
lnkQueue.push({url:u,name:'',status:'espera',state:'Na fila'})});
lnkQueue=lnkQueue.filter(function(x){return x.status!=='erro'||us.indexOf(x.url)>=0});
lnkRender();lnkRun()};
var _lc=$('lnkCancel');if(_lc)_lc.onclick=function(){lnkCancel=true;toast('Cancelando após o item atual')};
window.hqImportFiles=function(fs){show('drv');return impFiles(Array.prototype.slice.call(fs),$('drvSt'))};
var TG=function(){return window.HQTG};
function tgParse(u){u=(u||'').trim();
var m=u.match(/(?:https?:\/\/)?t\.me\/c\/(\d+)\/(?:\d+\/)?(\d+)/i);if(m)return{priv:true,chat:m[1],id:+m[2]};
m=u.match(/(?:https?:\/\/)?t\.me\/([A-Za-z0-9_]{4,})\/(\d+)/i);if(m&&m[1]!=='c')return{priv:false,chat:m[1],id:+m[2]};
m=u.match(/^tg:\/\/resolve\?domain=(\w+)&post=(\d+)/i);if(m)return{priv:false,chat:m[1],id:+m[2]};
return null}
async function asComic(b,n){var h=new Uint8Array(await b.slice(0,4).arrayBuffer()),rar=h[0]===0x52&&h[1]===0x61&&h[2]===0x72,zip=h[0]===0x50&&h[1]===0x4B;
if(!rar&&!zip)throw new Error('não é CBZ nem CBR');
n=n||'arquivo';if(!/\.(cbz|cbr)$/i.test(n))n=n.replace(/\.(zip|rar)$/i,'')+(rar?'.cbr':'.cbz');return new File([b],n)}
async function tgGet(u,st,tag){await loadTG();var T=TG(),ref=tgParse(u);
if(!T)throw new Error('o cliente do Telegram não está nesta versão');
var s=await T.state();if(!s||!s.loggedIn)throw new Error('conecte sua conta do Telegram na aba Importar');
var out=await T.download(ref,{onProgress:function(d,t){st.textContent=tag+'Telegram '+(t?Math.round(d*100/t)+'%':(d/1048576).toFixed(1)+' MB')},
check:function(i){if(!/\.(cbz|cbr|zip|rar)$/i.test((i&&i.name)||''))throw new Error('"'+((i&&i.name)||'sem nome')+'" não é CBZ nem CBR')}});
await sleep(1200);return asComic(out.blob,out.name)}
function tgStage(x){['C','P','K','W','L'].forEach(function(k){$('tg'+k).style.display=({C:'creds',P:'phone',K:'code',W:'pass',L:'in'})[k]===x?'block':'none'});
$('tgSt').textContent=({creds:'Passo 1 de 3 · dados do aplicativo',phone:'Passo 2 de 3 · seu número',code:'Passo 3 de 3 · código',pass:'Verificação em duas etapas',in:'Conectado ao Telegram.'})[x]||''}
var TGL=null;function loadTG(){if(window.HQTG)return Promise.resolve();return TGL||(TGL=new Promise(function(res){var s=document.createElement('script');s.src='hqtg-adapter.js';s.onload=res;s.onerror=function(){TGL=null;res()};document.head.appendChild(s)}))}
var tgGen=0;
async function tgRender(){var _g=++tgGen;$('tgEr').textContent='';await loadTG();if(_g!==tgGen)return;var T=TG();
if(!T){tgStage('');$('tgSt').textContent='O cliente do Telegram não está nesta versão. Ele entra ao gerar o APK.';return}
var s={};try{s=(await Promise.race([T.state(),new Promise(function(r){setTimeout(function(){r({})},8000)})]))||{}}catch(e){}
if(_g!==tgGen)return;
tgStage(s.loggedIn?'in':s.hasCreds?'phone':'creds')}
async function tgRun(f){$('tgEr').textContent='';try{await f()}catch(err){$('tgEr').textContent='Erro: '+((err&&err.message)||err)}}
$('tgCs').onclick=function(){tgRun(async function(){var id=parseInt($('tgId').value,10),h=$('tgHash').value.trim();if(!id||!h)throw new Error('preencha api_id e api_hash');await TG().init({apiId:id,apiHash:h});$('tgHash').value='';tgStage('phone')})};
$('tgPs').onclick=function(){tgRun(async function(){await TG().sendCode($('tgPh').value.trim());tgStage('code')})};
$('tgKs').onclick=function(){tgRun(async function(){var r=await TG().signIn($('tgCd').value.trim());$('tgCd').value='';tgStage(r&&r.needPassword?'pass':'in')})};
$('tgWs').onclick=function(){tgRun(async function(){await TG().checkPassword($('tgPw').value);$('tgPw').value='';tgStage('in')})};
$('tgOut').onclick=function(){tgRun(async function(){await TG().signOut();tgStage('phone')})};
function fmtMB(n){return n>=1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB'}
$('tgQs').onclick=function(){tgRun(async function(){
var q=$('tgQ').value.trim(),box=$('tgQr'),inf=$('tgQi');if(!q)return;box.textContent='';
if(!TG()||typeof TG().search!=='function')throw new Error('esta versão do cliente do Telegram não tem busca; atualize o app');
inf.textContent='Buscando…';var r=await TG().search(q),its=(r&&r.items)||[];
if(!its.length){inf.textContent='Nada encontrado em CBZ ou CBR. A busca olha o texto da mensagem e o nome do arquivo; tente menos palavras.';return}
inf.textContent=its.length+' arquivo(s) encontrado(s).';
its.forEach(function(it){var row=el('div','item'),m=el('div','m');m.appendChild(el('b',null,it.name));
var sp=el('span',null,it.chat+' · '+fmtMB(it.size)+' · '+new Date(it.date*1000).toLocaleDateString('pt-BR'));m.appendChild(sp);row.appendChild(m);
var b=el('button','p','Importar');b.onclick=async function(){
b.disabled=true;$('tgEr').textContent='';
try{if(bgDl()&&bgDl().startFg)bgDl().startFg({title:'Baixando do Telegram…'}).catch(function(){});
var out=await TG().fetch(it.key,it.id,{onProgress:function(d,t){b.textContent=t?Math.round(d*100/t)+'%':fmtMB(d)}});
b.textContent='Conferindo…';var f=await asComic(out.blob,out.name||it.name);
cadAdd(f);if(bgDl()&&bgDl().stopFg)bgDl().stopFg().catch(function(){});
b.textContent='Em Adicionar ✓';toast('Confira os dados em Adicionar');show('cad')}
catch(err){if(bgDl()&&bgDl().stopFg)bgDl().stopFg().catch(function(){});b.disabled=false;b.textContent='Importar';$('tgEr').textContent='Erro: '+((err&&err.message)||err)}};
row.appendChild(b);box.appendChild(row)})})};
$('tgQ').addEventListener('keydown',function(e){if(e.key==='Enter')$('tgQs').click()});
async function renderSea(recsIn){var box=$('res');box.textContent='';var q=norm($('q').value);
var recs=recsIn;if(!recs){try{recs=await all()}catch(e){return}}
var sm=stMap(),toks=q.split(/\s+/).filter(Boolean);
var hit=recs.filter(function(r){var hay=norm([r.title,r.author,r.fname,r.chars||'',r.year||'',r.volume!==''?'vol '+r.volume:'',r.chapter!==''?'cap '+r.chapter:''].join(' '));
return toks.every(function(t){var m=t.match(/^(autor|vol|cap|ano|status|personagem|arco|genero):(.+)$/);
if(!m)return hay.indexOf(t)>-1;
if(m[1]==='autor')return norm(r.author||'').indexOf(m[2])>-1;
if(m[1]==='vol')return String(r.volume||'')===m[2];
if(m[1]==='cap')return String(r.chapter||'')===m[2];
if(m[1]==='ano')return String(r.year||'')===m[2];
if(m[1]==='personagem')return norm(r.chars||'').indexOf(m[2])>-1;
if(m[1]==='arco')return norm(r.arc||'').indexOf(m[2])>-1;
if(m[1]==='genero')return norm((r.genre||'')+' '+(r.tags||'')).indexOf(m[2])>-1;
return (sm[r.id]||'nenhum')===m[2]})})
.sort(function(a,b){return a.title.localeCompare(b.title,undefined,{sensitivity:'base'})||ord(a,b)});
if(!hit.length){box.appendChild(el('p','sub',q?'Nada encontrado para essa busca.':'A biblioteca está vazia.'));return}
rows(box,hit,true,renderSea)}
var qt=0;$('q').oninput=function(){clearTimeout(qt);qt=setTimeout(function(){folder=null;renderLib()},150)};
var NATIVE=!!(window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.App);
var pages=[],cur=0,cache={},rid='',hp=false,pgBusy=false,curRec=null,nextRec=null,nuT=0,nuCd=0,nuOffFor='',curTrailId='';
window.__hqReaderState=function(){var st=spreadOn()&&!gm?(cur===0?1:2):1;return{currentIndex:cur,totalPages:pages.length,rtl:!!S.rtl,canPrev:cur>0,canNext:pages.length>0&&cur+st<pages.length,counterText:pages.length?cntText(cur):''}};
window.__hqGoToPage=function(i){if(gm)step(i>cur?1:-1);else{var d=i-cur;if(d)turnPage(d)}};
function navRender(){if(window.HQNav)window.HQNav.render()}
function pos(set){try{if(set!=null)localStorage.setItem('hq:pos:'+rid,set);else return parseInt(localStorage.getItem('hq:pos:'+rid),10)}catch(e){}}
function dropCache(keep){Object.keys(cache).forEach(function(k){if(keep==null||Math.abs(k-keep)>3){var p=cache[k];delete cache[k];p.then(function(u){URL.revokeObjectURL(u)},function(){})}})}
var rdOpenAt=0,rdOpenId='';
async function openReader(r,trailId){
if(rdOpenId===r.id&&Date.now()-rdOpenAt<900)return;
rdOpenId=r.id;rdOpenAt=Date.now();rid=r.id;curRec=r;nextRec=null;curTrailId=trailId||'';hideNextUp(false);
try{localStorage.setItem('hq:last',r.id);localStorage.setItem('hq:at:'+r.id,String(Date.now()));
var h=contHide().filter(function(x){return x!==r.id});localStorage.setItem('hq:contHide',JSON.stringify(h))}catch(e){}
all().then(function(recs){var map=recMapOf(recs);
if(curTrailId){var t=trailById(curTrailId),idx=t?t.items.map(function(e){return e.id}).indexOf(r.id):-1;
if(t&&idx>=0){var nx=trailNext(t,map,stMap(),idx+1,true);nextRec=nx?nx.rec:null;
$('rdt').textContent=label(r,true)+' · '+t.name+' · '+(idx+1)+' de '+t.items.length;return}
curTrailId=''}
var sib=recs.filter(function(x){return norm(x.title)===norm(r.title)}).sort(ord);
var i=sib.map(function(x){return x.id}).indexOf(r.id);nextRec=i>=0&&i+1<sib.length?sib[i+1]:null;
if(r.arc){var arcList=recs.filter(function(x){return norm(x.arc)===norm(r.arc)})
.sort(function(a,b){return num(a.arcNum)-num(b.arcNum)||ord(a,b)});
var ai=arcList.map(function(x){return x.id}).indexOf(r.id);
if(ai>=0&&ai+1<arcList.length)nextRec=arcList[ai+1]}}).catch(function(){});if(stOf(r.id)==='nenhum')stSet(r.id,'lendo');wake(true);resetZoom();pages=[];cur=0;navRender();$('rd').classList.add('on');document.body.style.overflow='hidden';$('rdt').textContent=label(r,true);$('msg').textContent='Abrindo…';$('msg').hidden=false;$('pic').hidden=true;$('pic2').hidden=true;dropCache();
if(!hp&&!NATIVE){try{history.pushState({hq:1},'');hp=true}catch(e){}}
try{pages=await pagesOf(await r.blob.arrayBuffer());$('sl').max=pages.length;var p=pos();await go(isNaN(p)?0:Math.min(p,pages.length-1));tip()}catch(err){$('msg').textContent=err.message;navRender()}}
function tip(){try{if(localStorage.getItem('hq:tip'))return;localStorage.setItem('hq:tip','1')}catch(e){}toast('Pinça ou toque duplo = zoom · segure o dedo = lupa')}
function load(i){if(i<0||i>=pages.length)return Promise.resolve(null);if(!cache[i])cache[i]=pages[i].get().then(function(b){return toData(b,pages[i].name)});return cache[i]}
function preload(i){if(i<0||i>=pages.length)return;load(i).then(function(u){if(u){var im=new Image();im.src=u}},function(){})}
function spreadOn(){return innerWidth>innerHeight&&pages.length>1&&!gm}
function pairStart(i){return i<=0?0:(i%2?i:i-1)}
function secondIdx(i){return spreadOn()&&i>0&&i+1<pages.length?i+1:-1}
function cntText(i){var s=secondIdx(i);return s>0?(i+1)+'–'+(s+1)+' de '+pages.length:(i+1)+' de '+pages.length}
function hideNextUp(cancel){clearTimeout(nuT);clearInterval(nuCd);nuT=0;var n=$('nextUp');if(n)n.style.display='none';if(cancel)nuOffFor=rid}
function openNext(){var n=nextRec;hideNextUp(false);if(!n)return;
if(stOf(n.id)==='lido'){try{localStorage.removeItem('hq:pos:'+n.id);localStorage.removeItem('hq:fi:'+n.id)}catch(e){}stSet(n.id,'lendo')}
openReader(n,curTrailId)}
function showNextUp(){if(!nextRec||nuOffFor===rid||!$('rd').classList.contains('on'))return;
if($('nextUp').style.display==='flex')return;
$('nuCover').src=nextRec.cover||'';$('nuCover').style.display=nextRec.cover?'':'none';
$('nuKind').textContent=curTrailId?'Próxima na trilha':'Próxima edição';
$('nuTitle').textContent=label(nextRec,true);$('nextUp').style.display='flex';
var left=5;$('nuGo').textContent='Ler agora ('+left+')';
clearInterval(nuCd);nuCd=setInterval(function(){left--;if(left<=0){openNext()}
else $('nuGo').textContent='Ler agora ('+left+')'},1000)}
$('nuGo').onclick=openNext;
$('nuNo').onclick=function(){hideNextUp(true)};
async function go(i){if(i<0||i>=pages.length)return;clearTr();if(spreadOn())i=pairStart(i);var _prevCur=cur;cur=i;pgBusy=true;pgT=Date.now();FL=[];pos(i);if(i!==_prevCur)logPage();$('sl').value=i+1;$('cnt').textContent=cntText(i);navRender();
var s2=secondIdx(i);if((i===pages.length-1||s2===pages.length-1)&&stOf(rid)!=='desistido')stSet(rid,'lido');
var shown=false,mt=setTimeout(function(){if(cur===i&&!shown){$('msg').hidden=false;$('msg').textContent='Carregando página…'}},180);
try{
var d=await load(i),d2=s2>0?await load(s2):null;if(cur!==i)return;shown=true;clearTimeout(mt);
$('pic').src=d;$('pic').hidden=false;$('msg').hidden=true;
clearTimeout(nuT);var endI=secondIdx(i)>0?secondIdx(i):i;if(endI>=pages.length-1&&!gm){nuT=setTimeout(showNextUp,2500)}else hideNextUp(false);
var sp=$('spread');sp.classList.toggle('duo',!!d2);sp.classList.toggle('solo',!d2&&spreadOn());sp.classList.toggle('rtl',!!S.rtl);
if(d2){$('pic2').src=d2;$('pic2').hidden=false}else $('pic2').hidden=true;
$('rd').scrollTop=0;
if(Z.on){try{await $('pic').decode()}catch(e){}if(cur===i){if(gm)rebase(d);else dropZoom()}}
if(gm){try{await $('pic').decode()}catch(e){}if(cur===i)guideStart()}
}finally{if(cur===i)pgBusy=false;clearTimeout(mt)}
dropCache(i);preload(i+1);preload(i+2);preload(i+3);preload(i-1)}
var rzT=0,rzT2=0;function onResize(){clearTimeout(rzT);clearTimeout(rzT2);
var act=function(){if(!$('rd').classList.contains('on')||!pages.length)return;
if(gm){if(fi>=0)showFocus();else overview()}else{if(Z.on)dropZoom();go(cur)}};
rzT=setTimeout(act,200);rzT2=setTimeout(act,700)}
addEventListener('resize',onResize);addEventListener('orientationchange',onResize);
/* ---------- tradução (protótipo online: OCR Tesseract.js + MyMemory) ---------- */
var trCache={},trBusy=false,trLang='en-pt';try{trLang=localStorage.getItem('hq:trlang')||'en-pt'}catch(e){}
if(trLang.indexOf('-')<0)trLang=trLang+'-pt';
function clearTr(){var o=$('trover');if(o)o.textContent='';trItems=null;var sb=$('trsub');if(sb)sb.style.display='none';var b=$('trbtn');if(b&&!trBusy)b.textContent='🌐 Traduzir'}
function loadTess(){return new Promise(function(res,rej){if(window.Tesseract)return res();
var sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
sc.onload=function(){res()};sc.onerror=function(){rej(new Error('sem internet para baixar o OCR'))};document.head.appendChild(sc)})}
async function trText(txt,src,dst){var q=txt.slice(0,450);
var u='https://api.mymemory.translated.net/get?q='+encodeURIComponent(q)+'&langpair='+src+'|'+dst;
var r=await fetch(u);var d=await r.json();
if(d&&d.responseData&&d.responseData.translatedText&&!/QUERY LENGTH|INVALID|MYMEMORY WARNING/i.test(d.responseData.translatedText))
return d.responseData.translatedText;
return txt}
function fitFont(d,w,h){var lo=8,hi=Math.min(22,Math.max(9,w/8)),best=8;
for(var k=0;k<6;k++){var mid=(lo+hi)/2;d.style.fontSize=mid+'px';
if(d.offsetHeight<=h+2&&d.scrollWidth<=w+2){best=mid;lo=mid}else hi=mid}
d.style.fontSize=best+'px'}
var trPair='en-pt',trSel=null,trItems=null;
function trSub(txt){var d=$('trsub');if(!d){d=el('div');d.id='trsub';
d.onclick=function(){d.style.display='none'};document.body.appendChild(d)}
if(txt==null){d.style.display='none';return}
d.textContent=txt;d.style.display='block'}
async function ocrCrop(it,lang){
try{var pic=$('pic'),tess={en:'eng',ja:'jpn',es:'spa',pt:'por'}[lang]||'eng';
if(!window.__trWorker||window.__trTess!==tess)return null;
var pad=10,x0=Math.max(0,it.x0-pad),y0=Math.max(0,it.y0-pad);
var w=Math.min(pic.naturalWidth,it.x1+pad)-x0,h=Math.min(pic.naturalHeight,it.y1+pad)-y0;
if(w<20||h<15)return null;
var sc=Math.max(1,Math.min(3,900/w));
var cv=document.createElement('canvas');cv.width=Math.round(w*sc);cv.height=Math.round(h*sc);
var ctx=cv.getContext('2d',{willReadFrequently:true});
ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);
ctx.drawImage(pic,x0,y0,w,h,0,0,cv.width,cv.height);
var im=ctx.getImageData(0,0,cv.width,cv.height),d=im.data,sum=0;
for(var i=0;i<d.length;i+=4){var g=d[i]*.299+d[i+1]*.587+d[i+2]*.114;sum+=g;d[i]=d[i+1]=d[i+2]=g}
var avg=sum/(d.length/4);
if(avg<110)for(var j=0;j<d.length;j+=4){d[j]=d[j+1]=d[j+2]=255-d[j]}
ctx.putImageData(im,0,0);
var blob=await new Promise(function(r){cv.toBlob(r,'image/png')});
var out=await window.__trWorker.recognize(blob);
var txt=(out.data.text||'').replace(/\s+/g,' ').trim();
return txt.length>3?txt:null}catch(e){return null}}
function drawTr(items){var o=$('trover'),pic=$('pic');trItems=items;
if(!o){o=document.createElement('div');o.id='trover'}
var host=(typeof Z!=='undefined'&&Z.on)?$('zh'):$('stage');
if(host&&o.parentNode!==host)host.appendChild(o);
o.textContent='';if(!pic.naturalWidth)return;
var inZoom=host&&host.id==='zh';
var sx=(inZoom?Z.bw:pic.clientWidth)/pic.naturalWidth,sy=(inZoom?Z.bh:pic.clientHeight)/pic.naturalHeight;
var ox=inZoom?0:pic.offsetLeft,oy=inZoom?0:pic.offsetTop;
items.forEach(function(it){var d=el('div','trhot');
var w=Math.max(44,(it.x1-it.x0)*sx),h=Math.max(36,(it.y1-it.y0)*sy);
d.style.left=(ox+it.x0*sx)+'px';d.style.top=(oy+it.y0*sy)+'px';
d.style.width=w+'px';d.style.height=h+'px';
d.onclick=async function(ev){ev.stopPropagation();
o.querySelectorAll('.trhot').forEach(function(x){x.classList.remove('sel')});
d.classList.add('sel');
if(it.t){trSub(it.t);return}
trSub('…');
try{var p=trPair.split('-');var ct=await ocrCrop(it,p[0]);if(ct&&ct.length>it.orig.length*.7)it.orig=ct;it.t=await trText(it.orig,p[0],p[1]);trSub(it.t)}
catch(e){trSub('Não consegui traduzir este balão')}};
o.appendChild(d)});
}
function wordsOf(data){var ws=[];
function add(w,blk){if(w&&w.text&&w.bbox&&/[\p{L}\p{N}]/u.test(w.text)&&(w.confidence==null||w.confidence>40))
ws.push({t:w.text.trim(),x0:w.bbox.x0,y0:w.bbox.y0,x1:w.bbox.x1,y1:w.bbox.y1,c:w.confidence,blk:blk||0})}
if(data&&data.words)data.words.forEach(add);
if(data&&data.blocks&&data.blocks.length){ws=[];data.blocks.forEach(function(b,bi){(b.paragraphs||[]).forEach(function(p){
(p.lines||[]).forEach(function(l){(l.words||[]).forEach(function(w){add(w,bi)})})})})}
return ws}
function groupBalloons(ws,lang,pageW,pageH){if(!ws.length)return[];
var vert=lang==='ja';
/* linhas (ou colunas no japonês) */
var lines=[];
ws.slice().sort(function(a,b){return vert?(b.x1-a.x1)||(a.y0-b.y0):(a.y0-b.y0)||(a.x0-b.x0)}).forEach(function(w){
var best=null;
lines.forEach(function(L){var ok=L.blk===w.blk&&(vert?
Math.abs((w.x0+w.x1)/2-(L.x0+L.x1)/2)<Math.max(w.x1-w.x0,L.x1-L.x0)*.7:
Math.abs((w.y0+w.y1)/2-(L.y0+L.y1)/2)<Math.max(w.y1-w.y0,L.y1-L.y0)*.7&&
Math.max(w.x0-L.x1,L.x0-w.x1)<Math.max(w.y1-w.y0,L.y1-L.y0)*2.6);
if(ok&&!best)best=L});
if(!best){best={words:[],x0:w.x0,y0:w.y0,x1:w.x1,y1:w.y1,blk:w.blk};lines.push(best)}
best.words.push(w);best.x0=Math.min(best.x0,w.x0);best.y0=Math.min(best.y0,w.y0);
best.x1=Math.max(best.x1,w.x1);best.y1=Math.max(best.y1,w.y1)});
lines.forEach(function(L){L.words.sort(function(a,b){return vert?a.y0-b.y0:a.x0-b.x0});
L.text=L.words.map(function(w){return w.t}).join(vert?'':' ')});
lines.sort(function(a,b){return vert?(b.x1-a.x1)||(a.y0-b.y0):(a.y0-b.y0)||(a.x0-b.x0)});
/* agrupa linhas próximas em balões */
var balloons=[];
lines.forEach(function(L){var best=null;
balloons.forEach(function(B){if(B.blk!==L.blk)return;var lh=Math.max(L.y1-L.y0,B.lineH);
var near=vert?(B.x0-L.x1<lh*2.2&&L.x0-B.x1<lh*2.2&&Math.min(B.y1,L.y1)>Math.max(B.y0,L.y0)-lh):
(B.lines.length<7&&L.y0-B.y1<lh*1.1&&L.y0>=B.y0-lh&&
Math.max(B.y1,L.y1)-Math.min(B.y0,L.y0)<pageH*.20&&
Math.max(B.x1,L.x1)-Math.min(B.x0,L.x0)<pageW*.72&&
(Math.min(B.x1,L.x1)-Math.max(B.x0,L.x0)>0));
if(near&&!best)best=B});
if(!best){best={lines:[],x0:L.x0,y0:L.y0,x1:L.x1,y1:L.y1,lineH:L.y1-L.y0,blk:L.blk};balloons.push(best)}
best.lines.push(L);best.x0=Math.min(best.x0,L.x0);best.y0=Math.min(best.y0,L.y0);
best.x1=Math.max(best.x1,L.x1);best.y1=Math.max(best.y1,L.y1);
best.lineH=Math.max(best.lineH,L.y1-L.y0)});
balloons.forEach(function(B){B.text=B.lines.map(function(L){return L.text}).join(vert?'':' ')});
return balloons.filter(function(B){return B.text.trim().length>=3})}
var ortP=null,segSess=null;
function loadOrt(){if(window.ort)return Promise.resolve();
if(ortP)return ortP;
ortP=new Promise(function(res,rej){var sc=document.createElement('script');
sc.src='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/ort.min.js';
sc.onload=res;sc.onerror=rej;document.head.appendChild(sc)});return ortP}
async function segBoxes(blob){
try{
await loadOrt();
if(!segSess){ort.env.wasm.wasmPaths='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/';
segSess=await ort.InferenceSession.create(
'https://huggingface.co/mednasserallah/manga109-segmentation-bubble-onnx/resolve/main/manga109_segmentation_bubble_1024.onnx',
{executionProviders:['wasm']})}
var bmp=$('pic'),S=1024;
var sc=Math.min(S/bmp.naturalWidth,S/bmp.naturalHeight),dw=Math.round(bmp.naturalWidth*sc),dh=Math.round(bmp.naturalHeight*sc);
var ox=(S-dw)/2,oy=(S-dh)/2;
var cv=document.createElement('canvas');cv.width=S;cv.height=S;
var ctx=cv.getContext('2d',{willReadFrequently:true});
ctx.fillStyle='#727272';ctx.fillRect(0,0,S,S);ctx.filter='grayscale(1)';ctx.drawImage(bmp,ox,oy,dw,dh);
var d=ctx.getImageData(0,0,S,S).data,arr=new Float32Array(3*S*S);
for(var i=0;i<S*S;i++){var g=d[i*4]/255;arr[i]=g;arr[S*S+i]=g;arr[2*S*S+i]=g}
var out=await segSess.run({images:new ort.Tensor('float32',arr,[1,3,S,S])});
var o=out[Object.keys(out)[0]],data=o.data,n=o.dims[2];
var cands=[];
for(var j=0;j<n;j++){var score=data[4*n+j];if(score<.35)continue;
var cx=data[j],cy=data[n+j],w=data[2*n+j],h=data[3*n+j];
cands.push({x0:(cx-w/2-ox)/sc,y0:(cy-h/2-oy)/sc,x1:(cx+w/2-ox)/sc,y1:(cy+h/2-oy)/sc,s:score})}
cands.sort(function(a,b){return b.s-a.s});
var keep=[];
cands.forEach(function(c){var dup=keep.some(function(k){
var ix=Math.max(0,Math.min(c.x1,k.x1)-Math.max(c.x0,k.x0));
var iy=Math.max(0,Math.min(c.y1,k.y1)-Math.max(c.y0,k.y0));
var inter=ix*iy,uni=(c.x1-c.x0)*(c.y1-c.y0)+(k.x1-k.x0)*(k.y1-k.y0)-inter;
return uni>0&&inter/uni>.45});
if(!dup)keep.push(c)});
return keep.length?keep:null;
}catch(e){console.error(e);return null}}
function balloonsBySeg(ws,lang,boxes,nw,nh){
var groups=groupBalloons(ws,lang,nw,nh);
if(!groups.length)return null;
function words(B){var a=[];B.lines.forEach(function(L){a=a.concat(L.words)});return a}
function boxOf(w){if(!boxes)return null;var cx=(w.x0+w.x1)/2,cy=(w.y0+w.y1)/2,best=null,ba=1e18;
boxes.forEach(function(b){if(cx>=b.x0&&cx<=b.x1&&cy>=b.y0&&cy<=b.y1){var a=(b.x1-b.x0)*(b.y1-b.y0);if(a<ba){ba=a;best=b}}});return best}
function iou(a,b){var ix=Math.max(0,Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0)),iy=Math.max(0,Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0)),i=ix*iy,u=(a.x1-a.x0)*(a.y1-a.y0)+(b.x1-b.x0)*(b.y1-b.y0)-i;return u>0?i/u:0}
/* separa baloes fundidos: por caixas distintas da segmentacao ou por coluna (gutter) */
var split=[];
groups.forEach(function(B){
var wds=words(B),byBox={},order=[];
wds.forEach(function(w){var b=boxOf(w);w._b=b;if(b){var k=boxes.indexOf(b);if(!byBox[k]){byBox[k]=[];order.push(k)}byBox[k].push(w)}});
var big=order.filter(function(k){return byBox[k].length>=2}),did=false;
if(big.length>=2&&iou(boxes[big[0]],boxes[big[1]])<.3){
wds.forEach(function(w){if(!w._b||big.indexOf(boxes.indexOf(w._b))<0){
var cx=(w.x0+w.x1)/2,cy=(w.y0+w.y1)/2,bk=big[0],bd=1e18;
big.forEach(function(k){var b=boxes[k],d=Math.abs(cx-(b.x0+b.x1)/2)+Math.abs(cy-(b.y0+b.y1)/2);if(d<bd){bd=d;bk=k}});
byBox[bk].push(w)}});
big.forEach(function(k){groupBalloons(byBox[k],lang,nw,nh).forEach(function(g){g._box=boxes[k];split.push(g)})});did=true}
if(!did){
var sorted=wds.slice().sort(function(a,b){return a.x0-b.x0}),maxX=-1,gapAt=null,gapW=0;
sorted.forEach(function(w){if(maxX>=0&&w.x0>maxX&&w.x0-maxX>gapW){gapW=w.x0-maxX;gapAt=(w.x0+maxX)/2}maxX=Math.max(maxX,w.x1)});
var lh=B.lineH||20;
if(gapAt&&gapW>lh*.7){
var left=wds.filter(function(w){return (w.x0+w.x1)/2<gapAt}),right=wds.filter(function(w){return (w.x0+w.x1)/2>=gapAt});
if(left.length>=3&&right.length>=3){
var yl=[Math.min.apply(null,left.map(function(w){return w.y0})),Math.max.apply(null,left.map(function(w){return w.y1}))];
var yr=[Math.min.apply(null,right.map(function(w){return w.y0})),Math.max.apply(null,right.map(function(w){return w.y1}))];
if(Math.min(yl[1],yr[1])-Math.max(yl[0],yr[0])>lh){
groupBalloons(left,lang,nw,nh).concat(groupBalloons(right,lang,nw,nh)).forEach(function(g){split.push(g)});did=true}}}}
if(!did)split.push(B)});
/* filtra ruido da arte sem sumir balao: dentro de caixa da segmentacao OU texto consistente */
var kept=split.filter(function(B){
var wds=words(B),txt=B.text.replace(/[^\p{L}\p{N}]/gu,'');
var vow=(txt.match(/[aeiouáéíóúâêôãõàü]/gi)||[]).length;
var conf=wds.reduce(function(s2,w){return s2+(w.c==null?70:w.c)},0)/Math.max(1,wds.length);
if((B._box||wds.some(function(w){return boxOf(w)}))&&txt.length>=3)return true;
if(lang==='ja')return txt.length>=3&&conf>=55;
if(wds.length>=2&&txt.length>=8&&vow/txt.length>=.16&&conf>=50)return true;
if(wds.length>=2&&txt.length>=5&&vow/txt.length>=.3&&conf>=60)return true;
return wds.length===1&&txt.length>=4&&vow>=1&&conf>=55});
/* expande ate a caixa da segmentacao, salvo se ela abriga outro balao (fundiria de novo) */
var out=kept.map(function(B){
var cx=(B.x0+B.x1)/2,cy=(B.y0+B.y1)/2,best=B._box||null;
if(!best&&boxes){var ba=1e18;boxes.forEach(function(b){if(cx>=b.x0&&cx<=b.x1&&cy>=b.y0&&cy<=b.y1){var a=(b.x1-b.x0)*(b.y1-b.y0);if(a<ba){ba=a;best=b}}})}
var shared=best&&kept.some(function(o){return o!==B&&(o.x0+o.x1)/2>=best.x0&&(o.x0+o.x1)/2<=best.x1&&(o.y0+o.y1)/2>=best.y0&&(o.y0+o.y1)/2<=best.y1});
if(best&&!shared)return{x0:Math.max(0,Math.min(B.x0,best.x0)),y0:Math.max(0,Math.min(B.y0,best.y0)),
x1:Math.min(nw,Math.max(B.x1,best.x1)),y1:Math.min(nh,Math.max(B.y1,best.y1)),text:B.text,lines:B.lines};
var pad=(B.lineH||16)*.45;
return{x0:Math.max(0,B.x0-pad),y0:Math.max(0,B.y0-pad),x1:Math.min(nw,B.x1+pad),y1:Math.min(nh,B.y1+pad),text:B.text,lines:B.lines}});
/* dedupe contornos sobrepostos, fica o texto maior */
out.sort(function(a,b){return b.text.length-a.text.length});
var ded=[];out.forEach(function(o){if(!ded.some(function(d){return iou(o,d)>.55}))ded.push(o)});
ded.sort(function(a,b){return(a.y0-b.y0)||(a.x0-b.x0)});
return ded.length?ded:null}
async function translatePage(pair){if(trBusy)return;var lang=pair.split('-')[0],dst=pair.split('-')[1];
if(gm||spreadOn()){toast('Desligue Quadros e vire em pé');return}
var key='v11:'+rid+':'+cur+':'+pair;
if(trCache[key]){trPair=pair;drawTr(trCache[key]);$('trbtn').textContent='🌐 Original';return}
trBusy=true;var btn=$('trbtn');btn.textContent='🌐 Lendo…';
try{await loadTess();
var tess={en:'eng',ja:'jpn',es:'spa',pt:'por'}[lang]||'eng';
var worker=await Tesseract.createWorker(tess,1,{workerPath:'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js',corePath:'https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.1',langPath:'https://cdn.jsdelivr.net/npm/@tesseract.js-data/'+tess+'@1.0.0/4.0.0_best_int'});
var blob=await pages[cur].get();
var pic=$('pic'),cv=document.createElement('canvas');
cv.width=pic.naturalWidth*2;cv.height=pic.naturalHeight*2;
var cx2=cv.getContext('2d');cx2.filter='grayscale(1)';cx2.drawImage(pic,0,0,cv.width,cv.height);
var ob=await new Promise(function(r){cv.toBlob(r,'image/png')});
var out=await worker.recognize(ob||blob,{},{blocks:true});
window.__trWorker=worker;window.__trTess=tess;
var ws=wordsOf(out.data);ws.forEach(function(w){w.x0/=2;w.y0/=2;w.x1/=2;w.y1/=2});
try{var panels=analyze2($('pic')),NW=$('pic').naturalWidth,NH=$('pic').naturalHeight;
if(panels&&panels.length>1)ws.forEach(function(w){var cx=(w.x0+w.x1)/2/NW,cy=(w.y0+w.y1)/2/NH,best=-1,bd=9;
panels.forEach(function(p,pi){var r=p.r;if(cx>=r[0]-.02&&cx<=r[0]+r[2]+.02&&cy>=r[1]-.02&&cy<=r[1]+r[3]+.02){var d=Math.abs(cx-r[0]-r[2]/2)+Math.abs(cy-r[1]-r[3]/2);if(d<bd){bd=d;best=pi}}});
if(best>=0)w.blk=1000+best})}catch(e){}
btn.textContent='🌐 Segmentando…';
var boxes=await segBoxes(blob);
var balloons=balloonsBySeg(ws,lang,boxes,$('pic').naturalWidth||1000,$('pic').naturalHeight||1500);
if(!balloons)balloons=groupBalloons(ws,lang,$('pic').naturalWidth||1000,$('pic').naturalHeight||1500);
if(!balloons.length){toast('Sem texto reconhecido');return}
trPair=pair;var items=[];
balloons.forEach(function(b){
items.push({x0:b.x0,y0:b.y0,x1:b.x1,y1:b.y1,orig:b.text.replace(/\s+/g,' ').trim(),t:null})})
trCache[key]=items;drawTr(items);btn.textContent='🌐 Original';
toast(items.length+' balões mapeados — toque num deles');
}catch(e){toast('Tradução falhou: '+(e&&e.message||e))}
finally{trBusy=false;if(btn.textContent.indexOf('Original')<0)btn.textContent='🌐 Traduzir'}}
$('trbtn').onclick=function(){if(trBusy)return;
if($('trover')&&$('trover').children.length){clearTr();return}
var langs=[['en-pt','Inglês → Português'],['es-pt','Espanhol → Português'],['ja-pt','Japonês → Português'],['pt-en','Português → Inglês'],['pt-es','Português → Espanhol'],['pt-ja','Português → Japonês']];
openMenu('Traduzir página',langs.map(function(l){return{label:(trLang===l[0]?'✓ ':'')+l[1],
sub:l[0]==='en-pt'?'Na primeira vez baixa o leitor de texto (uns 5 MB)':null,
fn:function(){trLang=l[0];try{localStorage.setItem('hq:trlang',l[0])}catch(e){}translatePage(l[0])}}}))};
function closeReader(fromPop){clearTr();hideNextUp(false);try{wake(false);resetZoom()}catch(e){}autoBk();$('rd').classList.remove('on');document.body.style.overflow='';dropCache();pages=[];cur=0;curRec=null;nextRec=null;curTrailId='';navRender();if(curTab==='home')renderHome();if(curTab==='lib')renderLib();if(!fromPop&&hp){hp=false;try{history.back()}catch(e){}}}
$('rdx').onclick=function(){closeReader(false)};
$('next').onclick=function(){advance(1)};$('prev').onclick=function(){advance(-1)};
var zoneT=0,noClick=0;
function turn(d){if(Date.now()-noClick<500)return;clearTimeout(zoneT);zoneT=setTimeout(function(){zoneT=0;advance(d)},240)}
$('zr').onclick=function(){turn(S.rtl?-1:1)};$('zl').onclick=function(){turn(S.rtl?1:-1)};
$('sl').oninput=function(){go(parseInt(this.value,10)-1)};
addEventListener('keydown',function(e){if(!$('rd').classList.contains('on'))return;if(e.key==='Escape'){if(Z.on)exitZoom();else closeReader(false);return}if(window.HQNav)return;if(e.key==='ArrowRight'){e.preventDefault();advance(S.rtl?-1:1)}if(e.key==='ArrowLeft'){e.preventDefault();advance(S.rtl?1:-1)}});
addEventListener('popstate',function(){hp=false;if(!$('rd').classList.contains('on'))return;if(Z.on){exitZoom();try{history.pushState({hq:1},'');hp=true}catch(e){}}else closeReader(true)});
var rd=$('rd'),zv=$('zv'),zp=$('zpic'),zh=$('zh'),lens=$('lens');
var Z={on:false,s:1,x:0,y:0,bw:0,bh:0,vl:0,vt:0,vw:0,vh:0},G=null,lastTap=null,lensOn=false,lensT=0;
function box(){var h=$('rdh').getBoundingClientRect(),f=$('rdf').getBoundingClientRect();
zv.style.top=h.bottom+'px';zv.style.bottom=Math.max(0,innerHeight-f.top)+'px';
Z.vl=0;Z.vt=h.bottom;Z.vw=innerWidth;Z.vh=Math.max(50,f.top-h.bottom)}
function mid(t){var a=t[0],b=t[1];return b?{x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}:{x:a.clientX,y:a.clientY,d:0}}
function syncGeom(){box();var pic=$('pic');
if(pic.naturalWidth>0&&Z.vw>0){Z.bw=Z.vw;Z.bh=Z.vw*pic.naturalHeight/pic.naturalWidth;zp.style.width=Z.bw+'px';zp.style.height=Z.bh+'px'}}
function draw(a){if(!a)$('zb').style.display='none';zp.classList.toggle('a',!!a);var tr='translate('+Z.x+'px,'+Z.y+'px) scale('+Z.s+')';zp.style.transform=tr;zh.classList.toggle('a',!!a);zh.style.width=Z.bw+'px';zh.style.height=Z.bh+'px';zh.style.transform=tr;zh.style.setProperty('--s',Z.s);$('zbtn').textContent=Z.on?'🔍 '+(Math.round(Z.s*10)/10)+'×':'🔍'}
function clampZ(){var cw=Z.bw*Z.s,ch=Z.bh*Z.s;Z.x=cw<=Z.vw?(Z.vw-cw)/2:Math.min(0,Math.max(Z.vw-cw,Z.x));Z.y=ch<=Z.vh?(Z.vh-ch)/2:Math.min(0,Math.max(Z.vh-ch,Z.y))}
function zoomAt(ns,fx,fy){var px=fx-Z.vl,py=fy-Z.vt,k=ns/Z.s;Z.x=px-(px-Z.x)*k;Z.y=py-(py-Z.y)*k;Z.s=ns}
function enterZoom(s,fx,fy){
var pic=$('pic');if(Z.on||pic.hidden||!pages.length)return;
var r=pic.getBoundingClientRect();zv.classList.add('on');rd.style.overflow='hidden';
zp.src=pic.src;Z.on=true;syncGeom();if(trItems)drawTr(trItems);Z.s=1;Z.x=0;Z.y=r.top-Z.vt;clampZ();draw(false);
if(s>1){zp.offsetWidth;zoomAt(s,fx,fy);clampZ();draw(true)}}
function exitZoom(){
if(!Z.on)return;
var v=Math.max(0,Math.min(1,(Z.vh/2-Z.y)/(Z.bh*Z.s)));
Z.on=false;Z.s=1;zv.classList.remove('on');rd.style.overflow='';draw(false);if(trItems)drawTr(trItems);
var r=$('pic').getBoundingClientRect();rd.scrollTop+=r.top+v*r.height-(Z.vt+Z.vh/2)}
function dropZoom(){Z.on=false;Z.s=1;zv.classList.remove('on');rd.style.overflow='';draw(false)}
function resetZoom(){gm=0;FL=[];fi=-1;AN={};glabel();zh.textContent='';Z.on=false;Z.s=1;zv.classList.remove('on');rd.style.overflow='';endLens();G=null;clearTimeout(lensT);clearTimeout(zoneT);$('zbtn').textContent='🔍 Zoom'}
function rebase(d){zp.src=d;syncGeom();Z.s=1;Z.x=0;Z.y=0;clampZ();draw(false)}
function toggleZoom(x,y){if(Z.on&&Z.s>1.3)exitZoom();else if(Z.on){zoomAt(2.5,x,y);clampZ();draw(true)}else enterZoom(2.5,x,y)}
function ctr(){var h=$('rdh').getBoundingClientRect(),f=$('rdf').getBoundingClientRect();return{x:innerWidth/2,y:(h.bottom+f.top)/2}}
$('zbtn').onclick=function(){var c=ctr();
if(!Z.on)enterZoom(2,c.x,c.y);
else if(Z.s<2.5){zoomAt(3,c.x,c.y);clampZ();draw(true)}
else exitZoom()};
function lensShow(x,y){
lensOn=true;var src=Z.on?zp:$('pic'),r=src.getBoundingClientRect(),K=Z.on?Math.max(1.4,Math.min(2.5,7/Z.s)):2.5,L=160,h=L/2;
if(x<r.left||x>r.right||y<r.top||y>r.bottom){lens.style.display='none';return}
lens.style.display='block';lens.style.backgroundImage='url("'+$('pic').src+'")';
lens.style.backgroundSize=(r.width*K)+'px '+(r.height*K)+'px';
lens.style.backgroundPosition=(h-(x-r.left)*K)+'px '+(h-(y-r.top)*K)+'px';
var ly=y-L-30;if(ly<8)ly=y+40;
lens.style.left=Math.max(8,Math.min(innerWidth-L-8,x-h))+'px';lens.style.top=ly+'px'}
function endLens(){lensOn=false;lens.style.display='none'}
rd.addEventListener('contextmenu',function(e){e.preventDefault()});
rd.addEventListener('touchstart',function(e){
if(!rd.classList.contains('on'))return;if(e.target.closest('#rdh,#rdf')){G=null;clearTimeout(lensT);return}
var t=e.touches;clearTimeout(lensT);
if(e.target.closest&&e.target.closest('#nextUp')){G=null;return}
if(t.length>=2){
endLens();if(!Z.on){var m0=mid(t);enterZoom(1,m0.x,m0.y);if(!Z.on){G=null;return}}
var m=mid(t);G={m:'p',d0:m.d||1,s0:Z.s,px:(m.x-Z.vl-Z.x)/Z.s,py:(m.y-Z.vt-Z.y)/Z.s};e.preventDefault();return}
var p=t[0];G={m:'1',x:p.clientX,y:p.clientY,sx:p.clientX,sy:p.clientY,t:Date.now(),mv:false};edges(G);
if(Z.on&&e.cancelable)e.preventDefault();
lensT=setTimeout(function(){if(G&&G.m==='1'&&!G.mv)lensShow(G.x,G.y)},380)
},{passive:false});
rd.addEventListener('touchmove',function(e){
if(!G)return;var t=e.touches;
if(G.m==='p'&&t.length>=2){var m=mid(t),ns=Math.max(.6,Math.min(6,G.s0*m.d/G.d0));Z.s=ns;Z.x=m.x-Z.vl-G.px*ns;Z.y=m.y-Z.vt-G.py*ns;draw(false);if(e.cancelable)e.preventDefault();return}
if(G.m==='1'&&t.length===1){
var p=t[0];
if(lensOn){lensShow(p.clientX,p.clientY);G.x=p.clientX;G.y=p.clientY;if(e.cancelable)e.preventDefault();return}
if(!G.mv&&Math.hypot(p.clientX-G.sx,p.clientY-G.sy)>12){G.mv=true;clearTimeout(lensT)}
if(Z.on){Z.x+=p.clientX-G.x;Z.y+=p.clientY-G.y;clampZ();draw(false);if(e.cancelable)e.preventDefault()}
G.x=p.clientX;G.y=p.clientY}
},{passive:false});
function tend(e){
if(!G||(e.target.closest&&e.target.closest('#rdh,#rdf')))return;var t=e.touches;
if(G.m==='p'){
if(t.length>=2)return;
if(Z.s<1.08&&!gm){exitZoom();G=null;return}
clampZ();draw(true);
G=t.length===1?{m:'1',x:t[0].clientX,y:t[0].clientY,sx:t[0].clientX,sy:t[0].clientY,t:Date.now(),mv:true}:null;
if(e.cancelable)e.preventDefault();return}
clearTimeout(lensT);
if(lensOn){endLens();noClick=Date.now();G=null;if(e.cancelable)e.preventDefault();return}
if(t.length===0&&e.type==='touchend'){
var c=e.changedTouches[0],now=Date.now(),g=G;G=null;
if(!g.mv&&now-g.t<300)tap(c,now,e);
else swipe(g,c.clientX-g.sx,c.clientY-g.sy)}}
rd.addEventListener('touchend',tend,{passive:false});
rd.addEventListener('touchcancel',function(){clearTimeout(lensT);endLens();if(G&&G.m==='p'){if(Z.s<1.08)exitZoom();else{clampZ();draw(true)}}G=null});
var md=null;
zv.addEventListener('mousedown',function(e){md={x:e.clientX,y:e.clientY}});
addEventListener('mousemove',function(e){if(!md||!Z.on)return;Z.x+=e.clientX-md.x;Z.y+=e.clientY-md.y;md={x:e.clientX,y:e.clientY};clampZ();draw(false)});
addEventListener('mouseup',function(){md=null});
zv.addEventListener('wheel',function(e){e.preventDefault();var ns=Math.max(1,Math.min(6,Z.s*(e.deltaY<0?1.15:1/1.15)));zoomAt(ns,e.clientX,e.clientY);clampZ();draw(false)},{passive:false});
zv.addEventListener('dblclick',function(e){if(Date.now()-noClick>600)toggleZoom(e.clientX,e.clientY)});
var gm=0,FL=[],fi=-1,AN={},arr='';
function glabel(){var b=$('gbtn');b.textContent='🎯 Quadros';b.setAttribute('aria-pressed',!!gm);$('gRe').style.display=gm?'':'none'}
function analyze2(img){
var W=800,H=Math.max(50,Math.round(img.naturalHeight*W/img.naturalWidth)),c=document.createElement('canvas');c.width=W;c.height=H;
var cx=c.getContext('2d',{willReadFrequently:true});cx.drawImage(img,0,0,W,H);
var d=cx.getImageData(0,0,W,H).data,N=W*H,g=new Uint8Array(N),i,hs=new Uint32Array(32),hb=new Uint32Array(32);
for(i=0;i<N;i++){g[i]=(d[i*4]*77+d[i*4+1]*150+d[i*4+2]*29)>>8;hs[g[i]>>3]++}
for(i=0;i<W;i++){hb[g[i]>>3]++;hb[g[(H-1)*W+i]>>3]++}
for(i=0;i<H;i++){hb[g[i*W]>>3]++;hb[g[i*W+W-1]>>3]++}
function mode(h,lo,hi){var b=lo;for(var k=lo;k<=hi;k++)if(h[k]>h[b])b=k;return b*8+4}
var refs=[mode(hs,22,31),mode(hs,0,5),mode(hb,0,31)],TOL=32,PR={c:{g:.013,p:.985,mn:.08,a:.04},n:{g:.009,p:.975,mn:.06,a:.025},d:{g:.006,p:.96,mn:.05,a:.015}}[S.gs]||{g:.009,p:.975,mn:.06,a:.025};
function split(r,v){
var n=v?r.w:r.h,m=v?r.h:r.w,gap=Math.max(2,Math.round((v?W:H)*PR.g)),mn=(v?W:H)*PR.mn,bs=[],s=-1,last=-1,k,j,e,px,c0,c1,c2;
for(k=0;k<=n;k++){e=true;
if(k<n){c0=c1=c2=0;for(j=0;j<m;j++){px=v?g[(r.y+j)*W+r.x+k]:g[(r.y+k)*W+r.x+j];if(Math.abs(px-refs[0])<=TOL)c0++;if(Math.abs(px-refs[1])<=TOL)c1++;if(Math.abs(px-refs[2])<=TOL)c2++}
e=Math.max(c0,c1,c2)>=m*PR.p}
if(!e){if(s<0)s=k;last=k}
else if(s>=0&&(k-last>=gap||k===n)){if(last-s+1>=mn)bs.push(v?{x:r.x+s,y:r.y,w:last-s+1,h:r.h}:{x:r.x,y:r.y+s,w:r.w,h:last-s+1});s=-1}}
if(v&&S.rtl)bs.reverse();return bs}
function pan(r,v,f,dp){var bs=split(r,v),o=[];
if(bs.length>1&&dp<6){bs.forEach(function(b){o=o.concat(pan(b,!v,0,dp+1))});return o}
if(bs.length===1)return f<1?pan(bs[0],!v,1,dp):[bs[0]];
return f<1?pan(r,!v,1,dp):[r]}
function hull(P){P.sort(function(a,b){return a[0]-b[0]||a[1]-b[1]});
function cr(o,a,b){return(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])}
var lo=[],up=[],i,p;
for(i=0;i<P.length;i++){p=P[i];while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}
for(i=P.length-1;i>=0;i--){p=P[i];while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}
lo.pop();up.pop();return lo.concat(up)}
function parea(h){var a=0,i,j;for(i=0;i<h.length;i++){j=(i+1)%h.length;a+=h[i][0]*h[j][1]-h[j][0]*h[i][1]}return Math.abs(a)/2}
function simp(h,e){while(h.length>3){var bi=-1,bd=h.length>32?1e9:e,i,a,b,c,d;
for(i=0;i<h.length;i++){a=h[(i+h.length-1)%h.length];b=h[i];c=h[(i+1)%h.length];
d=Math.abs((c[0]-a[0])*(a[1]-b[1])-(a[0]-b[0])*(c[1]-a[1]))/(Math.hypot(c[0]-a[0],c[1]-a[1])||1);if(d<bd){bd=d;bi=i}}
if(bi<0)break;h.splice(bi,1)}return h}
function framed(h){var n=0,c=0,i,k,a,b,L,s2,x,y,o,j,ok;
for(i=0;i<h.length;i++){a=h[i];b=h[(i+1)%h.length];L=Math.hypot(b[0]-a[0],b[1]-a[1]);s2=Math.max(1,Math.round(L/2));
for(k=0;k<s2;k++){x=Math.round(a[0]+(b[0]-a[0])*k/s2);y=Math.round(a[1]+(b[1]-a[1])*k/s2);ok=0;
var FR=Math.max(4,Math.round(W/125));for(o=-FR;o<=FR&&!ok;o++)for(j=-FR;j<=FR&&!ok;j++)if(x+o>=0&&y+j>=0&&x+o<W&&y+j<H&&g[(y+j)*W+x+o]<110)ok=1;
n++;c+=ok}}
return n>0&&c/n>=.55}
function comp(){var B=4,cw=Math.ceil(W/B),ch=Math.ceil(H/B),m=new Uint8Array(cw*ch),x,y,px,out=[],st=[];
for(y=0;y<H;y++)for(x=0;x<W;x++){px=g[y*W+x];if(Math.abs(px-refs[0])>TOL&&Math.abs(px-refs[2])>TOL)m[((y/B)|0)*cw+((x/B)|0)]=1}
for(y=0;y<ch;y++)for(x=0;x<cw;x++){if(m[y*cw+x]!==1)continue;
var x0=x,x1=x,y0=y,y1=y,t,tx,ty,lo=new Int16Array(ch).fill(9999),hi=new Int16Array(ch).fill(-1);m[y*cw+x]=2;st.length=0;st.push(y*cw+x);
while(st.length){t=st.pop();tx=t%cw;ty=(t-tx)/cw;if(tx<x0)x0=tx;if(tx>x1)x1=tx;if(ty<y0)y0=ty;if(ty>y1)y1=ty;if(tx<lo[ty])lo[ty]=tx;if(tx>hi[ty])hi[ty]=tx;
if(tx>0&&m[t-1]===1){m[t-1]=2;st.push(t-1)}if(tx<cw-1&&m[t+1]===1){m[t+1]=2;st.push(t+1)}
if(ty>0&&m[t-cw]===1){m[t-cw]=2;st.push(t-cw)}if(ty<ch-1&&m[t+cw]===1){m[t+cw]=2;st.push(t+cw)}}
var r={x:x0*B,y:y0*B,w:Math.min(W,(x1+1)*B)-x0*B,h:Math.min(H,(y1+1)*B)-y0*B},ar=r.w*r.h;
if(ar<W*H*.03||ar>=W*H*.9)continue;
var pts=[],sp=0,q;for(q=y0;q<=y1;q++)if(hi[q]>=0){pts.push([lo[q]*B,q*B],[lo[q]*B,(q+1)*B],[(hi[q]+1)*B,q*B],[(hi[q]+1)*B,(q+1)*B]);sp+=(hi[q]-lo[q]+1)*B*B}
var h=simp(hull(pts),2.5),ha=parea(h)||1;r.sol=sp/ha;r.h4=h;r.poly=ha/ar>=.92?null:h;out.push(r)}
out.sort(function(a,b){return Math.abs(a.y-b.y)<H*.08?(S.rtl?b.x-a.x:a.x-b.x):a.y-b.y});return out}
var P=pan({x:0,y:0,w:W,h:H},false,0,0).filter(function(r){return r.w*r.h>=W*H*PR.a});
if(P.length<2){var Q=comp().filter(function(r){return r.sol>=.8&&framed(r.h4)});if(Q.length>1)P=Q}
if(!P.length)P=[{x:0,y:0,w:W,h:H}];
P=(function(items){items=items.slice().sort(function(a,b){return a.y-b.y||(S.rtl?b.x-a.x:a.x-b.x)});
var out=[],band=[],bandBottom=0,firstH=0;
function flush(){band.sort(function(a,b){return S.rtl?b.x-a.x:a.x-b.x});out=out.concat(band);band=[]}
items.forEach(function(r){
if(band.length&&r.y<bandBottom-Math.min(r.h,firstH)*.5){band.push(r);bandBottom=Math.max(bandBottom,r.y+r.h)}
else{flush();band=[r];bandBottom=r.y+r.h;firstH=r.h}});
flush();return out})(P);
return P.map(function(r){return{r:[r.x/W,r.y/H,r.w/W,r.h/H],p:r.poly?r.poly.map(function(q){return[Math.min(1,q[0]/W),Math.min(1,q[1]/H)]}):null,b:[]}})}
function anKey(i){return i+(S.rtl?'r':'l')+S.gs}
function buildFocus(){var key=anKey(cur),o=[];
try{if(!AN[key])AN[key]=analyze2($('pic'))}catch(e){AN[key]=[{r:[0,0,1,1],b:[]}]}
AN[key].forEach(function(p){o.push({r:p.r,k:0,p:p.p})});return o}
var preT=0;
function preAnalyze(){clearTimeout(preT);if(!gm)return;
preT=setTimeout(function(){var i=cur+1;if(i>=pages.length||AN[anKey(i)])return;
var run=function(){load(i).then(function(u){if(!u||AN[anKey(i)])return;var im=new Image();
im.onload=function(){try{AN[anKey(i)]=analyze2(im)}catch(e){}};im.src=u},function(){})};
if(window.requestIdleCallback)requestIdleCallback(run,{timeout:1500});else run()},400)}
function markCur(){Array.prototype.forEach.call(zh.children,function(e,n){e.classList.toggle('c',n===fi)});zh.classList.toggle('f',fi>=0)}
function drawBoxes(){zh.textContent='';FL.forEach(function(f){var b=document.createElement('i');b.className=f.k?'':'p';b.style.cssText='left:'+f.r[0]*100+'%;top:'+f.r[1]*100+'%;width:'+f.r[2]*100+'%;height:'+f.r[3]*100+'%';if(f.p){b.style.clipPath='polygon('+f.p.map(function(q){return((q[0]-f.r[0])/f.r[2]*100)+'% '+((q[1]-f.r[1])/f.r[3]*100)+'%'}).join(',')+')';b.style.border='0';b.style.background='rgba(224,138,0,.3)'}zh.appendChild(b)});markCur()}
function overview(){fi=-1;if(!FL.length){FL=buildFocus();drawBoxes()}
if(!Z.on){enterZoom(1,0,0);if(!Z.on)return;zp.offsetWidth}
syncGeom();
Z.s=Math.min(1,Z.vh/Z.bh,Z.vw/Z.bw);Z.x=0;Z.y=0;clampZ();draw(true);markCur();bl();$('cnt').textContent=(cur+1)+' de '+pages.length}
function bl(){var o=$('zb'),f=FL[fi];clearTimeout(bl.t);o.style.opacity=0;
if(!S.bl||fi<0||!f||!Z.on){o.style.display='none';return}
o.style.display='block';bl.t=setTimeout(function(){
var r=f.r,pts=f.p||[[r[0],r[1]],[r[0]+r[2],r[1]],[r[0]+r[2],r[1]+r[3]],[r[0],r[1]+r[3]]],
q=pts.map(function(a){return(Z.x+a[0]*Z.bw*Z.s)+'px '+(Z.y+a[1]*Z.bh*Z.s)+'px'});
o.style.clipPath='polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,'+q.join(',')+','+q[0]+',0 0)';o.style.opacity=1},230)}
function showFocus(){var f=FL[fi];if(!f)return;
if(!Z.on){enterZoom(1,0,0);if(!Z.on)return;zp.offsetWidth}
syncGeom();
var r=f.r,pd=f.k?.14:.03,nx=Math.max(0,r[0]-r[2]*pd),ny=Math.max(0,r[1]-r[3]*pd),nx2=Math.min(1,r[0]+r[2]*(1+pd)),ny2=Math.min(1,r[1]+r[3]*(1+pd)),nw=nx2-nx,nh=ny2-ny;
var s=Math.max(.5,Math.min(f.k?4:6,Math.min(Z.vw/(nw*Z.bw),Z.vh/(nh*Z.bh))));
Z.s=s;Z.x=Z.vw/2-(nx+nw/2)*Z.bw*s;Z.y=Z.vh/2-(ny+nh/2)*Z.bh*s;clampZ();draw(true);markCur();
$('cnt').textContent=(cur+1)+'/'+pages.length+' · '+(fi+1)+'/'+FL.length;bl();
try{localStorage.setItem('hq:fi:'+rid,JSON.stringify({p:cur,fi:fi,gs:S.gs,rtl:!!S.rtl}))}catch(e){}
preAnalyze()}
function guideStart(ov){if(!gm||!pages.length||$('pic').hidden)return;FL=buildFocus();drawBoxes();var a=arr;arr='';if(FL.length<2)toast('Não reconheci quadros nesta página');
preAnalyze();
if(ov){var sv=null;try{sv=JSON.parse(localStorage.getItem('hq:fi:'+rid)||'null')}catch(e){}
if(sv&&sv.p===cur&&sv.gs===S.gs&&!!sv.rtl===!!S.rtl&&sv.fi>=0&&sv.fi<FL.length){fi=sv.fi;showFocus();return}
overview();return}
fi=a==='e'?FL.length-1:0;showFocus()}
function hit(x,y){var u=((x-Z.vl-Z.x)/Z.s)/Z.bw,v=((y-Z.vt-Z.y)/Z.s)/Z.bh,best=-1,ba=9;
FL.forEach(function(f,n){var r=f.r,a=r[2]*r[3];if(u>=r[0]&&u<=r[0]+r[2]&&v>=r[1]&&v<=r[1]+r[3]&&a<ba){ba=a;best=n}});return best}
var pgT=0;function busy(){return pgBusy&&Date.now()-pgT<5000}
function step(d){if(busy())return;
if(!FL.length){guideStart();return}
var n=fi+d;
if(n<0){if(cur>0){turnPage(-1,'e')}return}
if(n>=FL.length){if(cur<pages.length-1){turnPage(1,'s')}else showNextUp();return}
fi=n;showFocus()}
function advance(d){if(gm)step(d);else turnPage(d)}
var sleep=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
async function turnPage(d,a){
if(d>0&&pages.length&&(cur>=pages.length-1||secondIdx(cur)>=pages.length-1)){if(nextRec)showNextUp();else toast(curTrailId?'Fim da trilha 🎉':'Fim desta série na sua coleção');return}
var stp=spreadOn()&&!gm?(cur===0?1:2):1,n=cur+d*stp;
if(d>0&&n>=pages.length)n=spreadOn()&&!gm?pairStart(pages.length-1):pages.length-1;
if(d<0&&n<0)n=0;
if(busy()||n===cur||n<0||n>=pages.length)return;
if(!S.curl){arr=a||'';await go(n);return}
var el=Z.on?zv:$('stage'),v=S.sw==='v',f=d>0,deg=f?-90:90,ax=v?'X':'Y';
el.style.transformOrigin=v?(f?'50% 0':'50% 100%'):((f!==!!S.rtl)?'0 50%':'100% 50%');
pgBusy=true;pgT=Date.now();
try{
el.style.transition='transform .18s ease-in,opacity .18s';el.style.transform='perspective(1400px) rotate'+ax+'('+deg+'deg)';el.style.opacity='.4';
await sleep(180);arr=a||'';await go(n);
el.style.transition='none';el.style.transform='perspective(1400px) rotate'+ax+'('+(-deg)+'deg)';el.offsetWidth;
el.style.transition='transform .2s ease-out,opacity .2s';el.style.transform='';el.style.opacity='';
await sleep(220)
}finally{pgBusy=false;el.style.transition='';el.style.transform='';el.style.transformOrigin='';el.style.opacity=''}}
function edges(g){if(Z.on){var ch=Z.bh*Z.s;g.top=ch<=Z.vh+1||Z.y>=-1;g.bot=ch<=Z.vh+1||Z.y+ch<=Z.vh+1}else{g.top=rd.scrollTop<=2;g.bot=rd.scrollTop+rd.clientHeight>=rd.scrollHeight-2}}
function tap(c,now,e){
if(gm){noClick=now;if(e.cancelable)e.preventDefault();
if(!Z.on){overview();return}
var h=hit(c.clientX,c.clientY);
if(h>=0){fi=h;showFocus();return}
var rx=c.clientX-Z.vl;
if(rx<Z.vw*.25)step(S.rtl?1:-1);else if(rx>Z.vw*.75)step(S.rtl?-1:1);
return}
if(lastTap&&now-lastTap.t<320&&Math.hypot(c.clientX-lastTap.x,c.clientY-lastTap.y)<40){
lastTap=null;clearTimeout(zoneT);zoneT=0;noClick=now;toggleZoom(c.clientX,c.clientY);if(e.cancelable)e.preventDefault()}
else lastTap={t:now,x:c.clientX,y:c.clientY}}
function swipe(g,dx,dy){
if(!S.sw||busy()||(Z.on&&Z.s>1.05))return;
var ax=Math.abs(dx),ay=Math.abs(dy);
if(S.sw==='h'&&ax>70&&ax>1.5*ay){arr='';turnPage((dx<0)!==!!S.rtl?1:-1)}
else if(S.sw==='v'&&ay>70&&ay>1.5*ax){if(dy<0&&g.bot){arr='';turnPage(1)}else if(dy>0&&g.top){arr='';turnPage(-1)}}}
$('gRe').onclick=function(){if(!gm||!pages.length)return;
var ordem=['c','n','d'],nomes={c:'Conservadora',n:'Normal',d:'Detalhada'};
S.gs=ordem[(ordem.indexOf(S.gs)+1)%3];apply();seg('sGs',[['c','Conservadora'],['n','Normal'],['d','Detalhada']],'gs');
delete AN[anKey(cur)];FL=buildFocus();drawBoxes();overview();
toast('Sensibilidade '+nomes[S.gs]+' · '+FL.length+(FL.length>1?' quadros':' quadro'))};
$('gbtn').onclick=function(){
if(!gm){if(!pages.length||$('pic').hidden)return;gm=1;glabel();arr='';guideStart(true);
var first=true;try{first=!localStorage.getItem('hq:tip2');localStorage.setItem('hq:tip2','1')}catch(e){}
toast(first?'Toque num quadro para ampliar · ↻ reconhece os quadros de novo':'Leitura guiada ligada')}
else if(fi>=0)overview();
else{gm=0;glabel();FL=[];fi=-1;zh.textContent='';exitZoom();go(cur)}};
var wl=null;
function wake(on){try{if(on){if(navigator.wakeLock)navigator.wakeLock.request('screen').then(function(l){wl=l}).catch(function(){})}else if(wl){wl.release();wl=null}}catch(e){}}
document.addEventListener('visibilitychange',function(){
if(document.visibilityState==='visible'){if(rd.classList.contains('on')){wake(true);bl()}}
else{clearTimeout(preT);var o=$('zb');clearTimeout(bl.t);o.style.display='none';o.style.opacity=0}});
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
var BK='MinhasHQs',bkBusy=false,bkT=0;
var FSP=function(){return window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.Filesystem};
function b64(b){return new Promise(function(res,rej){var f=new FileReader();f.onload=function(){res(String(f.result).split(',')[1]||'')};f.onerror=rej;f.readAsDataURL(b)})}
function safeName(n){return String(n||'arquivo').replace(/[\\\/:*?"<>|\u0000-\u001f]+/g,'_').slice(0,120)}
function bkIndex(recs,names){var pos={},at={},i,k,last='';
try{for(i=0;i<localStorage.length;i++){k=localStorage.key(i);if(k.indexOf('hq:pos:')===0)pos[k.slice(7)]=localStorage.getItem(k);if(k.indexOf('hq:at:')===0)at[k.slice(6)]=localStorage.getItem(k)}last=localStorage.getItem('hq:last')||''}catch(e){}
return JSON.stringify({app:'MinhasHQs',v:1,date:Date.now(),settings:S,last:last,pos:pos,at:at,status:stMap(),trails:loadTrails(),fav:favs(),recHide:recHide(),log:(function(){try{return JSON.parse(localStorage.getItem('hq:log')||'{}')}catch(e){return{}}})(),items:recs.map(function(r){return{id:r.id,title:r.title,volume:r.volume,chapter:r.chapter,author:r.author,year:r.year||'',chars:r.chars||'',desc:r.desc||'',arc:r.arc||'',arcNum:r.arcNum||'',arcTotal:r.arcTotal||'',altSeries:r.altSeries||'',altNum:r.altNum||'',seriesGroup:r.seriesGroup||'',genre:r.genre||'',tags:r.tags||'',arcSrc:r.arcSrc||'',arcConf:r.arcConf||0,fname:r.fname,size:r.size,pages:r.pages,cover:r.cover,added:r.added,hash:r.hash||'',file:names[r.id]}})})}
async function bkSave(silent){
var F=FSP(),st=$('bkSt');if(bkBusy)return;bkBusy=true;
try{
var recs=await all(),names={},used={};
recs.forEach(function(r){var n=safeName(r.fname);if(used[n])n=r.id+'_'+n;used[n]=1;names[r.id]=n});
if(!F){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([bkIndex(recs,names)],{type:'application/json'}));a.download='indice.json';document.body.appendChild(a);a.click();a.remove();
st.textContent='Índice baixado. Copiar os arquivos só é possível no aplicativo (APK).';return}
try{await F.requestPermissions()}catch(e){}
var D='DOCUMENTS',base=BK+'/Biblioteca/',n=0,sk=0,i,CH=3145728;
try{await F.mkdir({path:base.slice(0,-1),directory:D,recursive:true})}catch(e){}
for(i=0;i<recs.length;i++){var r=recs[i],p=base+names[r.id],same=false;
st.textContent='Salvando '+(i+1)+' de '+recs.length+'…';
try{var s=await F.stat({path:p,directory:D});same=Number(s.size)===Number(r.size)}catch(e){}
if(same){sk++;continue}
for(var o=0;;o+=CH){var d=await b64(r.blob.slice(o,o+CH));
if(o===0)await F.writeFile({path:p,data:d,directory:D,recursive:true});else await F.appendFile({path:p,data:d,directory:D});
if(o+CH>=r.blob.size)break}
n++}
await F.writeFile({path:BK+'/indice.json',data:bkIndex(recs,names),directory:D,encoding:'utf8',recursive:true});
st.textContent='Backup salvo em Documentos/'+BK+' ('+n+' novos, '+sk+' já estavam lá).';
if(!silent)toast('Backup concluído')
}catch(err){st.textContent='Não foi possível salvar o backup: '+((err&&err.message)||err)}
finally{bkBusy=false}}
function autoBk(){if(!S.abk||!FSP())return;clearTimeout(bkT);bkT=setTimeout(function(){bkSave(true)},4000)}
$('bkGo').onclick=function(){bkSave(false)};
$('bkInfo').textContent=FSP()?'Copia seus quadrinhos e um índice (dados, progresso e configurações) para a pasta Documentos/'+BK+', que continua no aparelho mesmo se o app for desinstalado. Para restaurar, toque em Restaurar e selecione o indice.json e os arquivos da pasta Biblioteca.':'Neste modo (navegador) só dá para baixar o índice. A cópia dos arquivos para a pasta de backup funciona no aplicativo (APK).';
$('fileRst').onchange=async function(e){
var fs=Array.prototype.slice.call(e.target.files),st=$('bkSt');e.target.value='';if(!fs.length)return;
var ix=fs.filter(function(f){return /\.json$/i.test(f.name)})[0],rest=fs.filter(function(f){return f!==ix}),idx=null;
if(ix){try{idx=JSON.parse(await ix.text());if(!idx.items)throw 0}catch(er){st.textContent='O arquivo indice.json não é válido.';return}}
if(ix&&!rest.length){st.textContent='Selecione também os arquivos da pasta Biblioteca, junto com o indice.json.';return}
var cur=await all(),have={},by={},map={},ok=0,dup=0,bad=[],i;
cur.forEach(function(r){have[r.fname+'|'+r.size]=r.id});
if(idx)idx.items.forEach(function(it){by[it.file||it.fname]=it});
for(i=0;i<rest.length;i++){var f=rest[i],it=by[f.name];st.textContent='Restaurando '+(i+1)+' de '+rest.length+'…';
try{var k=(it?it.fname:f.name)+'|'+f.size;
if(have[k]){dup++;if(it)map[it.id]=have[k];continue}
if(it){await put({id:it.id,title:it.title,volume:it.volume,chapter:it.chapter,author:it.author,year:typeof it.year==='string'?it.year.slice(0,10):'',chars:typeof it.chars==='string'?it.chars.slice(0,300):'',desc:typeof it.desc==='string'?it.desc.slice(0,600):'',
arc:typeof it.arc==='string'?it.arc.slice(0,200):'',arcNum:typeof it.arcNum==='string'?it.arcNum.slice(0,20):'',
arcTotal:typeof it.arcTotal==='string'?it.arcTotal.slice(0,20):'',altSeries:typeof it.altSeries==='string'?it.altSeries.slice(0,200):'',
altNum:typeof it.altNum==='string'?it.altNum.slice(0,20):'',seriesGroup:typeof it.seriesGroup==='string'?it.seriesGroup.slice(0,200):'',
genre:typeof it.genre==='string'?it.genre.slice(0,200):'',tags:typeof it.tags==='string'?it.tags.slice(0,300):'',
arcSrc:typeof it.arcSrc==='string'?it.arcSrc.slice(0,20):'',arcConf:typeof it.arcConf==='number'?it.arcConf:0,fname:it.fname,size:f.size,pages:it.pages,cover:(typeof it.cover==='string'&&it.cover.indexOf('data:image/')===0)?it.cover:'',added:it.added||Date.now(),hash:it.hash||'',blob:f});map[it.id]=it.id}
else await saveRec(f,guess(f.name),await analyze(f));
have[k]=it?it.id:'';ok++}
catch(err){bad.push(f.name)}}
if(idx){try{Object.keys(idx.pos||{}).forEach(function(id){if(map[id])localStorage.setItem('hq:pos:'+map[id],idx.pos[id])});
if(idx.last&&map[idx.last])localStorage.setItem('hq:last',map[idx.last]);
Object.keys(idx.at||{}).forEach(function(id){var v=parseInt(idx.at[id],10);if(map[id]&&v>0)localStorage.setItem('hq:at:'+map[id],String(v))});
if(idx.status)Object.keys(idx.status).forEach(function(id){if(map[id])stSet(map[id],idx.status[id])});
if(Array.isArray(idx.trails)){var cur2=loadTrails();
idx.trails.forEach(function(t){if(!t||typeof t.id!=='string'||typeof t.name!=='string'||!Array.isArray(t.items))return;
var nt={id:t.id,name:t.name.slice(0,80),onlyEss:!!t.onlyEss,created:t.created||0,
items:t.items.filter(function(x){return x&&typeof x.id==='string'})
.map(function(x){return{id:map[x.id]||x.id,kind:x.kind==='c'?'c':'e'}})};
var ex=cur2.filter(function(y){return y.id===nt.id})[0];
if(ex){ex.name=nt.name;ex.onlyEss=nt.onlyEss;ex.items=nt.items}else cur2.push(nt)});
try{localStorage.setItem('hq:trails',JSON.stringify(cur2))}catch(er2){}}
if(Array.isArray(idx.fav)){var fv=favs();idx.fav.forEach(function(id){var m2=map[id]||id;if(typeof m2==='string'&&fv.indexOf(m2)<0)fv.push(m2)});lsSet('hq:fav',fv)}
if(Array.isArray(idx.recHide)){var rh=recHide();idx.recHide.forEach(function(k){if(typeof k==='string'&&rh.indexOf(k)<0)rh.push(k.slice(0,120))});lsSet('hq:recHide',rh)}
if(idx.log&&typeof idx.log==='object'&&!Array.isArray(idx.log)){var lg={};try{lg=JSON.parse(localStorage.getItem('hq:log')||'{}')}catch(e3){}
Object.keys(idx.log).forEach(function(k){var v=parseInt(idx.log[k],10);if(/^\d{4}-\d{2}-\d{2}$/.test(k)&&v>0)lg[k]=Math.max(lg[k]||0,Math.min(v,10000))});
try{localStorage.setItem('hq:log',JSON.stringify(lg))}catch(e4){}}
if(idx.settings&&typeof idx.settings==='object'){var cs={};Object.keys(S).forEach(function(k){if(typeof idx.settings[k]===typeof S[k])cs[k]=idx.settings[k]});localStorage.setItem('hq:set',JSON.stringify(cs))}}catch(er){}}
st.textContent=ok+' restaurados, '+dup+' já existiam.'+(bad.length?' Falharam: '+bad.join(', ')+'.':'')+(idx&&idx.settings?' Reabrindo para aplicar as configurações…':'');
if(idx&&idx.settings)setTimeout(function(){location.reload()},1800);
storInfo()};
function goBack(){
if($('menu').classList.contains('on')){closeMenu();return}
if($('help').classList.contains('on')){$('help').classList.remove('on');return}
if(!$('ed').hidden){closeEd();return}
if(rd.classList.contains('on')){
if(Z.on){if(gm&&fi>=0)overview();else{if(gm){gm=0;glabel();FL=[];fi=-1;zh.textContent=''}exitZoom()}return}
closeReader(true);return}
if(curTab==='home'&&homeView){homeView=homeView.type==='edit'&&trailDraft&&trailDraft.id?{type:'trail',id:trailDraft.id}:null;trailDraft=null;renderHome();return}
if(curTab==='lib'&&folder){folder=null;renderLib();return}
if(curTab!=='home'){show('home');return}
var A=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.App;if(A&&A.exitApp)A.exitApp()}
function sync(){try{
if(!rd.classList.contains('on')){document.body.style.overflow='';zv.classList.remove('on');rd.style.overflow='';Z.on=false;endLens();return}
if(Z.on){syncGeom();
if(gm){if(fi>=0)showFocus();else overview()}else{clampZ();draw(false)}}
}catch(e){}}
['resize','orientationchange','pageshow'].forEach(function(n){addEventListener(n,sync)});
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')sync()});
if(NATIVE){var CA=window.Capacitor.Plugins.App;CA.addListener('backButton',goBack);CA.addListener('appStateChange',function(st){if(st&&st.isActive)sync()})}
show('home');
})();
