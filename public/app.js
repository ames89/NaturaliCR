{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const TIPOS={originarios:['Pueblos originarios','#9a5a1c'],conquista:['Conquista y colonia','#6c4bb0'],politica:['Política y leyes','#1f62cf'],presidencia:['Gobierno o presidencia','#0b7a75'],guerra:['Guerra o batalla','#c8102e'],economia:['Economía','#a86400'],sociedad:['Sociedad y educación','#b83280'],simbolo:['Símbolo nacional','#347a35']};
const ERAS=[['Época precolombina',-1e5,1502],['Conquista y colonia',1502,1821],['Independencia y Estado',1821,1848.6],['República cafetalera y liberal',1848.6,1914],['Reformas y guerra civil',1914,1949],['Estado social y actualidad',1949,1e5]];
const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','setiembre','octubre','noviembre','diciembre'];
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
const tipo=e=>TIPOS[e.k]||TIPOS.politica;
const T=(a,m,d)=>a+((m||1)-1)/12+((d||1)-1)/372,ini=e=>T(e.a,e.m,e.d),fin=e=>e.a2==null?null:T(e.a2,e.m2||12,e.d2||31);
const anio=a=>a<0?-a+' a. C.':String(a);
const f1=(a,m,d)=>(m?(d?d+' de ':'')+MES[m-1]+' de ':'')+anio(a);
const fecha=e=>(e.ca?'Hacia ':'')+f1(e.a,e.m,e.d)+(e.a2!=null?' – '+f1(e.a2,e.m2,e.d2):'');
const corto=e=>e.a2!=null&&e.a2!==e.a?anio(e.a)+'–'+anio(e.a2):anio(e.a);

let evs=[],listo=false,col=null,fallo='',sel=null,vista='detalle',form=null,tocando=null,prac=null,borrado=null,previo=null;
// Línea temporal: si el detalle se abrió desde la lista, dónde iba el desplazamiento y qué descripciones están abiertas.
const temporal={vuelve:false,y:0,abiertas:new Set()};
const orden=()=>[...evs].sort((a,b)=>ini(a)-ini(b)||(a.t<b.t?-1:1));
const visibles=()=>{const q=$('buscar-tl').value.trim().toLowerCase(),k=$('filtro-tl').value;return orden().filter(e=>(!k||e.k===k)&&(!q||(e.t+' '+(e.l||'')+' '+(e.r||'')+' '+e.a).toLowerCase().includes(q)))};

/* ---------- mapa ---------- */
const xy=(lat,lng)=>[(lng-GEO.L)*GEO.kx,(GEO.T-lat)*GEO.ky],ll=(x,y)=>[GEO.T-y/GEO.ky,x/GEO.kx+GEO.L];
$('base').innerHTML=`<path class="vec" d="${GEO.vec}"/>`+GEO.prov.map(p=>`<path class="prov" d="${p.d}"/>`).join('')+`<path class="lago" d="${GEO.lago}"/>`;
$('textos').innerHTML=[['Guanacaste',10.42,-85.28],['Alajuela',10.62,-84.6],['Heredia',10.42,-84.0],['Limón',9.86,-83.2],['Cartago',9.75,-83.72],['San José',9.52,-84.0],['Puntarenas',9.0,-83.18]].map(([n,a,o])=>`<g data-x="${xy(a,o)}"><text class="np">${n}</text></g>`).join('')+[['Nicaragua',11.6,-84.7],['Panamá',8.6,-82.35],['Mar Caribe',10.7,-82.7],['Océano Pacífico',9.0,-85.2]].map(([n,a,o])=>`<g data-x="${xy(a,o)}"><text class="nm">${n}</text></g>`).join('');
const svg=$('svg');let cam={x:0,y:0,w:900},anim=0,W=1,H=1;
const pinta=()=>{const h=cam.w*H/W,k=cam.w/W;svg.setAttribute('viewBox',`${cam.x-cam.w/2} ${cam.y-h/2} ${cam.w} ${h}`);for(const g of svg.querySelectorAll('[data-x]')){const[x,y]=g.dataset.x.split(',');g.setAttribute('transform',`translate(${x} ${y}) scale(${k})`)}};
const casa=()=>{const[x1,y1]=xy(11.35,-86.05),[x2,y2]=xy(7.95,-82.45);return{x:(x1+x2)/2,y:(y1+y2)/2,w:Math.max(x2-x1,(y2-y1)*W/H)}};
const vuela=(d,ms=1100)=>{cancelAnimationFrame(anim);const o={...cam},t0=performance.now(),lejos=Math.min(1,Math.hypot(d.x-o.x,d.y-o.y)/400)*160;if(quieto||ms===0){cam=d;return pinta()}
 const paso=t=>{const p=Math.min(1,Math.max(0,(t-t0)/ms)),e=p<.5?4*p*p*p:1-((-2*p+2)**3)/2;cam={x:o.x+(d.x-o.x)*e,y:o.y+(d.y-o.y)*e,w:o.w+(d.w-o.w)*e+Math.sin(Math.PI*p)*lejos};pinta();if(p<1)anim=requestAnimationFrame(paso)};anim=requestAnimationFrame(paso)};
const cerca=(lat,lng)=>{const[x,y]=xy(lat,lng);return{x,y,w:Math.max(360,casa().w*.5)}};
const pin=(lat,lng,c,o={})=>`<g class="pin ${o.nuevo?'nuevo':''}" data-x="${xy(lat,lng)}" ${o.id?`data-id="${esc(o.id)}"`:''}>${o.sel?`<circle class="onda" r="9" style="stroke:${c}"/>`:''}<g class="c"><circle r="${o.sel?12:9}" fill="${c}"/>${o.n>1?`<text class="n" y="4.5">${o.n}</text>`:''}</g>${o.eti?`<text class="eti" x="18" y="6">${esc(o.eti)}</text>`:''}</g>`;
const pines=(nuevo)=>{let s='';const act=evs.find(e=>e.id===sel);
 if(prac){if(prac.marca)s+=pin(...prac.marca,'#10203f',{eti:'Tu respuesta'});if(prac.fase==='fin'&&prac.e.amb==='punto')s+=pin(prac.e.lat,prac.e.lng,'#167a45',{sel:1,eti:prac.e.l})}
 else if(vista==='form'){if(form.amb==='punto'&&form.lat!=null)s=pin(form.lat,form.lng,tipo(form)[1],{sel:1,nuevo:1,eti:form.l||'Nuevo lugar'})}
 else{const gr=new Map();for(const e of visibles()){if(e.amb!=='punto'||e.lat==null||(tocando&&act&&ini(e)>ini(act)))continue;const k=e.lat.toFixed(2)+e.lng.toFixed(2);gr.set(k,[...(gr.get(k)||[]),e])}
  const g=[...gr.values()].sort((a,b)=>a.includes(act)-b.includes(act));
  s=g.map(l=>{const x=l.includes(act),e=x?act:l[0];return pin(e.lat,e.lng,tipo(e)[1],{sel:x,nuevo:x&&nuevo,n:l.length,id:e.id,eti:x?e.l:''})}).join('')}
 $('pines').innerHTML=s;const m=$('mapa'),p=!prac&&vista==='detalle'&&act&&act.amb==='pais';m.classList.toggle('pais',!!p);if(p)m.style.setProperty('--pc',`color-mix(in srgb,${tipo(act)[1]} 38%,white)`);
 m.classList.toggle('ubicar',vista==='form'||prac?.fase==='donde');pinta()};
const ruta=(a,b)=>{const r=$('ruta');if(!a||!b||a.amb!=='punto'||b.amb!=='punto'||(a.lat===b.lat&&a.lng===b.lng)){r.removeAttribute('d');return}
 const[x1,y1]=xy(a.lat,a.lng),[x2,y2]=xy(b.lat,b.lng),q=[(x1+x2)/2+(y2-y1)*.22,(y1+y2)/2-(x2-x1)*.22-20];r.setAttribute('d',`M${x1} ${y1}Q${q} ${x2} ${y2}`);
 if(!quieto)r.animate([{strokeDasharray:'0 1'},{strokeDasharray:'1 1'}],{duration:1100,easing:'ease-in-out'})};
const aviso=s=>{$('aviso').hidden=!s;$('aviso').textContent=s||''};
{let p=new Map(),mov=0,ini0=null;
 const aUni=(e)=>{const r=svg.getBoundingClientRect(),k=cam.w/W;return[cam.x+(e.clientX-r.left-W/2)*k,cam.y+(e.clientY-r.top-H/2)*k]};
 svg.addEventListener('pointerdown',e=>{svg.setPointerCapture(e.pointerId);p.set(e.pointerId,e);if(p.size===1){mov=0;ini0=e.target.closest?.('.pin')?.dataset.id}else mov=99;cancelAnimationFrame(anim)});
 svg.addEventListener('pointermove',e=>{const a=p.get(e.pointerId);if(!a)return;const k=cam.w/W,dx=e.clientX-a.clientX,dy=e.clientY-a.clientY;mov+=Math.abs(dx)+Math.abs(dy);
  if(p.size===2){const o=[...p.values()].find(q=>q.pointerId!==e.pointerId),d0=Math.hypot(a.clientX-o.clientX,a.clientY-o.clientY),d1=Math.hypot(e.clientX-o.clientX,e.clientY-o.clientY);if(d0&&d1)cam.w=lim(cam.w*d0/d1)}
  else if(mov>6){cam.x-=dx*k;cam.y-=dy*k}p.set(e.pointerId,e);if(mov>6)pinta()});
 const fuera=e=>{if(!p.delete(e.pointerId)||p.size||e.type!=='pointerup'||mov>6)return;const[lat,lng]=ll(...aUni(e));toca(lat,lng,ini0)};
 svg.addEventListener('pointerup',fuera);svg.addEventListener('pointercancel',fuera);
 svg.addEventListener('wheel',e=>{e.preventDefault();cancelAnimationFrame(anim);const[x,y]=aUni(e),w=lim(cam.w*Math.exp(Math.max(-60,Math.min(60,e.deltaY))*.004)),f=w/cam.w;cam={x:x+(cam.x-x)*f,y:y+(cam.y-y)*f,w};pinta()},{passive:false})}
function lim(w){return Math.max(110,Math.min(1400,w))}
const km=(a,b,c,d)=>{const r=Math.PI/180,h=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return 12742*Math.asin(Math.sqrt(h))};
const toca=(lat,lng,id)=>{
 if(prac){if(prac.fase==='donde'){prac.marca=[lat,lng];prac.km=km(lat,lng,prac.e.lat,prac.e.lng);prac.okL=prac.km<=30;revela()}return}
 if(vista==='form'){leeForm();form.amb='punto';form.lat=+lat.toFixed(4);form.lng=+lng.toFixed(4);const c=Object.entries(LUGARES).map(([n,q])=>[km(lat,lng,...q),n]).sort((a,b)=>a[0]-b[0])[0];if(!form.l||LUGARES[form.l])form.l=c[0]<9?c[1]:'';$('ev-lugar').value=form.l;document.querySelector('[name=amb][value=punto]').checked=true;ambito();pines();return}
 if(id){const l=visibles(),a=evs.find(e=>e.id===id),g=l.filter(e=>e.amb==='punto'&&e.lat?.toFixed(2)===a.lat.toFixed(2)&&e.lng?.toFixed(2)===a.lng.toFixed(2));para();elige(sel===id?g[(g.findIndex(e=>e.id===id)+1)%g.length].id:id)}};

/* ---------- línea de tiempo ---------- */
const linea=()=>{const l=visibles(),px=new Map();let x=0,h='';
 for(const[n,a,b]of ERAS){const x0=x,an=[...new Map(l.flatMap(e=>[[ini(e),1],...(fin(e)!=null?[[fin(e),0]]:[])]).filter(([t])=>t>=a&&t<b).sort((p,q)=>p[1]-q[1])).entries()].sort((p,q)=>p[0]-q[0]);x+=14;let u=null;
  for(const[t,es]of an){if(u!=null)x+=(es?64:26)+Math.min(50,Math.log1p(t-u)*11);px.set(t,x);u=t}
  x=Math.max(x+(an.some(q=>q[1])?205:20),x0+225);h+=`<div class="era" style="left:${x0}px;width:${x-x0}px"><div><span>${n}</span></div>${an.length?'':'<small>Todavía sin eventos</small>'}</div>`}
 const carril=(ls,x,w)=>{let i=ls.findIndex(f=>f<=x);if(i<0)i=ls.push(0)-1;ls[i]=x+w+8;return i},per=[],pun=[],pos=[];
 for(const e of l){const x=px.get(ini(e)),lp=fin(e)!=null,w=lp?Math.max(130,px.get(fin(e))-x):Math.min(205,62+e.t.length*7+(e.dom?14:0));pos.push([e,x,w,lp,carril(lp?per:pun,x,w)])}
 h+=pos.map(([e,x,w,lp,c])=>`<button class="ev ${lp?'per':''} ${e.id===sel?'sel':''} ${e.dom?'dom':''}" data-id="${esc(e.id)}" title="${esc(e.t)}" style="--k:${tipo(e)[1]};left:${x}px;width:${w}px;top:${38+(c+(lp?0:per.length))*38}px"><i></i><b>${esc(corto(e))}</b><span>${esc(e.t)}</span></button>`).join('');
 const t=$('tl');t.style.width=x+'px';t.style.height=44+Math.max(2,per.length+pun.length)*38+'px';t.innerHTML=h;
 $('cuenta').textContent=evs.length?`${evs.length} ${evs.length===1?'evento':'eventos'}, ${evs.filter(e=>e.dom).length} aprendidos`:''};
const centra=()=>{const b=document.querySelector('.ev.sel'),s=$('scr');if(b)s.scrollTo({left:b.offsetLeft-s.clientWidth/2+Math.min(b.offsetWidth,300)/2,top:b.offsetTop-70,behavior:quieto?'auto':'smooth'})};
$('tl').addEventListener('click',e=>{const b=e.target.closest('.ev');if(b){para();elige(b.dataset.id)}});
$('scr').addEventListener('wheel',e=>{const s=$('scr');if(!e.deltaX&&!e.shiftKey&&s.scrollHeight<=s.clientHeight+2){s.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});

/* ---------- selección y reproducción ---------- */
const elige=(id)=>{const e=evs.find(q=>q.id===id);if(!e)return;const a=evs.find(q=>q.id===sel);previo=a&&a!==e?a:null;sel=id;vista='detalle';form=null;linea();centra();pines(true);ruta(previo,e);
 $('anio').textContent=anio(e.a);if(!quieto)$('anio').animate([{transform:'translateY(18px)',opacity:0},{transform:'none',opacity:1}],{duration:450,easing:'ease-out'});
 aviso(e.amb==='fuera'?'Fuera del mapa: '+(e.l||'otro país'):e.amb==='pais'?'En todo el país':'');vuela(e.amb==='punto'&&e.lat!=null?cerca(e.lat,e.lng):casa());panel()};
const para=()=>{clearTimeout(tocando);tocando=null;document.body.classList.remove('play');$('b-play').textContent='Reproducir'};
const toca1=()=>{const l=visibles(),i=l.findIndex(e=>e.id===sel);if(i>=l.length-1){para();pines();return}elige(l[i+1].id);tocando=setTimeout(toca1,4200)};
$('b-play').onclick=()=>{if(tocando){para();pines();return}const l=visibles();if(!l.length)return toast('Agrega eventos para reproducirlos.');if(prac)salePrac();document.body.classList.add('play');$('b-play').textContent='Pausar';const i=l.findIndex(e=>e.id===sel);if(i<0||i===l.length-1){sel=null}tocando=1;toca1()};
const mueve=d=>{const l=visibles();if(!l.length)return;para();const i=l.findIndex(e=>e.id===sel);elige(l[Math.max(0,Math.min(l.length-1,i<0?0:i+d))].id)};
addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select')||vista!=='detalle'||prac)return;if(e.key==='ArrowRight')mueve(1);if(e.key==='ArrowLeft')mueve(-1)});

/* ---------- panel ---------- */
const P=h=>{const p=$('panel');p.innerHTML=`<div class="ent">${h}</div>`;p.scrollTop=0};
const panel=()=>{
 if(prac)return;if(vista==='form')return pForm();if(vista==='resumen')return pRes();
 if(fallo&&!evs.length)return P(`<h2>No se pudo abrir tu base de datos</h2><p>${esc(fallo)}</p>`);
 if(!listo)return P('<p class="mut">Cargando tus eventos…</p>');
 const l=visibles(),e=evs.find(q=>q.id===sel);
 if(!evs.length){P('<h2>Tu línea de tiempo empieza aquí</h2><p>Lee una sección del resumen y agrega lo que ocurrió: qué, cuándo y dónde. Cada evento aparecerá en la línea de tiempo y en el mapa.</p><div class="fila"><button class="pri" id="v-add">Agregar mi primer evento</button><button id="v-res">Elegir del resumen</button></div>');$('v-add').onclick=()=>abre();$('v-res').onclick=()=>$('b-res').onclick();return}
 if(vista==='temporal')return pTemporal();
 if(!e){P('<h2>Elige un evento</h2><p>Toca uno en la línea de tiempo o en el mapa, o pulsa Reproducir para recorrerlos en orden.</p>');return}
 const i=l.indexOf(e);
 P(`${temporal.vuelve?'<button id="d-vol" class="volver">‹ Línea temporal</button>':''}<span class="tipo" style="background:${tipo(e)[1]}">${tipo(e)[0]}</span><h2>${esc(e.t)}</h2><p class="fecha">${esc(fecha(e))}</p><p><strong>${esc(e.amb==='pais'?'En todo el país':e.l||'Lugar marcado en el mapa')}</strong></p>${e.r?`<p>${esc(e.r)}</p>`:''}${e.n?`<p class="nota">${esc(e.n)}</p>`:''}${e.p?`<p class="mut">Página ${esc(e.p)} del resumen</p>`:''}
 <div class="fila"><button id="d-ant" ${i<=0?'disabled':''}>Anterior</button><button id="d-sig" ${i<0||i>=l.length-1?'disabled':''}>Siguiente</button></div>
 <label class="ck"><input type="checkbox" id="d-dom" ${e.dom?'checked':''}>Ya me lo sé</label>
 <div class="fila"><button id="d-ed">Editar</button><button id="d-bo">Borrar</button></div>`);
 if($('d-vol'))$('d-vol').onclick=()=>{abreLista('temporal');$('panel').scrollTop=temporal.y;[...document.querySelectorAll('[data-ev]')].find(b=>b.dataset.ev===sel)?.focus({preventScroll:true})};
 $('d-ant').onclick=()=>mueve(-1);$('d-sig').onclick=()=>mueve(1);$('d-ed').onclick=()=>{para();abre(e)};
 $('d-dom').onchange=v=>guarda({...e,dom:v.target.checked});
 $('d-bo').onclick=async()=>{para();borrado=e;const sig=l[i+1]||l[i-1];if(await escribe(()=>col.doc(e.id).delete())){evs=evs.filter(q=>q.id!==e.id);sel=null;if(sig)elige(sig.id);else refresca();toast('Evento borrado.','Deshacer',()=>guarda(borrado).then(()=>elige(borrado.id)))}}};

const escribe=async f=>{if(!col){toast(fallo||'Todavía no hay conexión con la base de datos.');return false}try{await f();return true}catch(e){toast(e.code==='quota_exceeded'?'La base de datos está llena.':'No se pudo guardar. Inténtalo de nuevo.');return false}};
const guarda=async e=>{const{id,...d}=e;for(const k in d)if(d[k]==null||d[k]==='')delete d[k];const ok=await escribe(()=>col.doc(id).set(d));if(ok){evs=[...evs.filter(q=>q.id!==id),{id,...d}];refresca()}return ok};
const refresca=()=>{linea();if(!prac&&vista!=='form')pines();if(!prac&&vista==='detalle')panel()};

const abre=(e)=>{para();if(prac)salePrac();form=e?{...e}:{k:'politica',amb:'punto'};vista='form';$('ruta').removeAttribute('d');$('anio').textContent='';aviso('Toca el mapa para marcar el lugar');panel();pines();vuela(form.lat!=null&&form.amb==='punto'?cerca(form.lat,form.lng):casa())};
const fch=(s,t)=>{const a=form['a'+s];return`<fieldset><legend>${t}</legend><div class="f3"><input id="ev-a${s}" type="number" inputmode="numeric" min="1" step="1" placeholder="Año" aria-label="Año" value="${a==null?'':Math.abs(a)}"><select id="ev-e${s}" aria-label="Era"><option value="1">d. C.</option><option value="-1" ${a<0?'selected':''}>a. C.</option></select><select id="ev-m${s}" aria-label="Mes"><option value="">Mes</option>${MES.map((m,i)=>`<option value="${i+1}" ${form['m'+s]===i+1?'selected':''}>${m}</option>`).join('')}</select><input id="ev-d${s}" type="number" inputmode="numeric" min="1" max="31" placeholder="Día" aria-label="Día" value="${esc(form['d'+s]??'')}"></div></fieldset>`};
const pForm=()=>{const f=form,ed=evs.some(e=>e.id===f.id);
 P(`<h2>${ed?'Editar evento':'Nuevo evento'}</h2><form id="fm" novalidate>
 <div class="campo"><label for="ev-t">¿Qué ocurrió?</label><input id="ev-t" maxlength="140" value="${esc(f.t)}" placeholder="Batalla de Santa Rosa"></div>
 <div class="campo"><label for="ev-k">Tipo</label><select id="ev-k">${Object.entries(TIPOS).map(([k,v])=>`<option value="${k}" ${f.k===k?'selected':''}>${v[0]}</option>`).join('')}</select></div>
 ${fch('','¿Cuándo? El mes y el día son opcionales')}
 <label class="ck"><input type="checkbox" id="ev-per" ${f.a2!=null?'checked':''}>Fue un periodo (presidencia, guerra, época)</label>
 <div id="ev-fin" ${f.a2!=null?'':'hidden'}>${fch('2','¿Cuándo terminó?')}</div>
 <label class="ck"><input type="checkbox" id="ev-ca" ${f.ca?'checked':''}>Fecha aproximada</label>
 <fieldset><legend>¿Dónde?</legend>${[['punto','En un lugar'],['pais','En todo el país'],['fuera','Fuera del mapa']].map(([v,t])=>`<label class="ck"><input type="radio" name="amb" id="ev-amb-${v}" value="${v}" ${f.amb===v?'checked':''}>${t}</label>`).join('')}
 <div id="ev-dl"><input id="ev-lugar" list="lugares" maxlength="90" value="${esc(f.l)}" placeholder="Nombre del lugar" aria-label="Nombre del lugar"><datalist id="lugares">${Object.keys(LUGARES).map(l=>`<option value="${esc(l)}">`).join('')}</datalist><span class="mut" id="ev-pista"></span></div></fieldset>
 <div class="campo"><label for="ev-r">Lo que quiero recordar</label><textarea id="ev-r" maxlength="3000">${esc(f.r)}</textarea></div>
 <div class="campo"><label for="ev-n">Aviso o duda (opcional)</label><input id="ev-n" maxlength="300" value="${esc(f.n)}"></div>
 <div class="campo"><label for="ev-p">Página del resumen (opcional)</label><input id="ev-p" type="number" min="1" inputmode="numeric" value="${esc(f.p)}"></div>
 <p class="err" id="ev-err" role="alert" hidden></p>
 <div class="fila"><button type="button" id="ev-can">Cancelar</button><button class="pri" id="ev-ok">Guardar</button></div></form>`);
 ambito();
 $('ev-per').onchange=e=>{$('ev-fin').hidden=!e.target.checked};
 $('ev-k').onchange=()=>{leeForm();pines()};
 for(const r of document.querySelectorAll('[name=amb]'))r.onchange=()=>{leeForm();ambito();pines()};
 $('ev-lugar').oninput=()=>{leeForm();const c=LUGARES[form.l];if(c&&form.amb==='punto'){[form.lat,form.lng]=c;pines();vuela(cerca(...c))}ambito()};
 $('ev-can').onclick=()=>{vista='detalle';form=null;aviso('');if(sel)elige(sel);else{panel();pines();vuela(casa())}};
 $('fm').onsubmit=async ev=>{ev.preventDefault();leeForm();const m=valida(form);$('ev-err').hidden=!m;$('ev-err').textContent=m||'';if(m)return;
  const e={...form,id:form.id&&evs.some(q=>q.id===form.id)?form.id:'e'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)};if(e.amb!=='punto'){delete e.lat;delete e.lng}if(e.amb==='pais')delete e.l;
  $('ev-ok').disabled=true;if(await guarda(e)){$('buscar-tl').value='';$('filtro-tl').value='';elige(e.id);toast('Guardado en tu línea de tiempo.')}else if($('ev-ok'))$('ev-ok').disabled=false}};
const ambito=()=>{if(!$('ev-dl'))return;$('ev-dl').hidden=form.amb==='pais';$('ev-pista').textContent=form.amb!=='punto'?'':form.lat==null?'Elige un lugar de la lista o toca el mapa.':'Marcado en el mapa. Tócalo para moverlo.'};
const num=i=>{const v=$(i).value.trim();return v===''?undefined:Math.trunc(+v)};
const leeForm=()=>{if(!$('fm'))return;const f=form;f.t=$('ev-t').value.trim();f.k=$('ev-k').value;f.l=$('ev-lugar').value.trim();f.r=$('ev-r').value.trim();f.n=$('ev-n').value.trim();f.p=num('ev-p');f.ca=$('ev-ca').checked?1:undefined;f.amb=document.querySelector('[name=amb]:checked')?.value||'punto';
 for(const s of['','2']){const v=num('ev-a'+s),on=!s||$('ev-per').checked;f['a'+s]=on&&v!=null?v*$('ev-e'+s).value:undefined;f['m'+s]=on?num('ev-m'+s):undefined;f['d'+s]=on?num('ev-d'+s):undefined}f.per=$('ev-per').checked||undefined};
const valida=f=>{const per=f.per;delete f.per;if(!f.t)return'Escribe qué ocurrió.';if(!f.a)return'Escribe el año.';if(per&&!f.a2)return'Escribe el año en que terminó.';
 for(const s of['','2']){const a=f['a'+s],m=f['m'+s],d=f['d'+s];if(a==null)continue;if(a>new Date().getFullYear()+10)return'Revisa el año.';if(d!=null&&!m)return'Elige el mes para ese día.';if(d!=null&&(d<1||d>new Date(2000,m,0).getDate()))return'Ese día no existe en ese mes.'}
 if(f.a2!=null&&fin(f)<ini(f))return'El final no puede ser anterior al inicio.';if(f.amb==='punto'&&f.lat==null)return'Marca el lugar: elígelo de la lista o toca el mapa.';return''};

const pRes=()=>{const ya=new Set(evs.map(e=>e.src));P(`<h2>Eventos del resumen</h2><p>Encontré ${CATALOGO.length} fechas en el PDF. Cuando leas una, tócala: se abre el formulario ya lleno para que lo revises y lo guardes con tus palabras.</p>`+ERAS.map(([n,a,b])=>{const l=CATALOGO.filter(e=>ini(e)>=a&&ini(e)<b).sort((p,q)=>ini(p)-ini(q));return`<h3>${n}</h3>`+l.map(e=>`<button class="sug ${ya.has(e.id)?'ya':''}" data-c="${e.id}" ${ya.has(e.id)?'disabled':''}><b>${esc(anio(e.a))}</b><span>${esc(e.t)}<br><span class="mut">${ya.has(e.id)?'Ya está en tu línea':'Página '+e.p+(e.n?', con aviso':'')}</span></span></button>`).join('')}).join(''))};
$('panel').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b){const{id,...c}=CATALOGO.find(q=>q.id===b.dataset.c);abre({...c,src:id})}});
// Todos los eventos guardados, en orden de fecha y agrupados por época.
const pTemporal=()=>{const l=orden();P(`<h2>Línea temporal</h2><p>${l.length===1?'Tu evento guardado':`Tus ${l.length} eventos guardados, en orden de fecha`}. Toca uno para verlo en el mapa.</p>`+ERAS.map(([n,a,b])=>{const g=l.filter(e=>ini(e)>=a&&ini(e)<b);return g.length?`<h3>${n}</h3>`+g.map(e=>`<div class="hito"><button class="sug" data-ev="${esc(e.id)}"><b>${esc(corto(e))}</b><span>${esc(e.t)}${e.dom?' <i class="sabe" role="img" aria-label="Ya me lo sé" title="Ya me lo sé">✓</i>':''}<br><span class="mut">${esc([e.m||e.m2?fecha(e):e.ca?'Fecha aproximada':'',e.amb==='pais'?'En todo el país':e.l].filter(Boolean).join(' · '))}</span></span></button>${e.r?`<div class="desc ${temporal.abiertas.has(e.id)?'abierta':''}"><span id="r-${esc(e.id)}">${esc(e.r)}</span><button data-mas="${esc(e.id)}" aria-controls="r-${esc(e.id)}"></button></div>`:''}</div>`).join(''):''}).join(''));mideDesc()};
// «Ver más» solo aparece si la descripción no cabe en una línea.
const mideDesc=()=>{const l=[...document.querySelectorAll('.desc')];for(const d of l)d.classList.add('mide');const corta=l.map(d=>d.firstChild.scrollWidth>d.firstChild.clientWidth);
 l.forEach((d,i)=>{const b=d.lastChild,ab=d.classList.contains('abierta');d.classList.remove('mide');b.hidden=!corta[i];b.textContent=ab?'Ver menos':'Ver más';b.setAttribute('aria-expanded',ab)})};
{let w=0;new ResizeObserver(([q])=>{if(q.contentRect.width!==w){w=q.contentRect.width;mideDesc()}}).observe($('panel'))}
document.fonts?.ready.then(()=>mideDesc());
$('panel').addEventListener('click',e=>{const m=e.target.closest('[data-mas]');if(m){const id=m.dataset.mas,ab=m.parentNode.classList.toggle('abierta');temporal.abiertas[ab?'add':'delete'](id);m.textContent=ab?'Ver menos':'Ver más';m.setAttribute('aria-expanded',ab);return}
 const b=e.target.closest('[data-ev]');if(!b)return;temporal.vuelve=true;temporal.y=$('panel').scrollTop;if(!visibles().some(q=>q.id===b.dataset.ev))$('buscar-tl').value=$('filtro-tl').value='';elige(b.dataset.ev)});
