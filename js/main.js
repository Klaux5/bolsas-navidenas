/**
- Lógica de la landing:
-  1. Pinta bolsas y tarjetas a partir de catalogo.js.
-  2. Lleva las cantidades elegidas (solo en memoria: sin cookies ni almacenamiento).
-  3. Arma el mensaje de pedido y el enlace de WhatsApp.
-  4. Controla el carrusel de tarjetas.
 */
import { CONFIG } from './config.js';
import { PRESENTACIONES, BOLSAS, TARJETAS } from './catalogo.js';

const cantidades = new Map(BOLSAS.map((b) => [b.id, 0]));

/* ---------- Utilidades ---------- */

/** 1250 -> "$1.250". Se formatea a mano porque Intl en "es" no agrupa miles de 4 cifras. */
const cop = (n) => '$' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

const nombreBolsa = (b) => `${PRESENTACIONES[b.presentacion].nombre} – ${b.diseno}`;

/** Canal de procedencia opcional: ?ref=ig  ->  se agrega al mensaje. Solo letras, números y guiones. */
const ref = (() => {
  const valor = new URLSearchParams(location.search).get('ref') || '';
  return /^[a-z0-9-]{1,20}$/i.test(valor) ? valor.toLowerCase() : '';
})();

const enlaceWhatsApp = (texto) =>
  `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(texto)}`;

/* ---------- Render: productos ---------- */

function tarjetaProducto(b) {
  const p = PRESENTACIONES[b.presentacion];
  const nombre = nombreBolsa(b);
  return `
    <article class="producto">
      <div class="producto__img">
        <img src="assets/img/bolsas/${b.id}-480.webp"
             srcset="assets/img/bolsas/${b.id}-480.webp 480w, assets/img/bolsas/${b.id}-960.webp 960w"
             sizes="(min-width: 960px) 330px, (min-width: 600px) 31vw, 46vw"
             alt="${nombre}" loading="lazy" decoding="async">
      </div>
      <div class="producto__info">
        <h4 class="producto__nombre">${b.diseno}</h4>
        <p class="producto__precio">${cop(p.precio)} <span>c/u</span></p>
      </div>
      <div class="stepper" data-id="${b.id}">
        <button type="button" class="stepper__btn" data-accion="menos" aria-label="Quitar una: ${nombre}">−</button>
        <input class="stepper__input" type="text" inputmode="numeric" pattern="[0-9]*"
               value="0" aria-label="Cantidad: ${nombre}" autocomplete="off">
        <button type="button" class="stepper__btn" data-accion="mas" aria-label="Agregar una: ${nombre}">+</button>
      </div>
    </article>`;
}

function renderProductos() {
  const cont = document.getElementById('productos-lista');
  cont.innerHTML = Object.entries(PRESENTACIONES)
    .map(([clave, p]) => {
      const items = BOLSAS.filter((b) => b.presentacion === clave);
      return `
        <section class="grupo" aria-labelledby="grupo-${clave}">
          <header class="grupo__cabecera">
            <h3 id="grupo-${clave}" class="grupo__titulo">${p.plural}</h3>
            <p class="grupo__meta">
              <span class="etiqueta">${p.medidas}</span>
              <span class="etiqueta etiqueta--precio">${cop(p.precio)} c/u</span>
            </p>
          </header>
          <div class="grupo__grid">${items.map(tarjetaProducto).join('')}</div>
        </section>`;
    })
    .join('');
}

/* ---------- Render: carrusel de tarjetas ---------- */

function renderTarjetas() {
  const pista = document.getElementById('carrusel-pista');
  const items = (oculto) =>
    TARJETAS.map(
      (t) => `
      <li class="carrusel__item"${oculto ? ' aria-hidden="true"' : ''}>
        <img src="assets/img/tarjetas/${t.id}.webp" alt="${oculto ? '' : t.alt}"
             loading="lazy" decoding="async">
      </li>`
    ).join('');
  // El segundo juego es una copia decorativa que permite el bucle continuo.
  pista.innerHTML = items(false) + items(true).replace(/class="carrusel__item"/g, 'class="carrusel__item carrusel__item--copia"');
}

/* ---------- Pedido ---------- */

function resumen() {
  let unidades = 0;
  let total = 0;
  const lineas = [];
  for (const b of BOLSAS) {
    const n = cantidades.get(b.id);
    if (!n) continue;
    const precio = PRESENTACIONES[b.presentacion].precio;
    unidades += n;
    total += n * precio;
    lineas.push(`• ${nombreBolsa(b)}: ${n} × ${cop(precio)} = ${cop(n * precio)}`);
  }
  return { unidades, total, lineas };
}

