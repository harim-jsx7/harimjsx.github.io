document.body.classList.add('js')
const $ = selector => document.querySelector(selector)
const menu = $('#menu'), nav = $('#nav')
function setMenu(open) {
  nav.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
  menu.querySelector('path').setAttribute('d', open ? 'M4 4l16 16M20 4 4 20' : 'M2 8h20M2 16h20')
}
menu.onclick = () => setMenu(!nav.classList.contains('open'))
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) setMenu(false)
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false)
    menu.focus()
  }
})
document.addEventListener('focusin', e => {
  if (!nav.contains(e.target) && !menu.contains(e.target)) setMenu(false)
})
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
document.addEventListener('keydown', () => document.documentElement.classList.add('keys'))
document.addEventListener('pointerdown', () => document.documentElement.classList.remove('keys'))
function enter(element, x = 0, y = 0) {
  if (reduced.matches || document.documentElement.classList.contains('keys') || !element.animate) return
  element.getAnimations().forEach(effect => effect.cancel())
  element.animate([{opacity:.5, transform:'translate('+x+'px,'+y+'px)'},{opacity:1,transform:'none'}],
    {duration:220,easing:'cubic-bezier(.23,1,.32,1)'})
}

const choices = [...document.querySelectorAll('.picker a')]
const previews = [...document.querySelectorAll('.stage a')]
let selected = 0
function selectProject(n) {
  selected = (n + choices.length) % choices.length
  choices.forEach((choice, i) => {
    const current = i === selected
    choice.classList.toggle('selected',current)
    choice.setAttribute('aria-pressed',String(current))
    previews[i].classList.toggle('selected',current)
    previews[i].inert = !current
  })
  const choice = choices[selected]
  $('.case-link').href = choice.hash
  $('.case-link span').textContent = 'Ver caso de '+$(choice.hash+' h3').textContent
}
choices.forEach((choice,i)=>{
  choice.setAttribute('role','button')
  choice.onclick = event => {
    if (event.ctrlKey || event.metaKey) return
    event.preventDefault()
    selectProject(i)
  }
  choice.onkeydown = event => {
    if (event.key === ' ') {event.preventDefault(); selectProject(i)}
    if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) {
      event.preventDefault()
      selectProject(i + (['ArrowLeft','ArrowUp'].includes(event.key) ? -1 : 1))
      choices[selected].focus()
    }
  }
})
selectProject(0)
$('.featured .prev').onclick = () => selectProject(selected-1)
$('.featured .next').onclick = () => selectProject(selected+1)
swipe($('.stage'),step=>selectProject(selected+step))

// El simulador trabaja solo con cantidades locales. Cada escenario conserva sus valores.
function setupDispatch() {
  const form = $('#ejemplo form')
  const result = form.querySelector('output')
  const groups = { cajas: $('#box-fields'), lotes: $('#lot-fields') }
  const format = n => n.toLocaleString('es-PE')
  const units = n => format(n) + (n === 1 ? ' unidad' : ' unidades')
  function show(title, detail) {
    const note = document.createElement('span')
    note.textContent = detail
    result.replaceChildren(title, note)
  }
  function update() {
    const mode = form.elements.modo.value
    for (const [key, group] of Object.entries(groups)) {
      group.hidden = key !== mode
      for (const field of group.querySelectorAll('input')) field.disabled = group.hidden
    }
    const fields = [...groups[mode].querySelectorAll('input')]
    const invalid = fields.find(field => !field.validity.valid || !/^\d+$/.test(field.value))
    for (const field of fields) field.setAttribute('aria-invalid', String(field === invalid))
    if (invalid) {
      show('Revisa el valor de «' + invalid.labels[0].textContent.trim() + '».',
        'Usa un número entero entre ' + invalid.min + ' y 999 999.')
      return
    }
    const [a, b, request] = fields.map(field => field.valueAsNumber)
    if (mode === 'cajas') {
      const boxes = Math.floor(a / b), loose = a % b, delta = a - request * b
      const title = format(boxes) + (boxes === 1 ? ' caja completa' : ' cajas completas') +
        ' y ' + units(loose) + (loose === 1 ? ' suelta.' : ' sueltas.')
      const detail = delta < 0
        ? 'El pedido requiere ' + units(request * b) + '. ' + (delta === -1 ? 'Falta ' : 'Faltan ') + units(-delta) + '.'
        : 'Puedes cubrir el pedido. Saldo tras el despacho: ' + units(delta) + '.'
      show(title, detail)
      return
    }
    const largest = Math.max(a, b), gap = request - largest
    const total = 'Stock total: ' + units(a + b) + '. '
    if (gap > 0) {
      show('Ningún lote cubre el pedido.', total + 'Al lote con más stock le ' + (gap === 1 ? 'falta ' : 'faltan ') + units(gap) +
        (a + b >= request ? '. Confirma si el cliente acepta combinar lotes.' : '. Ni sumando los dos lotes alcanza el stock.'))
    } else if (Math.min(a,b) >= request) {
      show('Cualquiera de los dos lotes alcanza.', total + 'Comprueba qué lote conviene usar según su fecha de vencimiento.')
    } else {
      show('El lote ' + (a > b ? 'anterior' : 'actual') + ' cubre el pedido.', total + 'Saldo de ese lote tras el despacho: ' + units(largest - request) + '.')
    }
  }
  form.addEventListener('submit', event => event.preventDefault())
  form.addEventListener('input', update)
  form.querySelector('.reset').onclick = () => {
    for (const field of groups[form.elements.modo.value].querySelectorAll('input')) field.value = field.defaultValue
    update()
  }
  update()
}
setupDispatch()

