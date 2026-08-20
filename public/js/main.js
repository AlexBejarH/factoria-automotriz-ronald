// ====== OFERTAS MINI-CAROUSEL ======
const whatsappNumero = '51910029387';

function crearWhatsAppUrl(detalle) {
  const mensaje = `Hola, quiero consultar por ${detalle}.`;
  return `https://wa.me/${whatsappNumero}?text=${encodeURIComponent(mensaje)}`;
}

function abrirWhatsAppConsulta(detalle) {
  window.open(crearWhatsAppUrl(detalle), '_blank', 'noopener');
}

const ofertasTrack = document.getElementById('ofertasTrack');
const ofertasNav = document.getElementById('ofertasNav');

// ====== OFERTAS CAROUSEL (scroll JS) ======
let isOfertasPaused = false;
let ofertasScrollInterval = null;
let ofertasContainer = null;

function iniciarScrollOfertas() {
  clearInterval(ofertasScrollInterval);
  ofertasScrollInterval = setInterval(() => {
    if (!isOfertasPaused && ofertasContainer) {
      ofertasContainer.scrollLeft += 1;
      // Bucle infinito: reset a la mitad (clones)
      if (ofertasContainer.scrollLeft >= ofertasContainer.scrollWidth / 2) {
        ofertasContainer.scrollLeft = 0;
      }
    }
  }, 20);
}

// ====== STATS COUNTER ANIMATION ======
const statsNums = document.querySelectorAll('.stat-num[data-target]');
if (statsNums.length > 0) {
  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.target);
        const prefix = el.dataset.prefix || '';
        const suffix = el.dataset.suffix || '';
        const duration = 1800;
        const step = target / (duration / 16);
        let current = 0;
        const timer = setInterval(() => {
          current += step;
          if (current >= target) { current = target; clearInterval(timer); }
          const display = Math.floor(current);
          const formatted = display >= 1000 ? display.toLocaleString('es-PE') : display;
          el.textContent = prefix + formatted + suffix;
        }, 16);
        statsObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  statsNums.forEach(el => statsObserver.observe(el));
}

async function cargarOfertasWeb() {
  try {
    const res = await fetch('/api/ofertas');
    const ofertas = await res.json();

    if (ofertas.length === 0) {
      ofertasTrack.innerHTML = '<p style="color:var(--silver);padding:20px;">No hay ofertas disponibles en este momento.</p>';
      return;
    }

    function buildCard(o) {
      const card = document.createElement('div');
      card.className = 'oferta-card';
      const imgHtml = o.imagen.length > 5
        ? `<img src="${o.imagen}" width="100%" height="100%" style="object-fit:cover;">`
        : o.imagen;
      card.innerHTML = `
        ${o.badge ? '<div class="oferta-badge">' + o.badge + '</div>' : ''}
        <div class="oferta-img">${imgHtml}</div>
        <div class="oferta-body">
          <h3>${o.titulo}</h3>
          <p>${o.descripcion}</p>
          <div class="oferta-pricing">
            ${o.precio_antiguo ? '<span class="price-old">' + o.precio_antiguo + '</span>' : ''}
            <span class="price-new">${o.precio_nuevo}</span>
          </div>
          <a class="oferta-cta" href="${crearWhatsAppUrl('la oferta ' + o.titulo)}" target="_blank" rel="noopener">Reservar ahora</a>
        </div>
      `;
      return card;
    }

    ofertasTrack.innerHTML = '';
    // Cargar cards + clones para bucle infinito
    ofertas.forEach(o => ofertasTrack.appendChild(buildCard(o)));
    ofertas.forEach(o => ofertasTrack.appendChild(buildCard(o)));

    ofertasContainer = ofertasTrack.parentElement;

    // Pausar en hover / touch
    ofertasContainer.addEventListener('mouseenter', () => { isOfertasPaused = true; });
    ofertasContainer.addEventListener('mouseleave', () => { isOfertasPaused = false; });
    ofertasContainer.addEventListener('touchstart', () => { isOfertasPaused = true; }, { passive: true });
    ofertasContainer.addEventListener('touchend', () => {
      setTimeout(() => { isOfertasPaused = false; }, 2500);
    }, { passive: true });

    iniciarScrollOfertas();

  } catch (err) {
    console.error('Error cargando ofertas:', err);
  }
}

document.addEventListener('DOMContentLoaded', cargarOfertasWeb);