function mensajePedido({ unidades, total, lineas }) {
  return [
    'Hola, quiero hacer este pedido:',
    ...lineas,
    `Total: ${unidades} ${unidades === 1 ? 'bolsa' : 'bolsas'} – ${cop(total)} + domicilio`,
    ...(ref ? [`[ref: ${ref}]`] : []),
    '',
    `Entrega en ${CONFIG.zonaEntrega}. Mi barrio/dirección es: `,
  ].join('\n');
}

function actualizarBarra() {
  const r = resumen();
  const boton = document.getElementById('barra-boton');
  document.getElementById('barra-unidades').textContent =
    `${r.unidades} ${r.unidades === 1 ? 'bolsa' : 'bolsas'} + domicilio`;
  document.getElementById('barra-total').textContent = cop(r.total);

  const activo = r.unidades > 0;
  boton.setAttribute('aria-disabled', String(!activo));
  boton.classList.toggle('is-disabled', !activo);
  boton.href = activo ? enlaceWhatsApp(mensajePedido(r)) : '#productos';
  if (activo) boton.target = '_blank';
  else boton.removeAttribute('target');
  boton.querySelector('.barra__texto').textContent = activo ? 'Pedir por WhatsApp' : 'Elige tus bolsas';
}

function fijarCantidad(id, valor) {
  const n = Math.min(CONFIG.cantidadMaxima, Math.max(0, Number.parseInt(valor, 10) || 0));
  cantidades.set(id, n);
  const input = document.querySelector(`.stepper[data-id="${id}"] .stepper__input`);
  if (input && input.value !== String(n)) input.value = n;
  input?.closest('.producto')?.classList.toggle('is-seleccionado', n > 0);
  actualizarBarra();
}

function conectarSteppers() {
  const cont = document.getElementById('productos-lista');

  cont.addEventListener('click', (e) => {
    const btn = e.target.closest('.stepper__btn');
    if (!btn) return;
    const id = btn.closest('.stepper').dataset.id;
    const paso = btn.dataset.accion === 'mas' ? 1 : -1;
    fijarCantidad(id, cantidades.get(id) + paso);
  });

  // Mientras escribe: solo dígitos. Al salir del campo: se normaliza (vacío -> 0).
  cont.addEventListener('input', (e) => {
    if (!e.target.matches('.stepper__input')) return;
    e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4);
    const id = e.target.closest('.stepper').dataset.id;
    cantidades.set(id, Math.min(CONFIG.cantidadMaxima, Number(e.target.value) || 0));
    e.target.closest('.producto').classList.toggle('is-seleccionado', cantidades.get(id) > 0);
    actualizarBarra();
  });
  cont.addEventListener('focusout', (e) => {
    if (e.target.matches('.stepper__input')) fijarCantidad(e.target.closest('.stepper').dataset.id, e.target.value);
  });
  cont.addEventListener('focusin', (e) => {
    if (e.target.matches('.stepper__input')) e.target.select();
  });

  document.getElementById('barra-boton').addEventListener('click', (e) => {
    if (e.currentTarget.getAttribute('aria-disabled') === 'true') {
      e.preventDefault();
      document.getElementById('productos').scrollIntoView({ behavior: 'smooth' });
    }
  });
}

/* ---------- Carrusel ---------- */

function conectarCarrusel() {
  const carrusel = document.getElementById('carrusel');
  const boton = document.getElementById('carrusel-pausa');

  boton.addEventListener('click', () => {
    const pausado = carrusel.classList.toggle('is-pausado');
    boton.setAttribute('aria-pressed', String(pausado));
    boton.textContent = pausado ? 'Reanudar' : 'Pausar';
  });

  // Las imágenes fuera del borde visible no siempre se cargan a tiempo con loading="lazy".
  // Cuando la sección se acerca a la pantalla, se cargan todas de una vez.
  const io = new IntersectionObserver(
    (entradas) => {
      if (!entradas.some((e) => e.isIntersecting)) return;
      carrusel.querySelectorAll('img[loading="lazy"]').forEach((img) => (img.loading = 'eager'));
      io.disconnect();
    },
    { rootMargin: '600px 0px' }
  );
  io.observe(carrusel);
}

/* ---------- Enlaces generales de contacto ---------- */

function conectarContacto() {
  const texto = `Hola, tengo una pregunta sobre las bolsas navideñas.${ref ? `\n[ref: ${ref}]` : ''}`;
  document.querySelectorAll('[data-whatsapp-contacto]').forEach((a) => (a.href = enlaceWhatsApp(texto)));
}

/* ---------- Inicio ---------- */

if (CONFIG.whatsapp === '573000000000') {
  console.warn('[config] Falta configurar el número de WhatsApp en js/config.js');
}

renderProductos();
renderTarjetas();
conectarSteppers();
conectarCarrusel();
conectarContacto();
actualizarBarra();
document.getElementById('anio').textContent = new Date().getFullYear();