// One gallery dialog shared by the three projects.
const dialog = $('dialog'), photo = $('.photo'), zoom = $('#zoom')
let navigate
function magnify(large) {
  photo.classList.toggle('large',large)
  zoom.setAttribute('aria-pressed',String(large))
  zoom.setAttribute('aria-label',large ? 'Ajustar imagen' : 'Ampliar imagen')
  photo.scrollTo(large ? (photo.scrollWidth-photo.clientWidth)/2 : 0,0)
}
zoom.onclick = photo.onclick = () => magnify(!photo.classList.contains('large'))
$('#close').onclick = () => dialog.close()
dialog.querySelector('.prev').onclick = () => navigate(-1)
dialog.querySelector('.next').onclick = () => navigate(1)
dialog.onkeydown = e => {
  if (photo.classList.contains('large')) return
  if (['ArrowLeft','ArrowRight'].includes(e.key)) {
    e.preventDefault()
    navigate(e.key === 'ArrowLeft' ? -1 : 1)
  }
}
dialog.onclick = e => {
  const box = dialog.getBoundingClientRect()
  if (e.target === dialog && (e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom)) dialog.close()
}
function swipe(element, change) {
  let first
  element.addEventListener("touchcancel", () => {first = null})
  element.addEventListener('touchstart', event => {
    first = event.touches.length === 1 ? event.touches[0] : null
  }, {passive:true})
  element.addEventListener('touchend', event => {
    if (!first || event.touches.length || element.classList.contains('large')) return
    const last = event.changedTouches[0]
    const dx = last.clientX - first.clientX
    if (Math.abs(dx) > Math.max(45, Math.abs(last.clientY-first.clientY)*1.5)) {
      if (event.cancelable) event.preventDefault()
      change(dx < 0 ? 1 : -1)
    }
    first = null
  }, {passive:false})
}
swipe(photo, step => navigate(step))
for (const item of document.querySelectorAll('article')) {
  const screen = item.querySelector('.screen')
  const controls = item.querySelector('.controls')
  const name = item.querySelector('h3').textContent
  const slides = item.querySelectorAll('li')
  let index = 1
  function move(step) {
    index = (index + step + slides.length) % slides.length
    const slide = slides[index]
    const src = 'assets/' + slide.dataset.image + '.jpg'
    const title = name + ' — ' + slide.dataset.title
    const label = (index+1) + ' / ' + slides.length
    screen.href = src
    screen.querySelector('img').src = src
    screen.querySelector('img').alt = title
    item.querySelector('.caption strong').textContent = label+' · '+slide.dataset.title
    item.querySelector('.explain').textContent = slide.textContent
    if (step) enter(dialog.open ? photo.querySelector('img') : screen.querySelector('img'), step * 12)
    if (dialog.open) {
      magnify(false)
      $('#photoTitle').textContent = title
      photo.querySelector('img').src = src
      photo.querySelector('img').alt = title
      dialog.querySelector('p').textContent = label + ' · ' + slide.textContent + (item.querySelector('.gallery small') ? ' Datos de ejemplo.' : '')
    }
  }
  swipe(screen, move)

  controls.querySelector('.prev').onclick = () => move(-1)
  controls.querySelector('.next').onclick = () => move(1)
  screen.onclick = e => {
    if (!dialog.showModal || e.ctrlKey || e.metaKey) return
    e.preventDefault()
    navigate = move
    dialog.showModal()
    move(0)
    $('#close').focus()
  }
  move(0)
}

const copy = $('#copy'), message = $('#mensaje')
const email = $('.email a').textContent
copy.hidden = !navigator.clipboard
copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText(email)
    $('#status').textContent = 'Correo copiado'
  } catch {
    $('#status').textContent = 'Selecciona la dirección para copiarla.'
  }
}
const form = $('#contacto form')
const projectPrompt = message.placeholder
form.onchange = () => {
  message.placeholder = form.elements.motivo[0].checked ? projectPrompt : 'Cuéntame sobre el puesto, el equipo y la modalidad de trabajo.'
}
message.oninput = () => message.setCustomValidity('')
form.onsubmit = e => {
  e.preventDefault()
  if (!message.value.trim()) {
    message.setCustomValidity('Escribe un mensaje antes de continuar.')
    message.reportValidity()
    return
  }
  const subject = encodeURIComponent(form.elements.motivo.value)
  const body = encodeURIComponent('Hola, Alessandro.\n\n'+message.value.trim())
  location.href = 'mailto:'+email+'?subject='+subject+'&body='+body
  $('#status').textContent = 'Si no se abre tu correo, copia la dirección y escribe desde tu aplicación habitual.'
}
const whatsappBtn = $('#whatsappBtn')
const whatsappPhone = '51994836235'
if (whatsappBtn) {
  whatsappBtn.onclick = () => {
    const reason = form.elements.motivo.value
    const customText = message.value.trim()
    const text = customText
      ? `Hola Alessandro, te escribo por: ${reason}.\n\n${customText}`
      : `Hola Alessandro, vi tu portafolio y te escribo por: ${reason}.`
    window.open(`https://wa.me/${whatsappPhone}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
  }
}