const abreLista=v=>{temporal.vuelve=false;para();if(prac)salePrac();vista=v;form=null;aviso('');$('ruta').removeAttribute('d');panel();pines();vuela(casa())};
$('b-res').onclick=()=>abreLista('resumen');$('b-tem').onclick=()=>abreLista('temporal');
$('b-add').onclick=()=>abre();
/* ---------- menú (móvil) ---------- */
{const b=$('b-menu'),m=$('menu'),pon=on=>{m.classList.toggle('abierto',on);b.setAttribute('aria-expanded',on);b.setAttribute('aria-label',on?'Cerrar menú':'Abrir menú')};
 b.onclick=()=>pon(!m.classList.contains('abierto'));m.addEventListener('click',()=>pon(false));
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('#menu,#b-menu'))pon(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&m.classList.contains('abierto')){pon(false);b.focus()}})}

/* ---------- práctica ---------- */
const mezcla=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
$('b-prac').onclick=()=>{if(prac)return salePrac();para();temporal.vuelve=false;if(evs.length<3)return toast('Agrega al menos 3 eventos para practicar.');const m=mezcla(evs);prac={mazo:[...m.filter(e=>!e.dom),...m.filter(e=>e.dom)].slice(0,10),i:-1,ok:0,tot:0};document.body.classList.add('practica');$('b-prac').textContent='Salir';vista='practica';form=null;$('ruta').removeAttribute('d');$('anio').textContent='';sigue()};
const salePrac=()=>{prac=null;document.body.classList.remove('practica');$('b-prac').textContent='Practicar';vista='detalle';aviso('');linea();panel();pines();vuela(casa())};
const sigue=()=>{prac.i++;const e=prac.mazo[prac.i];prac.marca=null;prac.fase='cuando';prac.e=e;aviso('');vuela(casa());
 if(!e){prac.fase='';pines();P(`<h2>${prac.ok} de ${prac.tot} respuestas correctas</h2><p>Los eventos que acertaste por completo quedaron marcados como aprendidos. En la próxima ronda saldrán primero los demás.</p><div class="fila"><button id="p-sal">Terminar</button><button class="pri" id="p-otra">Otra ronda</button></div>`);$('p-sal').onclick=salePrac;$('p-otra').onclick=()=>{salePrac();$('b-prac').onclick()};return}
 const c=corto(e),ot=[...new Set([...evs,...CATALOGO].sort((a,b)=>Math.abs(a.a-e.a)-Math.abs(b.a-e.a)).map(corto))].filter(x=>x!==c).slice(0,7);prac.ops=mezcla([c,...mezcla(ot).slice(0,3)]);
 pines();P(`<p class="mut">Pregunta ${prac.i+1} de ${prac.mazo.length}</p><h2>${esc(e.t)}</h2><p>¿Cuándo ocurrió?</p><div class="op">${prac.ops.map((o,i)=>`<button data-o="${i}">${esc(o)}</button>`).join('')}</div><div id="p-mas"></div>`);
 for(const b of document.querySelectorAll('[data-o]'))b.onclick=()=>{prac.tot++;prac.okF=prac.ops[b.dataset.o]===c;if(prac.okF)prac.ok++;for(const q of document.querySelectorAll('[data-o]')){q.disabled=true;if(prac.ops[q.dataset.o]===c)q.className='si';else if(q===b)q.className='no'}
  if(e.amb==='punto'){prac.fase='donde';prac.tot++;$('p-mas').innerHTML='<p><strong>¿Dónde? Toca el lugar en el mapa.</strong></p>';aviso('Toca el mapa donde ocurrió');pines()}else{prac.okL=true;revela()}}};
