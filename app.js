let PLAN=[];
let ALL={semanas:[],comps:[],temps:[],alum:[],coms:[],mesos:[],micros:[]};
let REALCOACH=false;
function aplicarVista(){isCoach=REALCOACH&&!S.verComo;S.alumnos=S.verComo?ALL.alum.filter(x=>x.id===S.verComo):ALL.alum;S.coms=S.verComo?ALL.coms.filter(x=>x.alumno_id===S.verComo):ALL.coms}
const D=['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'],CATS={circuitos:'Circuitos',fuerza:'Fuerza',variab:'Variabilidad',mental:'Trabajo mental',estres:'Estrés en competición'};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const pd=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const add=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const fm=(s,o)=>pd(s).toLocaleDateString('es',o||{day:'numeric',month:'short'});
const dd=(a,b)=>Math.round((pd(a)-pd(b))/864e5);
const NADA={f:'',sem:'',macro:'',meso:'',mic:'',fl:0,obj:''};
const cw=()=>[...PLAN].reverse().find(p=>p.f<=iso(new Date()))||PLAN[0]||NADA;
const now=new Date();
const S={tab:'inicio',nw:1,coms:[],vista:'semana',sub:'semanas',temp:null,T:null,verComo:null,tf:{nombre:'',inicio:'',fin:'',activar:true},tform:false,lm:'',lmOk:false,modo:'login',alumnos:[],comps:[],clases:{},bib:[],wk:0,wkSet:false,cal:{y:now.getFullYear(),m:now.getMonth()},bc:'circuitos',ed:null,f:{},nc:null};
let sb=null,sess=null,isCoach=false;
const CL=k=>S.clases[k]||{};
const $=s=>document.querySelector(s);
const TB={clases:'clases',comps:'competiciones',alumnos:'alumnos',biblioteca:'biblioteca'};
const toRow=(c,id,o)=>c==='clases'?{fecha:id,items:o.items||[],flechas:o.flechas||'',fis:o.fis||'',notas:o.notas||'',ses:o.ses||'',entreno:!!o.entreno}
 :c==='comps'?{id,nombre:o.nombre,fecha:o.fecha,fin:o.fin||null}
 :c==='alumnos'?{id,nombre:o.nombre,cat:o.cat||'',equipo:o.equipo||{},notas:o.notas||'',email:(o.email||'').trim().toLowerCase()||null}
 :{id,cat:o.cat,titulo:o.titulo,descr:o.desc||''};
let lt;const reload=()=>{clearTimeout(lt);lt=setTimeout(load,200)};
const W=async(c,id,o)=>{const{error}=await sb.from(TB[c]).upsert(toRow(c,id,o));if(error){console.error(error);alert('No se pudo guardar: '+error.message)}else reload()};
const Del=async(c,id)=>{const{error}=await sb.from(TB[c]).delete().eq(c==='clases'?'fecha':'id',id);if(error)alert('No se pudo borrar: '+error.message);else reload()};
const save=(k,p)=>{const c={items:[],...CL(k),...p};S.clases[k]=c;W('clases',k,c)};

function vInicio(){const t=iso(new Date()),w=cw(),cl=CL(t);
 const nx=S.comps.filter(c=>c.fecha>=t).sort((a,b)=>a.fecha.localeCompare(b.fecha))[0];
  return `<div class=grid>
 <div class=card><h3>Próxima competición</h3>${nx?`<p class=big>${esc(nx.nombre)}</p><p class=mu>${fm(nx.fecha,{day:'numeric',month:'long'})} · en ${dd(nx.fecha,t)} días</p>`:'<p class=mu>Sin competiciones en el calendario.</p>'}</div>
 <div class=card><h3>Semana ${w.sem}</h3><p class=big>${esc(w.meso)||'Sin ciclo definido'}</p><p class=mu>${esc(w.mic)}${w.macro?' · '+esc(w.macro):''}${w.fl?' · '+w.fl+' flechas':''}</p>${w.obj?`<pre class=mu>${esc(w.obj)}</pre>`:''}</div>
 <div class=card><h3>Hoy</h3>${cl&&(cl.items||[]).length?'<ul>'+cl.items.map(i=>'<li>'+esc(i)+'</li>').join('')+'</ul>':'<p class=mu>Sin ejercicios planificados.</p>'}</div>
 ${isCoach?temporadasCard():''}${isCoach?`<div class=card><h3>Arqueros</h3><p class=big>${S.alumnos.length}</p></div>`:''}</div>`}