document.addEventListener('DOMContentLoaded', function() {
  // Botones productos → WhatsApp
  document.querySelectorAll('.producto-card .add-btn').forEach(function(btn) {
    const card = btn.closest('.producto-card');
    const producto = card ? card.querySelector('h4') : null;
    const nombre = producto ? producto.textContent.trim() : 'un producto';
    btn.removeAttribute('onclick');
    btn.addEventListener('click', function() {
      abrirWhatsAppConsulta('disponibilidad de ' + nombre);
    });
  });

  document.querySelectorAll('a[href="#contacto"]:not(.nav-links a)').forEach(function(link) {
    const texto = link.textContent.trim().toLowerCase();
    if (texto.includes('reservar') || texto.includes('contáct') || texto.includes('contact')) {
      link.href = crearWhatsAppUrl(link.textContent.trim());
      link.target = '_blank';
      link.rel = 'noopener';
    }
  });

  // Flechas del carousel de ofertas
  const prevBtn = document.getElementById('ofertasPrev');
  const nextBtn = document.getElementById('ofertasNext');
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      isOfertasPaused = true;
      if (ofertasContainer) ofertasContainer.scrollBy({ left: -360, behavior: 'smooth' });
      setTimeout(() => { isOfertasPaused = false; }, 1200);
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      isOfertasPaused = true;
      if (ofertasContainer) ofertasContainer.scrollBy({ left: 360, behavior: 'smooth' });
      setTimeout(() => { isOfertasPaused = false; }, 1200);
    });
  }
});


// ====== SCROLL REVEAL ======
const revealElements = document.querySelectorAll('.reveal');
const revealObs = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('visible'); revealObs.unobserve(e.target); }});
},{threshold:.12});
revealElements.forEach(r=>revealObs.observe(r));


// ====== SMOOTH ACTIVE NAV ======
const allSections = document.querySelectorAll('section[id], div[id="stats"]');
const allNavLinks = document.querySelectorAll('.nav-links a');
window.addEventListener('scroll',()=>{
  let current='';
  allSections.forEach(s=>{if(window.scrollY>=s.offsetTop-100)current=s.id;});
  allNavLinks.forEach(a=>{
    a.style.color=a.getAttribute('href')==='#'+current?'var(--white)':'var(--silver)';
  });
},{ passive:true });

// ====== VALIDACIONES ======

function showError(fieldId, message) {
  var errorEl = document.getElementById('error-' + fieldId);
  var inputEl = document.getElementById(fieldId);
  if (errorEl) { errorEl.textContent = message; errorEl.style.display = 'block'; }
  if (inputEl) { inputEl.style.borderColor = '#D9231D'; }
}

function clearError(fieldId) {
  var errorEl = document.getElementById('error-' + fieldId);
  var inputEl = document.getElementById(fieldId);
  if (errorEl) { errorEl.textContent = ''; errorEl.style.display = 'none'; }
  if (inputEl) { inputEl.style.borderColor = 'rgba(255,255,255,0.1)'; }
}

function validarNombre() {
  var val = document.getElementById('nombre').value.trim();
  var palabras = val.split(/\s+/).filter(function(p){ return p.length > 0; });
  if (palabras.length < 3) {
    showError('nombre', 'Ingresa tu nombre y tus 2 apellidos. Ej: Juan Perez Gomez');
    return false;
  }
  clearError('nombre');
  return true;
}

function validarTelefono() {
  var val = document.getElementById('telefono').value.trim();
  if (/[^0-9]/.test(val)) {
    showError('telefono', 'Solo debes ingresar numeros. No se permiten letras ni espacios.');
    return false;
  }
  if (val.length !== 9) {
    showError('telefono', 'El numero de celular debe tener exactamente 9 digitos.');
    return false;
  }
  if (val[0] !== '9') {
    showError('telefono', 'El numero de celular debe empezar con 9.');
    return false;
  }
  clearError('telefono');
  return true;
}

function validarServicio() {
  var val = document.getElementById('servicio').value;
  if (!val) {
    showError('servicio', 'Selecciona el servicio que necesitas.');
    return false;
  }
  clearError('servicio');
  return true;
}

function validarVehiculo() {
  var val = document.getElementById('vehiculo').value.trim();
  var palabras = val.split(/\s+/).filter(function(p){ return p.length > 0; });
  if (palabras.length < 2) {
    showError('vehiculo', 'Ingresa la marca y el modelo. Ej: Toyota Corolla');
    return false;
  }
  clearError('vehiculo');
  return true;
}