const revela=()=>{const e=prac.e;prac.fase='fin';if(e.amb==='punto'){if(prac.okL)prac.ok++;const a=xy(e.lat,e.lng),b=xy(...prac.marca);vuela({x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,w:lim(Math.max(360,Math.abs(a[0]-b[0])*1.7,Math.abs(a[1]-b[1])*1.7*W/H))})}aviso('');pines();const bien=prac.okF&&prac.okL;
 $('p-mas').innerHTML=`${e.amb==='punto'?`<p><strong>${prac.okL?'¡Bien ubicado!':'Fue en otro lugar.'}</strong> ${esc(e.l||'')}, a ${Math.round(prac.km)} km de tu marca.</p>`:''}<p class="fecha">${esc(fecha(e))}</p><p>${esc(e.r)}</p><button class="pri" id="p-sig">${prac.i===prac.mazo.length-1?'Ver resultado':'Siguiente'}</button>`;$('p-sig').onclick=sigue;$('p-sig').scrollIntoView({block:'nearest'});
 if(bien!==!!e.dom){const v=evs.find(q=>q.id===e.id);if(v)guarda({...v,dom:bien})}};

/* ---------- utilidades y arranque ---------- */
let tt;const toast=(s,b,f)=>{const t=$('toast');clearTimeout(tt);t.textContent=s;if(b){const x=document.createElement('button');x.id='t-accion';x.textContent=b;x.onclick=()=>{t.hidden=true;f()};t.append(x)}t.hidden=false;tt=setTimeout(()=>t.hidden=true,b?9000:3500)};
window.avisa=toast;
$('filtro-tl').innerHTML='<option value="">Todos los tipos</option>'+Object.entries(TIPOS).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('');
$('buscar-tl').oninput=$('filtro-tl').onchange=()=>{para();linea();if(vista==='detalle'){pines();panel()}};
$('z-mas').onclick=()=>vuela({...cam,w:lim(cam.w/1.6)},350);$('z-menos').onclick=()=>vuela({...cam,w:lim(cam.w*1.6)},350);$('z-casa').onclick=()=>vuela(casa(),700);
if(document.fullscreenEnabled){const b=$('b-full'),pinta=()=>{const on=!!document.fullscreenElement,t=on?'Salir de pantalla completa':'Pantalla completa';b.title=t;b.setAttribute('aria-label',t);b.querySelector('path').setAttribute('d',on?'M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6':'M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6')};
 b.hidden=false;pinta();document.addEventListener('fullscreenchange',pinta);b.onclick=()=>(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('El navegador no permitió la pantalla completa.'))}