const colCiclo=(n,tipo)=>{const x=(tipo==='meso'?ALL.mesos:ALL.micros).find(z=>z.nombre===n);return x?x.color:'#d9d9d9'};
const ciclosDe=tipo=>tipo==='meso'?ALL.mesos:ALL.micros;
const txtCiclo=c=>{const r=parseInt(c.slice(1,3),16),g=parseInt(c.slice(3,5),16),b=parseInt(c.slice(5,7),16);return (r*299+g*587+b*114)/1000>150?'#111':'#fff'};
const chip=(n,lab,vacio,tipo)=>n?`<span class=wb style="background:${colCiclo(n,tipo)};color:${txtCiclo(colCiclo(n,tipo))}">${lab}${esc(n)}</span>`:`<span class=wb2>${vacio}</span>`;
const sty=(n,tipo)=>n?`style="background:${colCiclo(n,tipo)};color:${txtCiclo(colCiclo(n,tipo))}"`:'';
const PAR=s=>{const m=/^(?:(.*?) — )?([\d.]+)×([\d.]+)(?: a ([\d.]+) m)?$/.exec(s);return m?{ex:m[1]||'',ser:m[2],fl:m[3],m:m[4]||''}:{ex:s,ser:'',fl:'',m:''}};
function colorEd(){
 if(!isCoach)return '';
 return `<details class=card><summary><b>Colores de mesociclos y microciclos</b></summary>${['meso','micro'].map(tp=>`<h3>${tp==='meso'?'Mesociclos':'Microciclos'}</h3><div class=row style="flex-wrap:wrap">${ciclosDe(tp).map(x=>`<label class=row><input type=color value="${x.color}" data-cc="${tp}|${esc(x.nombre)}" style="width:44px;padding:2px"> ${esc(x.nombre)}</label>`).join('')}</div>`).join('')}</details>`;
}
function vSemanas(){
 const ed=isCoach,meses={};PLAN.forEach(p=>{const k=p.f.slice(0,7);(meses[k]=meses[k]||[]).push(p)});
  const compOpts=[...new Set([...S.comps.map(c=>c.nombre),...PLAN.map(p=>p.comp)].filter(Boolean))];
 const selCiclo=(p,campo,val)=>{const tipo=campo==='meso'?'meso':'micro';const ops=[...new Set([...ciclosDe(tipo).map(x=>x.nombre),...PLAN.map(x=>x[campo]).filter(Boolean)])];return ed?`<select data-sx=${campo} data-sw="${p.f}" ${sty(val,tipo)}><option value="">—</option>${ops.map(o=>`<option value="${esc(o)}" ${o===val?'selected':''}>${esc(o)}</option>`).join('')}<option value="__o">＋ Otro…</option></select>`:esc(val)};
 const compTxt=p=>compTags(p).replace(/<[^>]+>/g,' ').trim()||'—';
 return `<div class=mgrid>${Object.values(meses).map(ws=>`<div class="card mcard mrow"><div class=mes>${(s=>s.charAt(0).toUpperCase()+s.slice(1))(fm(ws[0].f,{month:'long'}))}</div><div class=mtab><table class=tt><thead><tr><th>Sem</th><th>Fecha</th><th>Mesociclo</th><th>Microciclo</th><th>Competición (calendario)</th></tr></thead><tbody>${ws.map(p=>`<tr><td>${p.sem}</td><td>${fm(p.f)}</td><td>${selCiclo(p,'meso',p.meso)}</td><td>${selCiclo(p,'mic',p.mic)}</td><td>${compTxt(p)}</td></tr>`).join('')}</tbody></table></div></div></div>`).join('')}</div>`+colorEd();
}
function selWeeks(){return `<div class=bar><select data-act=wk><option value="">Ir a semana…</option>${PLAN.map((p,i)=>`<option value="${i}">Sem ${p.sem} · ${fm(p.f)}</option>`).join('')}</select></div>`}
function compTags(w){const cs=ALL.comps.filter(c=>c.fecha<=iso(add(pd(w.f),6))&&(c.fin||c.fecha)>=w.f);return cs.map(c=>`<span class=tag>${esc(c.nombre)}</span>`).join('')}
function weekHead(w,rango){const txt=rango?`${fm(w.f,{day:'numeric',month:'short'})} – ${fm(iso(add(pd(w.f),6)),{day:'numeric',month:'short'})}`:`Semana ${w.sem} · ${fm(w.f,{day:'numeric',month:'long'})}`;return `<div class=wbar style="margin-top:14px"><b>${txt}</b>${chip(w.meso,'Mesociclo: ','Sin mesociclo','meso')}${chip(w.mic,'Microciclo: ','Sin microciclo','micro')}${compTags(w)}</div>`}
function vDias(){
 let h=selWeeks()+'<div class=dias>';
 PLAN.forEach((w,j)=>{const s=pd(w.f);
  const rg=`${fm(w.f,{day:'numeric',month:'short'})} – ${fm(iso(add(s,6)),{day:'numeric',month:'short'})}`;
  h+=`<div id="sem${j}" class="card mcard mrow sweek"><div class=mes>${rg}</div><div class=mtab><div class=wbar style="margin:0 0 6px">${chip(w.meso,'Mesociclo: ','Sin mesociclo','meso')}${chip(w.mic,'Microciclo: ','Sin microciclo','micro')}${compTags(w)}</div><div class=week>`;
  for(let i=0;i<7;i++){const k=iso(add(s,i)),c=CL(k),on=!!c.entreno;
   h+=`<div class=day7><h3>${D[i]} ${fm(k)}</h3><label class=row><input type=checkbox data-dent=${k} ${on?'checked':''} ${isCoach?'':'disabled'} style="width:auto"> Entreno</label>${on?`<label class=mu>Flechas ese día<input type=number min=0 data-dfl=${k} value="${esc(c.flechas||'')}" ${isCoach?'':'disabled'}></label>`:'<p class=mu>Día libre</p>'}</div>`}
  h+='</div></div></div>';});
 return h+'</div>';
}
function vPlanTab(){
 if(!isCoach)return vPlan();
 const subs=[['semanas','1 · Semanas'],['dias','2 · Días'],['ejercicios','3 · Ejercicios']];
 return `<nav>${subs.map(([k,v])=>`<button class="${S.sub===k?'on':''}" data-act=sub data-k=${k}>${v}</button>`).join('')}</nav>`+(S.sub==='semanas'?vSemanas():S.sub==='dias'?vDias():vPlan());
}
function vPlan(){
 const bib=isCoach?[...new Set(S.bib.map(b=>b.titulo))].map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join(''):'';
 let h=selWeeks()+`<p class="mu hint">Desliza a los lados para ver toda la semana →</p>`;
 PLAN.forEach((w,j)=>{const s=pd(w.f);
  h+=`<div id="sem${j}">`+weekHead(w)+'<div class=week>';
  for(let i=0;i<7;i++){const k=iso(add(s,i)),c=CL(k);
   if(!c.entreno){h+=`<div class=day7><h3>${D[i]} ${fm(k)}</h3><p class=mu>Día libre</p></div>`;continue}
   const it=c.items||[];
   const tb=it.length?`<table class=tt><thead><tr><th>Series×fl.</th><th>Metros</th><th>Ejercicio</th></tr></thead><tbody>${it.map((x,q)=>{const p=PAR(x);return `<tr><td>${p.ser?esc(p.ser)+'×'+esc(p.fl):''}</td><td>${esc(p.m)}</td><td>${esc(p.ex)}${isCoach?` <button class=x data-act=up data-k=${k} data-j=${q} title="Subir">▲</button><button class=x data-act=dn data-k=${k} data-j=${q} title="Bajar">▼</button><button class=x data-act=rm data-k=${k} data-j=${q}>✕</button>`:''}</td></tr>`}).join('')}</tbody></table>`:'<p class=mu>Sin ejercicios</p>';
   h+=`<div class=day7><h3>${D[i]} ${fm(k)}${c.flechas?` <span class=tag>${esc(c.flechas)} flechas</span>`:''}</h3>${c.ses?`<span class=tag>${esc(c.ses)}</span> `:''}${tb}${c.fis?`<p><span class=mu>Físico:</span> ${esc(c.fis)}</p>`:''}${isCoach?`<select data-pick=${k}><option value="">＋ Añadir ejercicio…</option>${bib}<option value="__o">✎ Otro…</option></select><div class=row><input placeholder="Físico" value="${esc(c.fis||'')}" data-fi=${k}></div><div class=row><input placeholder="Notas" value="${esc(c.notas||'')}" data-nt=${k}></div>`:(c.notas?`<p class=mu>${esc(c.notas)}</p>`:'')}</div>`;
  }
  h+='</div>';
  if(!isCoach&&S.alumnos[0]){const mio=S.coms.find(x=>x.alumno_id===S.alumnos[0].id&&x.semana===w.f);
   h+=`<div class="card cmt"><b>Mi comentario · Semana ${w.sem}</b><textarea data-cm="${w.f}" rows=3 placeholder="Cómo han ido los entrenos, sensaciones, dudas…">${esc(mio?mio.texto:'')}</textarea><div class=row><button class=pri data-act=cm data-k="${w.f}">Guardar comentario</button></div></div>`}
  h+='</div>';
 });
 return h;
}

