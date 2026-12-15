function titleRule(oldT,newT){
if(!oldT||oldT===newT)return null;
var pre=0;while(pre<oldT.length&&pre<newT.length&&oldT[pre]===newT[pre])pre++;
var suf=0;while(suf<oldT.length-pre&&suf<newT.length-pre&&
oldT[oldT.length-1-suf]===newT[newT.length-1-suf])suf++;
var from=oldT.slice(pre,oldT.length-suf),to=newT.slice(pre,newT.length-suf);
if(from.length<2)return null;
return{from:from,to:to}}
async function offerTitleRule(oldT,newT,selfId,after){
if(padraoOrdem(oldT)){
var recs0=await all();
var cand0=recs0.filter(function(x){return x.id!==selfId&&(padraoOrdem(x.title)||padraoOrdem(x.fname))});
if(cand0.length){openMenu('Reconheci o padrão "número + título + capítulo + HQBR" em '+cand0.length+' outra(s). Reorganizar todas?',
[{label:'Reorganizar todas',sub:'Título limpo, capítulo e ordem de leitura preenchidos',fn:async function(){
var undo0=cand0.map(function(x){return{id:x.id,title:x.title,chapter:x.chapter,arcNum:x.arcNum,author:x.author,year:x.year}});
for(var k=0;k<cand0.length;k++){var x=cand0[k],po=padraoOrdem(x.title)||padraoOrdem(x.fname);
x.title=po.title;if(!x.chapter)x.chapter=po.chapter;if(!x.arcNum)x.arcNum=po.ordem;
var dm=String(x.author||'').match(/^(\d{2})-(\d{4})$/);
if(dm){if(!x.year)x.year=dm[2];x.author=''}
await put(x)}
autoBk();toast('Biblioteca reorganizada');after();
openMenu('Desfazer?',[{label:'Desfazer em lote',fn:async function(){
var recs2=await all(),map={};recs2.forEach(function(x){map[x.id]=x});
for(var k=0;k<undo0.length;k++){var q=map[undo0[k].id];if(q){Object.assign(q,undo0[k]);await put(q)}}
autoBk();toast('Desfeito');after()}},{label:'Manter assim'}])}},
{label:'Só nesta'}]);return}}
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
function fnameNum(r){var m=(r.fname||'').match(/(\d+(?:\.\d+)?)(?!.*\d)/);return m?parseFloat(m[1]):NaN}
async function offerFieldRules(r,old,after){
var recs=await all(),props=[];
var same=function(x){return x.id!==r.id&&norm(x.title)===norm(r.title)};
if(r.arc&&r.arc!==old.arc){
var cand=recs.filter(function(x){return x.id!==r.id&&!x.arc&&
(same(x)||norm(x.title+' '+x.fname).indexOf(norm(r.arc))>-1)});
if(cand.length)props.push({desc:'arco "'+r.arc+'" em '+cand.length+' obra(s)',
apply:function(x){x.arc=r.arc;x.arcSrc='manual';x.arcConf=1;
if(!x.arcNum&&x.chapter)x.arcNum=String(x.chapter)},list:cand})}
var pn=parseFloat(r.arcNum),pc=parseFloat(r.chapter);
if(r.arcNum!==old.arcNum&&isFinite(pn)&&isFinite(pc)){
var delta=pn-pc;
var cand2=recs.filter(function(x){return x.id!==r.id&&isFinite(parseFloat(x.chapter))&&
((r.arc&&norm(x.arc)===norm(r.arc))||same(x))&&String(parseFloat(x.chapter)+delta)!==String(x.arcNum||'')});
if(cand2.length)props.push({desc:'parte = capítulo'+(delta?' '+(delta>0?'+':'')+delta:'')+' em '+cand2.length+' obra(s)',
apply:function(x){x.arcNum=String(parseFloat(x.chapter)+delta);
if(r.arc&&!x.arc){x.arc=r.arc;x.arcSrc='manual';x.arcConf=1}},list:cand2})}
var cn=parseFloat(r.chapter),fn=fnameNum(r);
if(r.chapter!==old.chapter&&isFinite(cn)&&isFinite(fn)){
var d2=cn-fn;
var cand3=recs.filter(function(x){return same(x)&&isFinite(fnameNum(x))&&
String(fnameNum(x)+d2)!==String(x.chapter||'')});
if(cand3.length)props.push({desc:'capítulo = número do arquivo'+(d2?' '+(d2>0?'+':'')+d2:'')+' em '+cand3.length+' obra(s)',
apply:function(x){x.chapter=String(fnameNum(x)+d2)},list:cand3})}
if(!props.length)return;
openMenu('Aprendi com sua edição: '+props.map(function(q){return q.desc}).join(' · ')+'. Aplicar?',
[{label:'Aplicar em todas',fn:async function(){
var undo=[];
for(var i=0;i<props.length;i++)for(var k=0;k<props[i].list.length;k++){
var x=props[i].list[k];
if(!undo.some(function(u){return u.id===x.id}))
undo.push({id:x.id,arc:x.arc,arcNum:x.arcNum,chapter:x.chapter,arcSrc:x.arcSrc,arcConf:x.arcConf});
props[i].apply(x);await put(x)}
autoBk();toast('Aplicado');after();
openMenu('Desfazer?',[{label:'Desfazer em lote',fn:async function(){
var recs2=await all(),map={};recs2.forEach(function(x){map[x.id]=x});
for(var k=0;k<undo.length;k++){var q=map[undo[k].id];if(q){Object.assign(q,undo[k]);await put(q)}}
autoBk();toast('Desfeito');after()}},{label:'Manter assim'}])}},
{label:'Só nesta'}])}
var GENEROS={Action:'Ação',Adventure:'Aventura',Comedy:'Comédia',Drama:'Drama',Fantasy:'Fantasia','Sci-Fi':'Ficção científica',Horror:'Terror',Romance:'Romance','Slice of Life':'Cotidiano',Mystery:'Mistério',Thriller:'Suspense',Supernatural:'Sobrenatural',Historical:'Histórico',Sports:'Esporte',Psychological:'Psicológico',Tragedy:'Tragédia',Mecha:'Mecha',School:'Escolar',Military:'Militar',Crime:'Crime',Superhero:'Super-herói',Martial:'Artes marciais',Demons:'Demônios',Magic:'Magia',Vampires:'Vampiros',Zombies:'Zumbis',Monsters:'Monstros',Gore:'Violência gráfica',Survival:'Sobrevivência','Time Travel':'Viagem no tempo','Post-Apocalyptic':'Pós-apocalíptico',Space:'Espaço',Aliens:'Alienígenas',Ghosts:'Fantasmas',Ninja:'Ninja',Samurai:'Samurai',Pirates:'Piratas',Cooking:'Culinária',Music:'Música',Medical:'Medicina',Philosophical:'Filosófico',Shounen:'Shounen',Shoujo:'Shoujo',Seinen:'Seinen',Josei:'Josei'};
async function metaMangaDex(title){
var u='https://api.mangadex.org/manga?limit=8&includes[]=author&includes[]=cover_art&title='+encodeURIComponent(title);
var r=await fetch(u);if(!r.ok)throw new Error('MangaDex respondeu '+r.status);
var d=await r.json();
return (d.data||[]).map(function(m){var a=m.attributes||{};
var author=(m.relationships||[]).filter(function(x){return x.type==='author'})[0];
var cover=(m.relationships||[]).filter(function(x){return x.type==='cover_art'})[0];
var desc=(a.description&&(a.description['pt-br']||a.description.en))||'';
var _alt=(a.altTitles||[]).filter(function(x){return x['pt-br']})[0];var _pt=!!(_alt||(a.title&&a.title['pt-br'])||(a.description&&a.description['pt-br']));
return{src:'MangaDex',pt:_pt,title:(_alt&&_alt['pt-br'])||(a.title&&(a.title['pt-br']||a.title.en||a.title['ja-ro']||Object.values(a.title)[0]))||title,
author:author&&author.attributes?author.attributes.name||'':'',year:a.year?String(a.year):'',
chars:(a.tags||[]).map(function(t){var n=t.attributes&&t.attributes.name?t.attributes.name.en:'';return GENEROS[n]||n}).filter(Boolean).slice(0,8).join(', '),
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
async function coletarMeta(title,items){
var jobs=[metaMangaDex(title).catch(function(e){return{err:e.message}}),
metaComicVine(title).catch(function(e){return{err:e.message}})];
var res=await Promise.all(jobs),cands=[],errs=[];
res.forEach(function(r){if(Array.isArray(r))cands=cands.concat(r);else if(r&&r.err)errs.push(r.err)});
// fonte local: ComicInfo/MetronInfo ja lidos + nome do arquivo
if(items&&items.length){var r0=items.filter(function(r){return r.arc||r.genre||r.desc})[0];
if(r0)cands.push({src:'Arquivo (ComicInfo)',pt:true,title:title,author:r0.author||'',year:r0.year||'',
chars:r0.genre||r0.chars||'',desc:r0.desc||''})}
cands.sort(function(a,b){
var ea=norm(a.title)===norm(title)?0:1,eb=norm(b.title)===norm(title)?0:1;
return (b.pt?1:0)-(a.pt?1:0)||ea-eb});
return{cands:cands,errs:errs}}
async function buscarMeta(items,title,after){
toast('Buscando metadados de '+title+'…');
var _cm=await coletarMeta(title,items),cands=_cm.cands,errs=_cm.errs;
if(!cands.length){toast(errs.length?'Não consegui buscar: '+errs.join('; '):'Nenhum candidato encontrado para '+title);return}
openMenu('Metadados de '+title,cands.slice(0,10).map(function(c){
return{label:(c.pt?'🇧🇷 ':'')+c.title+(c.year?' ('+c.year+')':''),sub:c.src+(c.author?' · '+c.author:'')+(c.desc?' — '+c.desc.slice(0,90)+'…':''),
fn:async function(){var n=await applyMeta(items,c);
toast(n?'Metadados aplicados em '+n+' edição(ões)':'Nada novo pra preencher');after();
if(c.pt&&c.title&&norm(c.title)!==norm(title))
openMenu('Usar o título em português "'+c.title+'" na série inteira?',[
{label:'Renomear a série',fn:async function(){for(var k=0;k<items.length;k++){items[k].title=c.title;await put(items[k])}
folder=null;autoBk();toast('Série renomeada');after()}},
{label:'Manter título atual'}])}}}))}
async function completarMeta(st){
var recs=await all(),series=seriesOf(recs,stMap())
.filter(function(sr){return sr.items.some(function(r){return !r.author||!r.year})});
if(!series.length){st.textContent='Todas as séries já têm autor e ano.';return}
var ok=0,duvidas=[];
for(var i=0;i<series.length;i++){var sr=series[i];
st.textContent='Completando metadados: '+(i+1)+' de '+series.length+' — '+sr.title;
var cands=(await coletarMeta(sr.title,sr.items)).cands;
var exact=cands.filter(function(c){return norm(c.title)===norm(sr.title)});
if(exact.length===1){await applyMeta(sr.items,exact[0]);ok++}
else duvidas.push(sr.title);
await new Promise(function(res){setTimeout(res,350)})}
st.textContent=ok+' série(s) completada(s) automaticamente.'+
(duvidas.length?' Para revisar na página da série (Buscar metadados): '+duvidas.join(', ')+'.':'')}