// Validacion en tiempo real
document.addEventListener('DOMContentLoaded', function() {
  var nombreEl = document.getElementById('nombre');
  var telefonoEl = document.getElementById('telefono');
  var servicioEl = document.getElementById('servicio');
  var vehiculoEl = document.getElementById('vehiculo');
  var btnSubmit = document.getElementById('btn-submit');

  if (nombreEl) { nombreEl.addEventListener('blur', validarNombre); }
  if (telefonoEl) {
    telefonoEl.addEventListener('input', function() {
      this.value = this.value.replace(/[^0-9]/g, '');
      if (this.value.length > 9) { this.value = this.value.slice(0, 9); }
    });
    telefonoEl.addEventListener('blur', validarTelefono);
  }
  if (servicioEl) { servicioEl.addEventListener('change', validarServicio); }
  if (vehiculoEl) { vehiculoEl.addEventListener('blur', validarVehiculo); }
  if (btnSubmit) { btnSubmit.addEventListener('click', enviarFormulario); }
});

// ====== ENVIAR FORMULARIO ======
async function enviarFormulario(e) {
  if (e) e.preventDefault();
  var btn = document.getElementById('btn-submit');

  var n = validarNombre();
  var t = validarTelefono();
  var s = validarServicio();
  var v = validarVehiculo();
  if (!n || !t || !s || !v) return;

  var data = {
    nombre: document.getElementById('nombre').value.trim(),
    telefono: document.getElementById('telefono').value.trim(),
    servicio: document.getElementById('servicio').value,
    vehiculo: document.getElementById('vehiculo').value.trim(),
    mensaje: document.getElementById('mensaje').value.trim()
  };

  btn.textContent = 'Guardando...';
  btn.disabled = true;
  btn.style.opacity = '0.6';

  try {
    var res = await fetch('/api/clientes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (res.ok) {
      // Abrir WhatsApp con los datos pre-llenados para confirmar la cita
      var mensajeWA = `Hola Factoría Ronald, deseo reservar una cita:\n\n` +
        `👤 Nombre: ${data.nombre}\n` +
        `📱 WhatsApp: ${data.telefono}\n` +
        `🔧 Servicio: ${data.servicio}\n` +
        `🚗 Vehículo: ${data.vehiculo}` +
        (data.mensaje ? `\n\n💬 ${data.mensaje}` : '');
      window.open(`https://wa.me/${whatsappNumero}?text=${encodeURIComponent(mensajeWA)}`, '_blank', 'noopener');

      btn.textContent = '✓ ¡Solicitud enviada!';
      btn.style.background = '#1E7E4A';
      document.getElementById('nombre').value = '';
      document.getElementById('telefono').value = '';
      document.getElementById('servicio').value = '';
      document.getElementById('vehiculo').value = '';
      document.getElementById('mensaje').value = '';
      setTimeout(function() {
        btn.textContent = 'Enviar solicitud de cita →';
        btn.style.background = '';
        btn.disabled = false;
        btn.style.opacity = '1';
      }, 3000);
    } else {
      btn.textContent = 'Error al guardar';
      btn.style.background = '#B01B16';
      setTimeout(function() {
        btn.textContent = 'Enviar solicitud de cita →';
        btn.style.background = '';
        btn.disabled = false;
        btn.style.opacity = '1';
      }, 2500);
    }
  } catch (error) {
    // Si falla el API (ej. sin servidor), abrir WhatsApp directamente como fallback
    var mensajeWA = `Hola Factoría Ronald, deseo reservar una cita:\n\n` +
      `👤 Nombre: ${data.nombre}\n` +
      `📱 WhatsApp: ${data.telefono}\n` +
      `🔧 Servicio: ${data.servicio}\n` +
      `🚗 Vehículo: ${data.vehiculo}` +
      (data.mensaje ? `\n\n💬 ${data.mensaje}` : '');
    window.open(`https://wa.me/${whatsappNumero}?text=${encodeURIComponent(mensajeWA)}`, '_blank', 'noopener');

    btn.textContent = '✓ Abriendo WhatsApp...';
    btn.style.background = '#1E7E4A';
    setTimeout(function() {
      btn.textContent = 'Enviar solicitud de cita →';
      btn.style.background = '';
      btn.disabled = false;
      btn.style.opacity = '1';
    }, 3000);
  }
}