function vCal(){const{y,m}=S.cal,f=new Date(y,m,1),off=(f.getDay()+6)%7,n=new Date(y,m+1,0).getDate(),t=iso(now);let c='';
 const wkOf=k=>PLAN.find(p=>dd(k,p.f)>=0&&dd(k,p.f)<7);
 for(let i=0;i<off;i++)c+='<div></div>';
 for(let d=1;d<=n;d++){const k=iso(new Date(y,m,d)),wp=wkOf(k),cs=ALL.comps.filter(x=>x.fecha<=k&&(x.fin||x.fecha)>=k);
  const bg=wp&&wp.meso?colCiclo(wp.meso,'meso'):'',fr=wp&&wp.mic?colCiclo(wp.mic,'micro'):'';
  const st=(bg||fr)?`style="${bg?`background:${bg};color:${txtCiclo(bg)};`:''}${fr?`border-bottom:6px solid ${fr};`:''}"`:'';
  const tt=wp?`title="Mesociclo: ${esc(wp.meso)||'—'} · Microciclo: ${esc(wp.mic)||'—'}"`:'';
  c+=`<div class="day ${k===t?'today':''}" ${st} ${tt} ${isCoach?`data-act=nc data-k=${k}`:''}><b class=n>${d}</b>${cs.map(x=>`<i class=cp>${esc(x.nombre)}</i>`).join('')}</div>`}


 const up=[...S.comps].sort((a,b)=>a.fecha.localeCompare(b.fecha));
 return `<div class=bar><button data-act=pm>‹</button><b>${f.toLocaleDateString('es',{month:'long',year:'numeric'})}</b><button data-act=nm>›</button></div>
 <div class=cal>${D.map(x=>`<small>${x}</small>`).join('')}${c}</div>
 ${isCoach&&S.nc?`<div class="card f"><h3>Nueva competición</h3><input data-f=nombre placeholder="Nombre" value="${esc(S.f.nombre)}"><input type=date data-f=fecha value="${esc(S.f.fecha||S.nc)}"><div class=row><button class=pri data-act=sc>Guardar</button><button data-act=cx>Cancelar</button></div></div>`:''}
 ${isCoach?'<p class=mu>Toca un día para añadir una competición. Toca un día para añadir una competición.</p>':''}
 <h3>Competiciones</h3>${up.map(x=>`<div class=card>${fm(x.fecha,{day:'numeric',month:'long',year:'numeric'})}${x.fin?' – '+fm(x.fin,{day:'numeric',month:'long'}):''} · ${esc(x.nombre)}${isCoach?` <button class=x data-act=dc data-id=${x.id}>✕</button>`:''}</div>`).join('')||'<p class=mu>Aún no hay competiciones.</p>'}`}

