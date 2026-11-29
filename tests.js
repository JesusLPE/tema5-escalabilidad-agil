(function(root){
const D=typeof module!=='undefined'?require('./demo.js'):root.EventDemo;
function run(){
const results=[];const rec={inscripcionId:'INS-042',eventoId:'EVT-2026',estado:'CONFIRMADA'};
function test(id,label,fn){try{if(!fn())throw Error('Resultado distinto al esperado');results.push({id,label,passed:true});}catch(e){results.push({id,label,passed:false,error:e.message});}}
const response=(m,v,r=rec,s=200)=>D.provider(m,v,r,s);
test('PC-01','v1 funciona antes del cambio',()=>D.validate(response('solo-v1','v1').body,'v1'));
test('PC-02','El consumidor detecta la ruptura deliberada',()=>!D.validate(response('ruptura','v1').body,'v1')&&!D.access(response('ruptura','v1'),'v1','EVT-2026').ok);
test('PC-03','Coexistencia conserva contrato v1',()=>D.validate(response('coexistencia','v1').body,'v1'));
test('PC-04','Coexistencia publica contrato v2',()=>D.validate(response('coexistencia','v2').body,'v2'));
test('PC-05','Consumidor v2 rechaza proveedor solo v1',()=>response('solo-v1','v2').status===404);
test('PC-06','Consumidor v1 rechaza proveedor solo v2',()=>response('solo-v2','v1').status===404);
test('PC-07','Los tipos son obligatorios',()=>!D.validate({...response('coexistencia','v1').body,confirmada:'true'},'v1')&&!D.validate({...response('coexistencia','v2').body,inscripcionId:42},'v2')&&!D.validate({...response('coexistencia','v2').body,estado:'OTRO'},'v2'));
test('PF-01','Confirmada autoriza el evento correcto',()=>D.access(response('coexistencia','v2'),'v2','EVT-2026').ok);
test('PF-02','Pendiente no autoriza',()=>!D.access(response('coexistencia','v2',{...rec,estado:'PENDIENTE'}),'v2','EVT-2026').ok);
test('PF-03','Cancelada no autoriza',()=>!D.access(response('coexistencia','v2',{...rec,estado:'CANCELADA'}),'v2','EVT-2026').ok);
test('PF-04','El evento debe coincidir',()=>!D.access(response('coexistencia','v2'),'v2','OTRO').ok);
test('PF-05','404 no autoriza',()=>!D.access(response('coexistencia','v2',rec,404),'v2','EVT-2026').ok);
test('PF-06','503 no autoriza',()=>!D.access(response('coexistencia','v2',rec,503),'v2','EVT-2026').ok);
test('PF-07','La inscripción consultada debe coincidir',()=>!D.access(response('coexistencia','v2',{...rec,inscripcionId:'OTRA'}),'v2','EVT-2026').ok);
test('PF-08','Segunda admisión bloqueada en la sesión',()=>{const seen=new Set();const r=response('coexistencia','v2');return D.access(r,'v2','EVT-2026',seen).ok&&!D.access(r,'v2','EVT-2026',seen).ok;});
test('G-01','Consumidores antiguos bloquean el retiro',()=>!D.canRetire(1,true,true));
test('G-02','Pruebas o reversión pendientes bloquean retiro',()=>!D.canRetire(0,false,true)&&!D.canRetire(0,true,false));
test('G-03','Retiro habilitado con toda la evidencia',()=>D.canRetire(0,true,true));
return {scope:'Simulador JavaScript; no API real, Pact, carga ni concurrencia distribuida',passed:results.filter(x=>x.passed).length,total:results.length,results};
}
if(typeof module!=='undefined'){module.exports={run};if(require.main===module){const fs=require('node:fs');const r=run();fs.writeFileSync(__dirname+'/resultados.json',JSON.stringify(r,null,2));console.log(JSON.stringify(r));if(r.passed!==r.total)process.exitCode=1;}}
if(root)root.EventTests={run};
})(typeof window==='undefined'?null:window);