// ====== EFECTO DE RATON (BURBUJAS) ======
document.addEventListener('mousemove', function(e) {
  // Variables CSS para el efecto Neon
  document.documentElement.style.setProperty('--mouse-x', e.clientX + 'px');
  document.documentElement.style.setProperty('--mouse-y', e.clientY + 'px');

  // Burbujitas que siguen al cursor
  if(Math.random() > 0.8) return;
  
  const bubble = document.createElement('div');
  const size = Math.random() * 15 + 5;
  bubble.style.position = 'fixed';
  bubble.style.left = e.clientX + 'px';
  bubble.style.top = e.clientY + 'px';
  bubble.style.width = size + 'px';
  bubble.style.height = size + 'px';
  bubble.style.borderRadius = '50%';
  // Estilo Glass/Neon para la burbuja
  bubble.style.border = '1px solid rgba(255, 153, 0, 0.6)';
  bubble.style.boxShadow = '0 0 8px rgba(255, 153, 0, 0.4), inset 0 0 5px rgba(255, 153, 0, 0.2)';
  bubble.style.backgroundColor = 'rgba(255, 153, 0, 0.1)';
  bubble.style.pointerEvents = 'none';
  bubble.style.zIndex = '9999';
  bubble.style.transform = 'translate(-50%, -50%)';
  bubble.style.transition = 'all 0.8s ease-out';
  
  document.body.appendChild(bubble);
  
  setTimeout(() => {
    bubble.style.opacity = '0';
    // Se elevan como burbujas y crecen
    bubble.style.transform = `translate(-50%, ${-50 - Math.random() * 50}px) scale(1.5)`;
  }, 10);
  
  setTimeout(() => {
    bubble.remove();
  }, 800);
});

// ====== CATÁLOGO MODAL ======
async function abrirCatalogo(servicio) {
  const slug = servicio
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const detalleSlug = slug.includes('mecanica') || slug.includes('meca-nica')
    ? 'mecanica-general'
    : (slug.includes('neumaticos') || slug.includes('neuma-ticos') ? 'neumaticos' : '');

  if (detalleSlug) {
    window.location.href = 'servicio.html?categoria=' + encodeURIComponent(detalleSlug);
    return;
  }

  document.getElementById('modalTitle').textContent = 'Catálogo: ' + servicio;
  document.getElementById('catalogoModal').classList.add('active');
  document.body.style.overflow = 'hidden';
  
  const modalBody = document.getElementById('modalBody');
  modalBody.innerHTML = '<p style="text-align:center;color:var(--silver);">Cargando catálogo...</p>';
  
  try {
    const res = await fetch('/api/catalogo?servicio=' + encodeURIComponent(servicio));
    const items = await res.json();
    
    if(items.length === 0) {
      modalBody.innerHTML = '<p style="text-align:center;color:var(--silver);">No hay productos registrados para este servicio aún.</p>';
      return;
    }
    
    modalBody.innerHTML = '';
    items.forEach(i => {
      const itemDiv = document.createElement('div');
      itemDiv.className = 'cat-item';
      
      const imgHtml = i.imagen && i.imagen.length > 5 
        ? `<img src="${i.imagen}" alt="${i.producto}">` 
        : (i.imagen || '⚙');
        
      const marcaHtml = i.marca ? ` - ${i.marca}` : '';
      const codHtml = i.codigo ? `COD: ${i.codigo}${marcaHtml}` : (i.marca ? `MARCA: ${i.marca}` : '');
      
      itemDiv.innerHTML = `
        <div class="cat-img">${imgHtml}</div>
        <div class="cat-info">
          ${codHtml ? `<span class="cat-codigo">${codHtml}</span>` : ''}
          <div class="cat-title">${i.producto}</div>
          <div class="cat-desc">${i.descripcion || ''}</div>
        </div>
        <div class="cat-precio">${i.precio}</div>
      `;
      modalBody.appendChild(itemDiv);
    });
    
  } catch(err) {
    modalBody.innerHTML = '<p style="text-align:center;color:var(--red);">Error cargando el catálogo.</p>';
  }
}

function cerrarCatalogo(e) {
  if (e && e.target !== document.getElementById('catalogoModal') && !e.target.classList.contains('modal-close')) return;
  document.getElementById('catalogoModal').classList.remove('active');
  document.body.style.overflow = '';
}



// ====== EFECTO HACKER (SCRAMBLE TEXT) EN NAVEGACION (MÓVIL AHORA SE ACTIVA AL ABRIR EL MENÚ) ======
const navLetters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";