const fAl=[['nombre','Nombre'],['cat','Categoría']];
const EQ=[['cuerpo','Cuerpo',[['tamano','Tamaño']]],['palas','Palas',[['libras','Libras'],['tamano','Tamaño']]],['cuerda','Cuerda',[['hilos','Hilos'],['material','Material']]],['flechas','Flechas',[['modelo','Modelo'],['spine','Spine']]]];
const eqv=(e,g,c)=>esc((((e||{})[g])||{})[c]||'');
const eqForm=f=>`<h3>Material</h3><div class=eqgrid>${EQ.map(([g,l,cs])=>`<div class=eqbox><b>${l}</b>${cs.map(([c,cl])=>`<label class=mu>${cl}</label><input data-e="${g}.${c}" value="${eqv(f.equipo,g,c)}">`).join('')}</div>`).join('')}</div>`;
const comFicha=id=>{const l=S.coms.filter(x=>x.alumno_id===id).sort((a,b)=>b.semana.localeCompare(a.semana));return `<h3>Comentarios semanales</h3>${l.map(x=>`<div class="eqbox cmt"><b>${fm(x.semana,{day:'numeric',month:'short',year:'numeric'})}</b><p>${esc(x.texto)||'<span class=mu>(vacío)</span>'}</p></div>`).join('')||'<p class=mu>Todavía no hay comentarios.</p>'}`};
const eqShow=e=>{const cajas=EQ.map(([g,l,cs])=>{const filas=cs.map(([c,cl])=>{const v=(((e||{})[g])||{})[c];return v?`<p><span class=mu>${cl}:</span> ${esc(v)}</p>`:''}).join('');return filas?`<div class=eqbox><b>${l}</b>${filas}</div>`:''}).join('');return cajas?`<h3>Material</h3><div class=eqgrid>${cajas}</div>`:''};
function vAlumnos(){
 if(S.ed==='al'){const f=S.f;return `<div class="card f"><h3>${f._id?'Editar ficha':'Nueva ficha'}</h3>${fAl.map(([k,l])=>`<input data-f=${k} placeholder="${l}" value="${esc(f[k])}">`).join('')}
  ${eqForm(f)}${f._id?comFicha(f._id):''}
  <textarea data-f=notas rows=3 placeholder="Notas para el arquero">${esc(f.notas)}</textarea>
  <h3>Acceso del arquero</h3><p class=mu>Correo con el que se registrará. Verá su ficha y el planning en cuanto cree su cuenta.</p><input data-f=email type=email placeholder="Correo del arquero" value="${esc(f.email)}">
  <div class=row><button class=pri data-act=sa>Guardar</button><button data-act=cx>Cancelar</button>${f._id?'<button data-act=da class=warn>Borrar</button>':''}</div></div>`}
 return `<div class=bar><h3>Arqueros</h3><button class=pri data-act=na>+ Nuevo</button></div>`+(S.alumnos.map(a=>`<div class=card data-act=ea data-id=${a.id}><b>${esc(a.nombre)}</b> ${a.cat?`<span class=tag>${esc(a.cat)}</span>`:''}${a.user_id?' <span class=tag>registrado</span>':a.email?' <span class=tag>pendiente de registro</span>':''}</div>`).join('')||'<p class=mu>Aún no hay fichas.</p>')}

function vFicha(){const a=S.alumnos[0];if(!a)return '<div class=card><p class=mu>Todavía no tienes ficha. Pídele a tu entrenador que la cree con tu correo.</p></div>';
 if(S.ed==='mi'){const f=S.f;return `<div class="card f"><h3>Editar mi ficha</h3>${fAl.map(([k,l])=>`<input data-f=${k} placeholder="${l}" value="${esc(f[k])}">`).join('')}${eqForm(f)}<div class=row><button class=pri data-act=sm>Guardar</button><button data-act=cx>Cancelar</button></div></div>`}
 return `<div class=card><div class=bar><p class=big>${esc(a.nombre)}</p><button data-act=em>Editar</button></div>${fAl.slice(1).map(([k,l])=>a[k]?`<p><span class=mu>${l}:</span> ${esc(a[k])}</p>`:'').join('')}${eqShow(a.equipo)}${a.notas?`<h3>Notas del entrenador</h3><pre>${esc(a.notas)}</pre>`:''}</div>`}

const BIBC=b=>S.bc!=='circuitos'?`<div class=card><b>${esc(b.titulo)}</b> <button class=x data-act=db data-id=${b.id}>✕</button><pre>${esc(b.desc)}</pre></div>`
 :`<div class=card><div class=bar><b>${esc(b.titulo)}</b><button class=x data-act=db data-id=${b.id}>✕</button></div><table class=tt><thead><tr><th>Nombre</th><th>Descripción</th><th>Tiempo / repeticiones</th></tr></thead><tbody>${(b.desc||'').split('\n').filter(x=>x.trim()).map(l=>{const m=/^(.*?)(?:\s\(([^()]*)\))?$/.exec(l.trim());const ix=m[1].indexOf(' — ');const nm=ix>=0?m[1].slice(0,ix):m[1],ds=ix>=0?m[1].slice(ix+3):'';return `<tr><td><b>${esc(nm)}</b></td><td>${esc(ds)}</td><td>${esc(m[2]||'')}</td></tr>`}).join('')}</tbody></table></div>`;
