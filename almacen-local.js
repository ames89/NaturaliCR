// Base de datos para cuando la página se abre fuera de claude.ai: guarda los eventos en este navegador.
// Imita la parte de la base de claude.ai que usa app.js: collection().doc().set/delete y onSnapshot.
window.almacenLocal={collection(nombre){
 const clave='naturalicr:'+nombre,oyentes=new Set();
 const lee=()=>JSON.parse(localStorage.getItem(clave)||'{}');
 const avisa=()=>{const docs=Object.entries(lee()).map(([id,d])=>({id,data:()=>d}));for(const f of oyentes)f({docs,metadata:{fromCache:false}})};
 const cambia=f=>{const todo=lee();f(todo);localStorage.setItem(clave,JSON.stringify(todo));avisa()};
 addEventListener('storage',e=>{if(e.key===clave)avisa()});
 return{
  doc:id=>({set:async d=>cambia(t=>{t[id]=d}),delete:async()=>cambia(t=>{delete t[id]})}),
  onSnapshot(f){oyentes.add(f);avisa();return()=>oyentes.delete(f)}
 }}};