document.querySelectorAll(".nav-links.aws-mono a").forEach(link => {
  link.dataset.value = link.innerText;

  link.addEventListener("mouseover", event => {
    // Solo aplicar mouseover en desktop
    if (window.innerWidth <= 900) return;
    
    let iterations = 0;
    clearInterval(link.interval);
    
    link.interval = setInterval(() => {
      event.target.innerText = event.target.innerText.split("")
        .map((letter, index) => {
          if(index < iterations) return event.target.dataset.value[index];
          return navLetters[Math.floor(Math.random() * navLetters.length)];
        }).join("");
      
      if(iterations >= event.target.dataset.value.length){
        clearInterval(link.interval);
        event.target.innerText = event.target.dataset.value; 
      }
      iterations += 1 / 3;
    }, 30);
  });
});


// ====== SCROLL PROGRESS BAR ======
window.addEventListener('scroll', () => {
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
  const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) : 0;
  document.documentElement.style.setProperty('--scroll', scrollPercent);
});
// Trigger once on load
window.dispatchEvent(new Event('scroll'));

// ====== HAMBURGER MENU (MÓVIL) ======
function toggleMenu() {
  const navLinks = document.querySelector('.nav-links');
  const nav = document.querySelector('nav');
  const hamburger = document.querySelector('.hamburger');
  const isOpen = navLinks.classList.toggle('open');
  nav.classList.toggle('menu-open', isOpen);
  // Animar el hamburger → X
  const spans = hamburger.querySelectorAll('span');
  if (isOpen) {
    spans[0].style.cssText = 'transform:translateY(7px) rotate(45deg);';
    spans[1].style.cssText = 'opacity:0;';
    spans[2].style.cssText = 'transform:translateY(-7px) rotate(-45deg);';
    
    // Activar el efecto hacker (scramble de letras) inmediatamente al abrir
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
    document.querySelectorAll(".nav-links.aws-mono a").forEach(link => {
      if (!link.dataset.value) link.dataset.value = link.innerText;
      let iterations = 0;
      clearInterval(link.interval);
      link.interval = setInterval(() => {
        link.innerText = link.innerText.split("")
          .map((letter, index) => {
            if(index < iterations) return link.dataset.value[index];
            return letters[Math.floor(Math.random() * letters.length)];
          }).join("");
        
        if(iterations >= link.dataset.value.length){
          clearInterval(link.interval);
          link.innerText = link.dataset.value;
        }
        iterations += 1 / 3;
      }, 30);
    });

  } else {
    spans[0].style.cssText = '';
    spans[1].style.cssText = '';
    spans[2].style.cssText = '';
  }
}

// Cerrar menú al hacer click en un link del nav
document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', function(e) {
    const isMobile = window.innerWidth <= 900;
    if (isMobile) {
      this.classList.add('clicked');
      setTimeout(() => {
        this.classList.remove('clicked');
        const navLinks = document.querySelector('.nav-links');
        const nav = document.querySelector('nav');
        const hamburger = document.querySelector('.hamburger');
        if (navLinks.classList.contains('open')) {
          navLinks.classList.remove('open');
          nav.classList.remove('menu-open');
          hamburger.querySelectorAll('span').forEach(s => s.style.cssText = '');
        }
      }, 300);
    }
  });
});

// Cerrar menú al hacer click fuera
document.addEventListener('click', (e) => {
  const nav = document.querySelector('nav');
  const navLinks = document.querySelector('.nav-links');
  if (navLinks && navLinks.classList.contains('open') && !nav.contains(e.target)) {
    navLinks.classList.remove('open');
    nav.classList.remove('menu-open');
    document.querySelector('.hamburger').querySelectorAll('span').forEach(s => s.style.cssText = '');
  }
});

// ====== SCROLLSPY (Luz roja en menú al hacer scroll) ======
const sections = document.querySelectorAll('section[id], div[id="ofertas"], div[id="productos"], div[id="testimonios"]');
const navItems = document.querySelectorAll('.nav-links a[href^="#"]');

const observerOptions = {
  root: null,
  rootMargin: '-20% 0px -70% 0px',
  threshold: 0
};

const scrollSpyObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.getAttribute('id');
      navItems.forEach(item => item.classList.remove('active-scroll'));
      const activeLink = document.querySelector('.nav-links a[href="#' + id + '"]');
      if (activeLink) activeLink.classList.add('active-scroll');
    }
  });
}, observerOptions);