function vBib(){const l=S.bib.filter(b=>b.cat===S.bc);
 return `<nav>${Object.entries(CATS).map(([k,v])=>`<button class="${k===S.bc?'on':''}" data-act=bc data-k=${k}>${v}</button>`).join('')}</nav>
 ${l.map(BIBC).join('')||'<p class=mu>Nada todavía en esta sección.</p>'}
 <div class="card f"><h3>Añadir a ${CATS[S.bc]}</h3><input data-f=titulo placeholder="Título" value="${esc(S.f.titulo)}"><textarea data-f=desc rows=4 placeholder="Descripción, series, repeticiones…">${esc(S.f.desc)}</textarea><button class=pri data-act=sb>Guardar</button></div>`}

function render(force){document.body.dataset.tab=S.tab;const a=document.activeElement;if(!force&&a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)&&$('#app').contains(a))return;
 if(S.modo==='nueva'){$('#app').innerHTML='<h1>🎯 Tiro con arco</h1>'+vNueva();return}
 if(!sess){$('#app').innerHTML='<h1>🎯 Tiro con arco</h1>'+(CFG.SUPABASE_URL?vLogin():'<p class=warn>Falta configurar config.js (ver LEEME.md).</p>');return}
 const tabs=isCoach?[['inicio','Inicio'],['plan','Planificación'],['cal','Calendario'],['alumnos','Arqueros'],['bib','Biblioteca']]:[['inicio','Inicio'],['ficha','Mi ficha'],['plan','Planning'],['cal','Calendario']];
 const V={inicio:vInicio,plan:vPlanTab,cal:vCal,alumnos:vAlumnos,ficha:vFicha,bib:vBib};
 $('#app').innerHTML=`<div class=bar><h1>🎯 Tiro con arco · ${isCoach?'Panel del entrenador':'Mi espacio'}</h1><div class=row>${REALCOACH?`<select data-vercomo title="Ver como arquero"><option value="">Vista entrenador</option>${ALL.alum.map(x=>`<option value="${esc(x.id)}" ${S.verComo===x.id?'selected':''}>Ver como: ${esc(x.nombre)}</option>`).join('')}</select>`:''}${ALL.temps.length?`<select data-tmp title="Temporada">${ALL.temps.map(x=>`<option value="${esc(x.id)}" ${x.id===S.temp?'selected':''}>${esc(x.nombre)}</option>`).join('')}</select>`:''}<button data-act=lo>Salir</button></div></div><nav>${tabs.map(([k,v])=>`<button class="${k===S.tab?'on':''}" data-act=tab data-k=${k}>${v}</button>`).join('')}</nav>${(V[S.tab]||vInicio)()}`}

