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