sections.forEach(sec => {
  if (sec) scrollSpyObserver.observe(sec);
});

// ====== EFECTO LUZ ROJA EN TARJETAS AL SCROLLEAR (MÓVIL) ======
const cardSelector = '.service-card, .producto-card, .oferta-card, .image-wrapper, .mant-visual, .testimonio-card, .detalle-producto, .nav-cta, .slide-btn, .add-btn, .detalle-consulta, .oferta-cta, .form-submit, .logo, .logo img, .filosofia-card';
const cards = document.querySelectorAll(cardSelector);

const cardObserverOptions = {
  root: null,
  rootMargin: '-15% 0px -15% 0px', // Tolerancia mejorada para que se activen más rápido
  threshold: 0
};

const cardObserver = new IntersectionObserver((entries) => {
  const isMobile = window.innerWidth <= 900;
  if (!isMobile) return; // Solo aplicamos el efecto automático en móvil
  
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('active-hover');
    } else {
      entry.target.classList.remove('active-hover');
    }
  });
}, cardObserverOptions);

// Observar los elementos existentes
cards.forEach(card => {
  if (card) cardObserver.observe(card);
});

// Observar nuevos elementos dinámicos (como ofertas o productos que carguen luego)
const dynamicObserver = new MutationObserver((mutations) => {
  mutations.forEach(mutation => {
    mutation.addedNodes.forEach(node => {
      if (node.nodeType === 1) {
        if (node.matches && node.matches(cardSelector)) {
          cardObserver.observe(node);
        }
        const childCards = node.querySelectorAll ? node.querySelectorAll(cardSelector) : [];
        childCards.forEach(child => cardObserver.observe(child));
      }
    });
  });
});

dynamicObserver.observe(document.body, { childList: true, subtree: true });

// ====== HERO SLIDER CONTINUO + BOTONES ======
let heroScrollInterval;
let isHeroPaused = false;
const heroContainer = document.getElementById('slidesWrapper');

function startHeroScroll() {
  if (!heroContainer) return;
  heroScrollInterval = setInterval(() => {
    if (!isHeroPaused) {
      heroContainer.scrollLeft += 2; // Un poco más rápido para asegurar que se note
      // Bucle infinito: si llegamos a la mitad de todo el ancho (porque están duplicados)
      if (heroContainer.scrollLeft >= heroContainer.scrollWidth / 2) {
        heroContainer.scrollLeft = 0;
      }
    }
  }, 20); // Fluidez (velocidad 100px por seg)
}

const HERO_MOBILE_BREAKPOINT = 768;
let heroAutoAdvanceInterval;

if (heroContainer) {
  // Clonar slides dinámicamente para el bucle
  const originalSlides = Array.from(heroContainer.children);
  originalSlides.forEach(slide => {
    const clone = slide.cloneNode(true);
    heroContainer.appendChild(clone);
  });

  if (window.innerWidth <= HERO_MOBILE_BREAKPOINT) {
    // En móvil el ticker continuo deja ver dos títulos gigantes cortados a la vez.
    // En su lugar avanzamos un slide completo cada pocos segundos y lo dejamos en reposo.
    heroAutoAdvanceInterval = setInterval(() => {
      if (!isHeroPaused) scrollHero(1);
    }, 5000);
  } else {
    startHeroScroll();
  }

  // Pausa/Reanuda solo cuando el usuario hace clic/tap (no en las flechas)
  heroContainer.addEventListener('click', (e) => {
    if (e.target.classList.contains('hero-arrow')) return;
    isHeroPaused = !isHeroPaused;
  });
}

function scrollHero(direction) {
  if (!heroContainer) return;
  const slideWidth = window.innerWidth;
  
  // Pausar auto-scroll mientras se mueve
  isHeroPaused = true;
  
  heroContainer.scrollBy({ left: direction * slideWidth, behavior: 'smooth' });
  
  // Reanudar tras saltar
  setTimeout(() => {
    isHeroPaused = false;
    // Bucle para clics continuos
    if (heroContainer.scrollLeft >= heroContainer.scrollWidth / 2) {
      heroContainer.scrollLeft -= heroContainer.scrollWidth / 2;
    } else if (heroContainer.scrollLeft <= 0) {
      heroContainer.scrollLeft += heroContainer.scrollWidth / 2;
    }
  }, 600);
}