document.addEventListener('click',async e=>{const b=e.target.closest('[data-act]');if(!b||b.tagName==='SELECT'||b.tagName==='INPUT'||b.tagName==='TEXTAREA')return;const a=b.dataset.act,k=b.dataset.k,id=b.dataset.id;
 if(a==='tab'){S.tab=k;S.ed=null;S.nc=null;S.f={}}
 else if(a==='li'){const{error}=await sb.auth.signInWithPassword({email:(S.f.em||'').trim(),password:S.f.pw||''});if(error){S.lm=msgAuth(error.message);S.lmOk=false;render(true)}return}
 else if(a==='su'){const{data,error}=await sb.auth.signUp({email:(S.f.em||'').trim(),password:S.f.pw||''});S.lmOk=!error&&!data.session;S.lm=error?msgAuth(error.message):(data.session?'':'Cuenta creada. Revisa tu correo para confirmarla y luego pulsa Entrar.');render(true);return}
 else if(a==='rec'){const em=(S.f.em||'').trim();if(!em){S.lm='Escribe tu correo arriba y vuelve a pulsar «¿Olvidaste la contraseña?».';S.lmOk=false;render(true);return}
  const{error}=await sb.auth.resetPasswordForEmail(em,{redirectTo:location.href.split('#')[0]});S.lmOk=!error;S.lm=error?msgAuth(error.message):'Te hemos enviado un correo para cambiar la contraseña. Revisa también la carpeta de spam.';render(true);return}
 else if(a==='np'){const p1=S.f.pw||'',p2=S.f.pw2||'';
  if(p1.length<6){S.lm='La contraseña debe tener al menos 6 caracteres.';S.lmOk=false;render(true);return}
  if(p1!==p2){S.lm='Las dos contraseñas no coinciden.';S.lmOk=false;render(true);return}
  const{error}=await sb.auth.updateUser({password:p1});if(error){S.lm=msgAuth(error.message);S.lmOk=false;render(true);return}
  S.modo='login';S.f={};S.lm='';await start();return}
 else if(a==='lo'){await sb.auth.signOut();return}
 else if(a==='em'){S.ed='mi';S.f={...S.alumnos[0]}}
 else if(a==='sm'){const f=S.f;if(!f.nombre){alert('Falta el nombre');return}
  const{error}=await sb.from('alumnos').update({nombre:f.nombre,cat:f.cat||'',equipo:f.equipo||{}}).eq('id',f.id);
  if(error){alert('No se pudo guardar: '+error.message);return}S.ed=null;S.f={};await load()}
 else if(a==='cm'){const ta=document.querySelector(`[data-cm="${k}"]`),me=S.alumnos[0];if(!ta||!me)return;const{error}=await sb.from('comentarios').upsert({alumno_id:me.id,semana:k,texto:ta.value.trim(),updated_at:new Date().toISOString()},{onConflict:'alumno_id,semana'});if(error){alert('No se pudo guardar: '+error.message);return}await load();return}
 else if(a==='tnew'){const h=new Date(),y=h.getMonth()>=8?h.getFullYear()+1:h.getFullYear();S.tf={nombre:`Temporada ${y}-${String(y+1).slice(2)}`,inicio:`${y}-09-01`,fin:`${y+1}-08-31`,activar:true};S.tform=true}
 else if(a==='tcancel'){S.tform=false}
 else if(a==='tcrear'){const f=S.tf;
  const id=(f.inicio||'').slice(0,4)+'-'+String(+(f.inicio||'0000').slice(0,4)+1).slice(2);
  const err=!f.nombre.trim()?'Pon un nombre a la temporada.':!f.inicio||!f.fin?'Indica las dos fechas.':f.fin<=f.inicio?'La fecha de fin debe ser posterior a la de inicio.':ALL.temps.some(x=>x.id===id)?`Ya existe una temporada ${id}.`:null;
  if(err){alert(err);return}
  if(f.activar){const{error:e0}=await sb.from('temporadas').update({activa:false}).eq('activa',true);if(e0){alert('No se pudo crear: '+e0.message);return}}
  const{error:e1}=await sb.from('temporadas').insert({id,nombre:f.nombre.trim(),inicio:f.inicio,fin:f.fin,activa:!!f.activar});
  if(e1){alert('No se pudo crear: '+e1.message);return}
  const filas=lunesEntre(f.inicio,f.fin).map(x=>({f:x.f,sem:x.sem,macro:'',meso:'',mic:'',fl:0,obj:''}));
  const{error:e2}=await sb.from('semanas').upsert(filas,{onConflict:'f',ignoreDuplicates:true});
  if(e2)alert('La temporada se creó, pero no las semanas: '+e2.message);
  S.temp=id;S.tab='plan';S.sub='semanas';S.tform=false;S.wkSet=false;await load();return}
 else if(a==='tact'){await sb.from('temporadas').update({activa:false}).eq('activa',true);await sb.from('temporadas').update({activa:true}).eq('id',k);S.temp=k;S.wkSet=false;await load();return}
 else if(a==='sub'){S.sub=k}
 else if(a==='vista'){S.vista=k}
 else if(a==='up'||a==='dn'){const j=+b.dataset.j,to=a==='up'?j-1:j+1;if(to>=0&&to<(CL(k).items||[]).length)mover(k,j,to)}

 else if(a==='rm'){const it=[...(CL(k).items||[])];it.splice(+b.dataset.j,1);save(k,{items:it})}
 else if(a==='ad'){const i=document.querySelector(`[data-new="${k}"]`),v=i.value.trim();if(v){save(k,{items:[...((S.clases[k]||{}).items||[]),v]})}}
 else if(a==='pm'){S.cal.m--;if(S.cal.m<0){S.cal.m=11;S.cal.y--}}
 else if(a==='nm'){S.cal.m++;if(S.cal.m>11){S.cal.m=0;S.cal.y++}}
 else if(a==='nc'){S.nc=k;S.f={fecha:k}}
 else if(a==='cx'){S.nc=null;S.ed=null;S.f={}}
 else if(a==='sc'){if(S.f.nombre&&S.f.fecha){await W('comps','c'+Date.now(),{nombre:S.f.nombre,fecha:S.f.fecha});S.nc=null;S.f={}}}
 else if(a==='dc'){if(confirm('¿Borrar esta competición?'))Del('comps',id)}
 else if(a==='na'){S.ed='al';S.f={}}
 else if(a==='ea'){const x=S.alumnos.find(z=>z.id===id);S.ed='al';S.f={...x,_id:id}}
 else if(a==='pick'){S.f.uid=id;S.f.cuenta=b.dataset.n||'cuenta vinculada';if(!S.f.nombre)S.f.nombre=b.dataset.n||''}
 else if(a==='sa'){const f=S.f;if(!f.nombre){alert('Falta el nombre');return}const nid=f._id||(crypto.randomUUID?crypto.randomUUID():'a'+Date.now());
  await W('alumnos',nid,{nombre:f.nombre,cat:f.cat,equipo:f.equipo||{},notas:f.notas,email:f.email});S.ed=null;S.f={}}
 else if(a==='da'){if(confirm('¿Borrar esta ficha?')){await Del('alumnos',S.f._id);S.ed=null;S.f={}}}
 else if(a==='bc'){S.bc=k;S.f={}}
 else if(a==='sb'){if(S.f.titulo){await W('biblioteca','b'+Date.now(),{cat:S.bc,titulo:S.f.titulo,desc:S.f.desc||''});S.f={}}}
 else if(a==='db'){if(confirm('¿Borrar este ejercicio?'))Del('biblioteca',id)}
 render(true)});
