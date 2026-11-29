(function(root){
'use strict';
const versions=['v1','v2'];
const states=['PENDIENTE','CONFIRMADA','CANCELADA'];
function validate(body,version){
 if(!body||!versions.includes(version)||typeof body.inscripcionId!=='string'||!body.inscripcionId.trim()||typeof body.eventoId!=='string'||!body.eventoId.trim())return false;
 return version==='v1'?typeof body.confirmada==='boolean':states.includes(body.estado);
}
function provider(mode,version,record,status=200){
 if(status!==200)return {status,body:{error:status===404?'NO_ENCONTRADA':'NO_DISPONIBLE'}};
 if((mode==='solo-v1'&&version!=='v1')||(mode==='solo-v2'&&version!=='v2'))return {status:404,body:{error:'VERSION_NO_DISPONIBLE'}};
 const body={inscripcionId:record.inscripcionId,eventoId:record.eventoId};
 if(version==='v1'&&mode!=='ruptura')body.confirmada=record.estado==='CONFIRMADA';else body.estado=record.estado;
 return {status:200,body};
}
function access(response,version,event,seen=new Set(),expectedId='INS-042'){
 if(response.status!==200)return {ok:false,reason:'HTTP '+response.status};
 if(!validate(response.body,version))return {ok:false,reason:'Contrato incompatible'};
 const b=response.body;
 if(b.inscripcionId!==expectedId)return {ok:false,reason:'Inscripción incorrecta'};
 if(b.eventoId!==event)return {ok:false,reason:'Evento incorrecto'};
 if(version==='v1'?!b.confirmada:b.estado!=='CONFIRMADA')return {ok:false,reason:'Inscripción no confirmada'};
 const key=event+':'+b.inscripcionId;
 if(seen.has(key))return {ok:false,reason:'Ingreso duplicado'};
 seen.add(key);return {ok:true,reason:'Ingreso autorizado'};
}
function canRetire(activeV1,testsPassed,rollbackClosed){return Number.isInteger(activeV1)&&activeV1===0&&testsPassed===true&&rollbackClosed===true;}
const api={validate,provider,access,canRetire};
if(typeof module!=='undefined')module.exports=api;
if(root)root.EventDemo=api;
})(typeof window==='undefined'?null:window);