$('rueda').innerHTML='<circle r="49" fill="#fff"/><circle r="45" fill="#c8102e"/>'+[...Array(12)].map((_,i)=>`<g transform="rotate(${i*30})"><path d="M0-10Q13-26 0-43Q-13-26 0-10" fill="${i%2?'#fff':'#f2a900'}"/><circle cy="-38" r="3" fill="#1550a8" transform="rotate(15)"/></g>`).join('')+'<circle r="10" fill="#1550a8"/><circle r="4" fill="#fff"/>';
const medida=new ResizeObserver(()=>{const r=svg.getBoundingClientRect(),pri=W===1;if(!r.width||!r.height)return;const antes=casa().w;W=r.width;H=r.height;if(pri)cam=casa();else cam.w=lim(cam.w*casa().w/antes);pinta()});medida.observe(svg);

/* ---------- barras entre secciones (móvil) ---------- */
{const SEC=['mapa','panel','linea'].map($),BAR=[0,1].map(i=>$('barra-'+i)),clave='naturalicr:secciones',alto=()=>SEC.map(s=>s.getBoundingClientRect().height);
 const pon=v=>{v.forEach((q,i)=>document.body.style.setProperty('--s'+i,q+'fr'));const t=v[0]+v[1]+v[2];BAR.forEach((b,i)=>b.setAttribute('aria-valuenow',Math.round((i?v[0]+v[1]:v[0])/t*100)))};
 const guardaTam=()=>localStorage.setItem(clave,JSON.stringify(alto().map(q=>Math.round(q))));
 const inicial=()=>{localStorage.removeItem(clave);pon([33,38,29])};
 // Mueve la barra i dy píxeles; al llegar al mínimo de una sección, empuja a la siguiente.
 const reparte=(h,i,dy)=>{const v=[...h],min=Math.min(96,(h[0]+h[1]+h[2])*.2),crece=dy>0?i:i+1,orden=dy>0?[1,2].slice(i):[0,1].slice(0,i+1).reverse();let falta=Math.abs(dy);
  for(const j of orden){const q=Math.min(falta,Math.max(0,v[j]-min));v[j]-=q;v[crece]+=q;falta-=q}pon(v)};
 BAR.forEach((b,i)=>{let y0=0,h0=null,ult=0,movio=false;
  b.addEventListener('pointerdown',e=>{if(h0)return;b.setPointerCapture(e.pointerId);y0=e.clientY;h0=alto();movio=false;b.classList.add('mueve')});
  b.addEventListener('pointermove',e=>{if(!h0||!b.hasPointerCapture(e.pointerId))return;const dy=e.clientY-y0;if(!movio&&Math.abs(dy)<4)return;movio=true;reparte(h0,i,dy)});
  b.addEventListener('lostpointercapture',()=>{h0=null;b.classList.remove('mueve');if(movio){guardaTam();ult=0}else if(performance.now()-ult<350){inicial();ult=0}else ult=performance.now()});
  b.addEventListener('keydown',e=>{const d={ArrowUp:-24,ArrowDown:24}[e.key];if(!d)return;e.preventDefault();reparte(alto(),i,d);guardaTam()})});
 let v=null;try{v=JSON.parse(localStorage.getItem(clave))}catch{}
 if(Array.isArray(v)&&v.length===3&&v.every(q=>q>=1))pon(v);else inicial()}