document.addEventListener('change',async e=>{const t=e.target;
 if(t.dataset.cc!==undefined){const[tp,nom]=t.dataset.cc.split('|');await sb.from(tp==='meso'?'mesociclos':'microciclos').update({color:t.value}).eq('nombre',nom);await load();return}
 if(t.dataset.sx!==undefined){const campo=t.dataset.sx;let v=t.value;if(v==='__o'){v=prompt(campo==='comp'?'Nombre de la competición':'Nombre nuevo','');if(!v||!v.trim()){render(true);return}v=v.trim();if(campo!=='comp')await sb.from(campo==='meso'?'mesociclos':'microciclos').upsert({nombre:v,color:'#d9d9d9',orden:99},{onConflict:'nombre',ignoreDuplicates:true})}saveSem(t.dataset.sw,campo,v);return}
 if(t.dataset.pick!==undefined){let v=t.value;if(!v)return;if(v==='__o'){v=prompt('Nombre del ejercicio','');if(!v||!v.trim()){t.value='';return}}const k=t.dataset.pick;save(k,{items:[...(CL(k).items||[]),v.trim()]});return}
 if(t.dataset.dent!==undefined){save(t.dataset.dent,{entreno:t.checked});render(true);return}
 if(t.dataset.dfl!==undefined){save(t.dataset.dfl,{flechas:t.value});return}
 if(t.dataset.tfc!==undefined){S.tf.activar=t.checked;return}
 if(t.dataset.vercomo!==undefined){S.verComo=t.value||null;aplicarVista();S.tab='inicio';render(true);return}
 if(t.dataset.tmp){S.temp=t.value;aplicarTemp(true);S.wkSet=false;render(true);return}
 if(t.dataset.act==='wk'){const el=document.getElementById('sem'+t.value);if(el)el.scrollIntoView({behavior:'smooth',block:'start'});return}
 else if(t.dataset.act==='nw'){S.nw=+t.value;render(true)}
 else if(t.dataset.sf)saveSem(t.dataset.sw,t.dataset.sf,t.value);
 else if(t.dataset.fl)save(t.dataset.fl,{flechas:t.value});
 else if(t.dataset.fi)save(t.dataset.fi,{fis:t.value});
 else if(t.dataset.nt)save(t.dataset.nt,{notas:t.value})});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.f)S.f[t.dataset.f]=t.value;if(t.dataset.tf)S.tf[t.dataset.tf]=t.value;
 if(t.dataset.e){const[g,c]=t.dataset.e.split('.');S.f.equipo=S.f.equipo||{};S.f.equipo[g]={...(S.f.equipo[g]||{}),[c]:t.value}}
 if('q' in t.dataset&&user){clearTimeout(S.qt);S.qt=setTimeout(async()=>{try{const r=await user.search(t.value);
  $('#res').innerHTML=(r||[]).slice(0,5).map(h=>`<button data-act=pick data-id="${esc(h.id)}" data-n="${esc(h.name||h.displayName||'')}">${esc(h.name||h.displayName||h.id)}</button> `).join('')||'<p class=mu>Sin resultados</p>'}catch(x){}},300)}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&S.modo==='nueva'){const bt=document.querySelector('[data-act=np]');if(bt){e.preventDefault();bt.click()}return}if(e.key==='Enter'&&!sess&&(e.target.dataset.f==='em'||e.target.dataset.f==='pw')){e.preventDefault();const bt=document.querySelector('[data-act=li]');if(bt)bt.click();return}
 if(e.key==='Enter'&&e.target.dataset.new){document.querySelector(`[data-act=ad][data-k="${e.target.dataset.new}"]`).click()}});

const CFG=window.APP_CONFIG||{};
function aplicarTemp(cambio){
 const T=ALL.temps.find(x=>x.id===S.temp)||ALL.temps.find(x=>x.activa)||ALL.temps[0]||null;
 S.T=T;S.temp=T?T.id:null;
 const dentro=f=>!T||(f>=T.inicio&&f<=T.fin);
 PLAN=ALL.semanas.filter(p=>dentro(p.f));
 S.comps=ALL.comps.filter(c=>!T||((c.fin||c.fecha)>=T.inicio&&c.fecha<=T.fin));
 if(cambio||!S.wkSet)S.wk=Math.max(0,PLAN.indexOf(cw()));
}
function lunesEntre(a,b){const out=[];let d=pd(a);while(d.getDay()!==1)d=add(d,1);let n=1;while(iso(d)<=b){out.push({f:iso(d),sem:n++});d=add(d,7)}return out}
function temporadasCard(){
 const lista=ALL.temps.map(x=>`<div class=eqbox><b>${esc(x.nombre)}</b> ${x.activa?'<span class=tag>activa</span>':''} ${x.id===S.temp?'<span class=tag>viendo</span>':''}<p class=mu>${fm(x.inicio,{day:'numeric',month:'short',year:'numeric'})} – ${fm(x.fin,{day:'numeric',month:'short',year:'numeric'})}</p>${x.id!==S.temp||!x.activa?`<div class=row>${x.activa?'':`<button data-act=tact data-k="${esc(x.id)}">Activar</button>`}</div>`:''}</div>`).join('')||'<p class=mu>No hay temporadas.</p>';
 const f=S.tf;
 const form=S.tform?`<div class="card f"><h3>Nueva temporada</h3><input data-tf=nombre placeholder="Nombre" value="${esc(f.nombre)}"><label class=mu>Empieza</label><input type=date data-tf=inicio value="${f.inicio}"><label class=mu>Termina</label><input type=date data-tf=fin value="${f.fin}"><label class=row><input type=checkbox data-tfc=activar ${f.activar?'checked':''} style="width:auto"> Activar al crear</label><p class=mu>Se crean automáticamente las semanas (lunes) entre las dos fechas, para que rellenes mesociclo y microciclo en la vista Año.</p><div class=row><button class=pri data-act=tcrear>Crear temporada</button><button data-act=tcancel>Cancelar</button></div></div>`:'<button class=pri data-act=tnew>+ Nueva temporada</button>';
 return `<div class=card style="grid-column:1/-1"><h3>Temporadas</h3><div class=eqgrid>${lista}</div>${form}</div>`}
