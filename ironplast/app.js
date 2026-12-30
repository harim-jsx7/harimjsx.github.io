const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const svg=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
const models=[60,80],colors=[['red','gold'],['blue','mint']]
let index=0,qty=[0,0],note='',project='',service='Moldeo por inyección'
try{const q=JSON.parse(sessionStorage.getItem('ip-demo'));if(Array.isArray(q)&&q.length===2&&q.every(n=>Number.isInteger(n)&&n>=0&&n<=999))qty=q}catch{}
const sheet=$('#sheet'),area=$('#content')
function menu(open){$('#menu').classList.toggle('show',open);$('#burger').setAttribute('aria-expanded',open)}
$('#burger').onclick=()=>menu(!$('#menu').classList.contains('show'))
document.addEventListener('click',e=>{if(!e.target.closest('#burger'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
function swap(){
 index=1-index;$('.stage').classList.toggle('alt',!!index)
 $('#num').textContent='0'+(index+1);$('#size').textContent=models[index]+' piezas'
}
$$('.selector button').forEach(b=>b.onclick=swap)
const stage=$('.stage')
if(matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){
 stage.onpointermove=e=>{const b=stage.getBoundingClientRect();stage.style.setProperty('--mx',((e.clientX-b.left)/b.width-.5)*22+'px');stage.style.setProperty('--my',((e.clientY-b.top)/b.height-.5)*18+'px')}
 stage.onpointerleave=()=>{stage.style.removeProperty('--mx');stage.style.removeProperty('--my')}
}
let start=0;stage.addEventListener('touchstart',e=>start=e.touches[0].clientX,{passive:true})
stage.addEventListener('touchend',e=>{if(Math.abs(e.changedTouches[0].clientX-start)>70)swap()},{passive:true})
const imagePair=i=>colors[i].map(c=>'<img src="assets/'+c+'.png" alt="">').join('')
$('#sets').innerHTML=models.map((n,i)=>`<article class="set"><button class="visual" data-info="${i}" aria-label="Ver detalles del set de ${n} piezas">${imagePair(i)}<span class="circle">${svg('plus')}</span></button><div class="row"><div><h3>Set de ${n} piezas</h3><p>IRONBLOCKS · Bloques gigantes</p></div><button class="btn small" data-add="${i}" aria-label="Añadir set de ${n} piezas">${svg('plus')} Añadir</button></div></article>`).join('')
function show(title,body){
 $('#dt').textContent=title;area.innerHTML=body
 if(!sheet.open)sheet.showModal()
 sheet.scrollTop=0;$('#cancel').focus({preventScroll:true})
}
$('#cancel').onclick=()=>sheet.close()
sheet.addEventListener('click',e=>{if(e.clientX<sheet.getBoundingClientRect().left)sheet.close()})
function info(i){
 show('Set de '+models[i]+' piezas',`<div class="visual">${imagePair(i)}</div><h3>Bloques gigantes IRONBLOCKS</h3><p>${i?'Veinte piezas más que el set de 60 para ampliar tus construcciones.':'Construye torres, puentes y figuras con un set de 60 bloques.'}</p><p class="note">Presentación ilustrativa. Confirma el contenido y los colores con ventas.</p><button class="btn" data-add="${i}">Añadir a mi cotización ${svg('bag')}</button><button class="link" data-info="${1-i}">Ver set de ${models[1-i]} piezas →</button><details class="pack"><summary>Ver empaques de la línea</summary><div><img alt="Presentación IRONBLOCKS 1" loading="lazy" referrerpolicy="no-referrer" src="https://ironplast.com.pe/public/template/images/producto/ironblocks1.jpg"><img alt="Presentación IRONBLOCKS 2" loading="lazy" referrerpolicy="no-referrer" src="https://ironplast.com.pe/public/template/images/producto/ironblocks2.jpg"></div><p class="note">Referencias del catálogo de Ironplast. Las presentaciones pueden variar.</p></details>`)
}
function update(){
 const total=qty[0]+qty[1],pieces=qty[0]*60+qty[1]*80
 $('#count').textContent=total
 try{sessionStorage.setItem('ip-demo',JSON.stringify(qty))}catch{}
 if(!$('#total'))return
 $('#total').textContent=total?total+' '+(total===1?'set':'sets')+' · '+pieces.toLocaleString('es-PE')+' piezas en total':'Elige cuántos sets quieres cotizar.'
 $('#preview').disabled=!total
 $$('.quantity button').forEach(btn=>btn.disabled=Number(btn.dataset.delta)<0?!qty[btn.dataset.idx]:qty[btn.dataset.idx]>=999)
}
function cart(){
 show('Mi cotización',`<p>Indica la cantidad de sets de cada presentación. Puedes combinar ambas.</p>${models.map((n,i)=>`<div class="row"><div><h3>${n} piezas</h3><small>IRONBLOCKS</small></div><div class="quantity"><button data-delta="-1" data-idx="${i}" aria-label="Quitar un set de ${n} piezas">−</button><input aria-label="Cantidad de sets de ${n} piezas" inputmode="numeric" maxlength="3" value="${qty[i]}"><button data-delta="1" data-idx="${i}" aria-label="Sumar un set de ${n} piezas">+</button></div></div>`).join('')}<p id="total" aria-live="polite"></p><label for="note">Destino o comentarios (opcional)</label><textarea id="note" rows="3" maxlength="400" placeholder="Ej. Entrega en Los Olivos, Lima"></textarea><p class="note">Ventas confirmará precio, disponibilidad y entrega. Esta demo no envía pedidos.</p><button class="btn" id="preview">Revisar solicitud ${svg('arr')}</button><button class="link" id="backCat">Seguir viendo el catálogo</button>`)
 $('#note').value=note;$('#note').oninput=e=>note=e.target.value
 $$('.quantity input').forEach((el,i)=>{
 el.onfocus=()=>el.select()
 el.oninput=()=>{el.value=el.value.replace(/[^0-9]/g,'').slice(0,3);qty[i]=Number(el.value);update()}
 el.onblur=()=>el.value=qty[i]
 })
 $('#preview').onclick=()=>preview(false)
 $('#backCat').onclick=()=>{sheet.close();location.hash='catalogo'}
 update()
}
function add(i){qty[i]=Math.min(999,qty[i]+1);cart()}
function consult(){
 show('Proyecto industrial',`<label for="service">Servicio</label><select id="service"><option>Moldeo por inyección</option><option>Maestranza en metalmecánica</option></select><label for="project">¿Qué necesitas fabricar o reparar?</label><textarea id="project" maxlength="650" rows="6" placeholder="Describe la pieza, sus medidas y la cantidad aproximada."></textarea><button id="preview" class="btn">Revisar consulta ${svg('arr')}</button><p class="note">Solo es una vista previa. Evita incluir información confidencial.</p>`)
 $('#service').value=service;$('#service').onchange=e=>service=e.target.value
 const tx=$('#project');tx.value=project;tx.oninput=()=>{project=tx.value;$('#preview').disabled=!project.trim()};tx.oninput()
 $('#preview').onclick=()=>preview(true)
}
function preview(ind){
 const message=ind?'Hola, equipo de Ironplast. Quisiera consultar por el servicio de '+service.toLowerCase()+'.\n\n'+project.trim():'Hola, equipo de Ironplast. Quisiera cotizar los siguientes sets de IRONBLOCKS.\n\n'+models.map((n,i)=>qty[i]?'• '+qty[i]+(qty[i]===1?' set':' sets')+' de '+n+' piezas':'').filter(Boolean).join('\n')+(note.trim()?'\n\n'+note.trim():'')+'\n\n¿Me confirman precio, disponibilidad y plazo de entrega? Gracias.'
 show('Vista previa',`<p>Así quedaría tu mensaje para WhatsApp.</p><pre></pre><p class="note" role="status">Modo demostración. No se enviará ningún mensaje.</p><button class="btn" id="copy">Copiar mensaje</button><button class="link" id="edit">Volver a editar</button>`)
 $('pre').textContent=message
 $('#edit').onclick=ind?consult:cart
 $('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(message);$('#copy').textContent='Mensaje copiado ✓'}catch{const r=document.createRange();r.selectNodeContents($('pre'));getSelection().removeAllRanges();getSelection().addRange(r);$('[role=status]').textContent='Selecciona el texto y pulsa Copiar en tu dispositivo.'}}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 let d=b.dataset
 if('info' in d)info(+d.info)
 if('add' in d)add(+d.add)
 if('open' in d)cart()
 if('delta' in d){qty[d.idx]+=Number(d.delta);$$('.quantity input')[d.idx].value=qty[d.idx];update()}
})
$('#more').onclick=()=>info(index)
$('#quick').onclick=()=>add(index)
$('#industrial').onclick=()=>{service=$('details[open] summary')?.textContent||service;consult()}
$$('details').forEach(el=>el.ontoggle=()=>{if(el.open)$$('details').forEach(other=>{if(other!==el)other.open=false})})
update()