linea();
const hot=window.claude?.hot;hot?.snapshot?.(()=>{if(vista==='form')leeForm();return JSON.parse(JSON.stringify({sel,vista:prac?'detalle':vista,form}))});
let guardado=null;const vuelve=d=>{if(d?.vista)guardado=d};if(hot?.ready)hot.ready(vuelve);else vuelve(hot?.data);
const datos=s=>{const pri=!listo&&(!s.metadata.fromCache||s.docs.length);evs=s.docs.map(d=>({id:d.id,...d.data()})).filter(e=>Number.isFinite(e.a)&&e.a&&typeof e.t==='string');
 if(pri){listo=true;if(guardado?.vista==='form'&&guardado.form){sel=guardado.sel;linea();abre(guardado.form);return}const p=evs.find(e=>e.id===guardado?.sel)||orden()[0];if(vista==='detalle'){if(p)elige(p.id);else{linea();panel()}return}}
 if(sel&&!evs.some(e=>e.id===sel))sel=null;linea();if(prac||vista==='form')return;pines();if(vista==='resumen'||vista==='temporal'){const y=$('panel').scrollTop;panel();$('panel').scrollTop=y}else if(!tocando)panel()};
(async()=>{const espera=setTimeout(()=>{if(!listo){fallo='La conexión está tardando. Tus eventos aparecerán aquí en cuanto responda.';panel()}},10000);
 let db=null;try{db=window.claude?await window.claude.use?.('db'):await window.abreAlmacen()}catch(e){console.error(e)}if(!db){clearTimeout(espera);listo=true;fallo='Revisa tu conexión y vuelve a abrir la página.';panel();return}
 col=db.collection('eventos');col.onSnapshot(s=>{if(!s.metadata.fromCache){clearTimeout(espera);fallo=''}datos(s)},()=>{clearTimeout(espera);listo=true;col=null;fallo='Se perdió la conexión con la base de datos. Vuelve a abrir la página.';panel();toast(fallo)})})();
}