async function load(){if(!sess)return;const q=x=>sb.from(x).select('*');
 const[a,c,cl,sm,cm,tm,ct,cu]=await Promise.all([q('alumnos').order('nombre'),q('competiciones'),q('clases'),q('semanas').order('f'),q('comentarios'),q('temporadas').order('inicio'),q('mesociclos').order('orden'),q('microciclos').order('orden')]);
 ALL.coms=cm.data||[];
 ALL.mesos=ct.data||[];ALL.micros=cu.data||[];ALL.semanas=sm.data||[];ALL.comps=c.data||[];ALL.temps=tm.data||[];aplicarTemp(false);
 ALL.alum=a.data||[];aplicarVista();S.clases={};(cl.data||[]).forEach(x=>{S.clases[x.fecha]={items:x.items||[],flechas:x.flechas,fis:x.fis,notas:x.notas,ses:x.ses,entreno:!!x.entreno}});
 if(isCoach){const b=await q('biblioteca');S.bib=(b.data||[]).map(x=>({...x,desc:x.descr}))}
 render()}
function msgAuth(m){m=String(m||'');if(/invalid login/i.test(m))return 'Correo o contraseña incorrectos.';if(/not confirmed/i.test(m))return 'Tienes que confirmar tu correo antes de entrar. Revisa tu bandeja de entrada.';if(/at least 6/i.test(m))return 'La contraseña debe tener al menos 6 caracteres.';if(/already registered|already been registered/i.test(m))return 'Ya existe una cuenta con ese correo. Pulsa Entrar.';if(/valid email|invalid.*email/i.test(m))return 'Escribe un correo válido.';return 'No se pudo entrar: '+m}
function vLogin(){return `<div class="card f"><h3>Entrar o crear cuenta</h3><input data-f=em type=email placeholder="Correo" value="${esc(S.f.em||'')}"><input data-f=pw type=password placeholder="Contraseña (mín. 6 caracteres)"><div class=row><button class=pri data-act=li>Entrar</button><button data-act=su>Crear cuenta</button></div><p><button class=x data-act=rec>¿Olvidaste la contraseña?</button></p>${S.lm?`<p class=${S.lmOk?'mu':'warn'} role=alert>${esc(S.lm)}</p>`:''}</div>`}
function vNueva(){return `<div class="card f"><h3>Nueva contraseña</h3><p class=mu>Escribe la nueva contraseña de tu cuenta.</p><input data-f=pw type=password placeholder="Nueva contraseña (mín. 6 caracteres)"><input data-f=pw2 type=password placeholder="Repite la contraseña"><div class=row><button class=pri data-act=np>Guardar contraseña</button></div>${S.lm?`<p class=${S.lmOk?'mu':'warn'} role=alert>${esc(S.lm)}</p>`:''}</div>`}
async function start(){if(!sess){isCoach=false;S.alumnos=[];S.comps=[];S.clases={};S.bib=[];S.tab='inicio';render(true);return}
 const{data}=await sb.from('perfiles').select('rol').eq('id',sess.user.id).maybeSingle();
 isCoach=!!data&&data.rol==='entrenador';REALCOACH=isCoach;await load();render(true)}
 async function saveSem(f,campo,v){const val=campo==='fl'?(parseInt(v,10)||0):String(v).trim();const{error}=await sb.from('semanas').update({[campo]:val}).eq('f',f);if(error){alert('No se pudo guardar: '+error.message);return}await load()}
function mover(k,from,to){if(from===to)return;const it=[...(CL(k).items||[])];const[x]=it.splice(from,1);it.splice(to,0,x);save(k,{items:it})}
let DRG=null;const rowOf=e=>e.target&&e.target.closest?e.target.closest('tr[data-dk]'):null;
document.addEventListener('dragstart',e=>{const r=rowOf(e);if(!r)return;DRG={k:r.dataset.dk,j:+r.dataset.dj};e.dataTransfer.effectAllowed='move';try{e.dataTransfer.setData('text/plain','ex')}catch(x){}r.classList.add('drg')});
document.addEventListener('dragover',e=>{const r=rowOf(e);if(!r||!DRG||r.dataset.dk!==DRG.k)return;e.preventDefault();e.dataTransfer.dropEffect='move'});
document.addEventListener('drop',e=>{const r=rowOf(e);if(!r||!DRG||r.dataset.dk!==DRG.k)return;e.preventDefault();const f=DRG;DRG=null;mover(f.k,f.j,+r.dataset.dj)});
document.addEventListener('dragend',()=>{DRG=null;document.querySelectorAll('tr.drg').forEach(x=>x.classList.remove('drg'))});
(()=>{if(!CFG.SUPABASE_URL||!window.supabase){render(true);return}
 sb=supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_ANON_KEY);
 sb.auth.onAuthStateChange((ev,s)=>{sess=s;if(ev==='PASSWORD_RECOVERY'){S.modo='nueva';S.lm='';render(true);return}setTimeout(start,0)})})();