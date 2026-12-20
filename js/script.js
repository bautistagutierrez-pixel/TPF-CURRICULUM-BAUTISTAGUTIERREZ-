// Portfolio Bautista Gutierrez · animaciones
// 1. Títulos que suben palabra por palabra
// 2. Bloques que aparecen al hacer scroll (desde abajo, los costados o con cortina)
// 3. Franjas de texto en movimiento
// 4. Barra de progreso y menú activo
// 5. Parallax: hero con el mouse, retrato con el scroll
// 6. Inclinación 3D en las imágenes del portfolio
// 7. Cursor propio
// 8. Visor de imágenes del portfolio

(function () {
  'use strict';

  const raiz = document.documentElement;
  raiz.classList.add('js');

  // Todo lo que crea el script va dentro del div contenedor
  const contenedor = document.getElementById('contenedor');

  const menosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mousePreciso = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function todos(selector, contexto) {
    return Array.from((contexto || document).querySelectorAll(selector));
  }

  // 1. Títulos partidos en palabras
  function partirEnPalabras(nodo, contador) {
    Array.from(nodo.childNodes).forEach(function (hijo) {
      if (hijo.nodeType === 3) {
        const fragmento = document.createDocumentFragment();
        hijo.textContent.split(/(\s+)/).forEach(function (pedazo) {
          if (!pedazo) {
            return;
          }
          if (/^\s+$/.test(pedazo)) {
            fragmento.appendChild(document.createTextNode(' '));
            return;
          }
          const mascara = document.createElement('span');
          mascara.className = 'palabra';
          mascara.setAttribute('aria-hidden', 'true');
          const interior = document.createElement('span');
          interior.className = 'palabra-in';
          interior.style.setProperty('--i', contador.valor++);
          interior.textContent = pedazo;
          mascara.appendChild(interior);
          fragmento.appendChild(mascara);
        });
        hijo.parentNode.replaceChild(fragmento, hijo);
      } else if (hijo.nodeType === 1 && hijo.tagName !== 'BR') {
        partirEnPalabras(hijo, contador);
      }
    });
  }

  todos('main h2, .destacado').forEach(function (titulo) {
    titulo.setAttribute('aria-label', titulo.textContent.trim());
    partirEnPalabras(titulo, { valor: 0 });
    titulo.classList.add('partido');
  });

  // 3. Franjas de texto en movimiento (se crean antes de observar los bloques)
  function crearFranja(frases, variante) {
    const franja = document.createElement('div');
    franja.className = 'franja ' + variante;
    franja.setAttribute('aria-hidden', 'true');
    const pista = document.createElement('div');
    pista.className = 'franja-pista';
    for (let copia = 0; copia < 2; copia++) {
      const grupo = document.createElement('div');
      grupo.className = 'franja-grupo';
      frases.forEach(function (frase) {
        const texto = document.createElement('span');
        texto.textContent = frase;
        grupo.appendChild(texto);
        grupo.appendChild(document.createElement('i'));
      });
      pista.appendChild(grupo);
    }
    franja.appendChild(pista);
    return franja;
  }

  const seccionQuienSoy = document.getElementById('quien-soy');
  const seccionContacto = document.getElementById('contacto');
  seccionQuienSoy.parentNode.insertBefore(
    crearFranja(['Identidad visual', 'Piezas para redes', 'Afiches y eventos', 'Collage', 'Diseño web'], 'franja-roja'),
    seccionQuienSoy
  );
  seccionContacto.parentNode.insertBefore(
    crearFranja(['Trabajemos juntos', 'Santa Rosa, La Pampa', 'Diseño gráfico', 'Escribime'], 'franja-oscura'),
    seccionContacto
  );

  // 2. Bloques que aparecen al hacer scroll
  // "subir" entra desde abajo, "izquierda" y "derecha" desde los costados,
  // "cortina" destapa la imagen con un bloque de color.
  const grupos = [
    ['section > .etiqueta, .sub, .botones, .meta, .texto > p:not(.destacado), .texto > h3, .herramientas, .datos, .intro, .descripcion, .proceso li, .lista article, .llamado, #portfolio h3', 'subir'],
    ['.contacto-info', 'izquierda'],
    ['.retrato, #contacto form', 'derecha'],
    ['#home figure, .galeria figure, .mapa', 'cortina']
  ];

  grupos.forEach(function (grupo) {
    todos(grupo[0]).forEach(function (bloque) {
      bloque.classList.add('revelar', grupo[1]);
    });
  });

  // Escalonado: los hermanos aparecen uno detrás de otro
  todos('.proceso, .lista, .galeria, .home-texto').forEach(function (padre) {
    todos(':scope > .revelar', padre).forEach(function (hijo, indice) {
      hijo.style.setProperty('--d', indice * 110);
    });
  });

  const observados = todos('.revelar, .partido');
  if ('IntersectionObserver' in window) {
    const observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
          entrada.target.classList.add('visible');
          observador.unobserve(entrada.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    observados.forEach(function (elemento) {
      observador.observe(elemento);
    });
  } else {
    observados.forEach(function (elemento) {
      elemento.classList.add('visible');
    });
  }

  // 4. Barra de progreso y menú activo
  const encabezado = document.querySelector('header');
  const barra = document.createElement('span');
  barra.className = 'progreso';
  barra.setAttribute('aria-hidden', 'true');
  encabezado.appendChild(barra);

  const linksMenu = todos('nav a');
  const secciones = todos('main section');

  function actualizarMenu() {
    const recorrido = document.documentElement.scrollHeight - window.innerHeight;
    barra.style.transform = 'scaleX(' + (recorrido > 0 ? window.scrollY / recorrido : 0) + ')';

    let actual = secciones[0].id;
    secciones.forEach(function (seccion) {
      if (seccion.getBoundingClientRect().top <= window.innerHeight * 0.4) {
        actual = seccion.id;
      }
    });
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) {
      actual = secciones[secciones.length - 1].id;
    }
    linksMenu.forEach(function (link) {
      link.classList.toggle('activo', link.getAttribute('href') === '#' + actual);
    });
  }

  // 5. Parallax del retrato con el scroll
  const retrato = document.querySelector('.retrato');

  function actualizarParallax() {
    if (menosMovimiento || !retrato) {
      return;
    }
    const caja = retrato.getBoundingClientRect();
    const avance = (window.innerHeight - caja.top) / (window.innerHeight + caja.height);
    retrato.style.setProperty('--py', Math.min(1, Math.max(0, avance)) - 0.5);
  }

  let pendiente = false;
  window.addEventListener('scroll', function () {
    if (!pendiente) {
      pendiente = true;
      requestAnimationFrame(function () {
        actualizarMenu();
        actualizarParallax();
        pendiente = false;
      });
    }
  }, { passive: true });
  actualizarMenu();
  actualizarParallax();

  // 5. Hero: la imagen y el título siguen al mouse
  const home = document.getElementById('home');
  if (!menosMovimiento && mousePreciso) {
    home.addEventListener('pointermove', function (evento) {
      const caja = home.getBoundingClientRect();
      home.style.setProperty('--mx', ((evento.clientX - caja.left) / caja.width - 0.5) * 2);
      home.style.setProperty('--my', ((evento.clientY - caja.top) / caja.height - 0.5) * 2);
    });
    home.addEventListener('pointerleave', function () {
      home.style.setProperty('--mx', 0);
      home.style.setProperty('--my', 0);
    });
  }

  // 6. Inclinación 3D en las imágenes del portfolio
  const linksGaleria = todos('.galeria a');
  if (!menosMovimiento && mousePreciso) {
    linksGaleria.forEach(function (link) {
      link.addEventListener('pointermove', function (evento) {
        const caja = link.getBoundingClientRect();
        const x = (evento.clientX - caja.left) / caja.width - 0.5;
        const y = (evento.clientY - caja.top) / caja.height - 0.5;
        link.style.setProperty('--ry', (x * 12) + 'deg');
        link.style.setProperty('--rx', (-y * 12) + 'deg');
      });
      link.addEventListener('pointerleave', function () {
        link.style.setProperty('--ry', '0deg');
        link.style.setProperty('--rx', '0deg');
      });
    });
  }

  // 7. Cursor propio: un cuadrado rojo que se agranda sobre links y botones
  if (!menosMovimiento && mousePreciso) {
    const cursor = document.createElement('div');
    cursor.className = 'cursor';
    cursor.setAttribute('aria-hidden', 'true');
    contenedor.appendChild(cursor);

    let x = 0;
    let y = 0;
    let destinoX = 0;
    let destinoY = 0;
    let visto = false;

    window.addEventListener('pointermove', function (evento) {
      destinoX = evento.clientX;
      destinoY = evento.clientY;
      if (!visto) {
        x = destinoX;
        y = destinoY;
        visto = true;
        cursor.classList.add('encendido');
      }
    });
    document.addEventListener('pointerleave', function () {
      cursor.classList.remove('encendido');
      visto = false;
    });
    document.addEventListener('pointerover', function (evento) {
      cursor.classList.toggle('grande', !!evento.target.closest('a, button, input, select, textarea, label'));
    });

    (function mover() {
      x += (destinoX - x) * 0.22;
      y += (destinoY - y) * 0.22;
      cursor.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      requestAnimationFrame(mover);
    })();
  }

  // 8. Visor de imágenes del portfolio
  const visor = document.createElement('dialog');
  visor.className = 'visor';
  visor.innerHTML =
    '<button class="visor-cerrar" type="button" aria-label="Cerrar">×</button>' +
    '<button class="visor-flecha visor-anterior" type="button" aria-label="Imagen anterior">←</button>' +
    '<figure><img src="" alt=""><figcaption></figcaption></figure>' +
    '<button class="visor-flecha visor-siguiente" type="button" aria-label="Imagen siguiente">→</button>';
  contenedor.appendChild(visor);

  const visorImagen = visor.querySelector('img');
  const visorTexto = visor.querySelector('figcaption');
  let indiceActual = 0;

  function mostrarImagen(indice) {
    indiceActual = (indice + linksGaleria.length) % linksGaleria.length;
    const link = linksGaleria[indiceActual];
    const pie = link.parentElement.querySelector('figcaption');
    visorImagen.src = link.href;
    visorImagen.alt = link.querySelector('img').alt;
    visorTexto.innerHTML = pie ? pie.innerHTML : '';
    // reinicia la animación de entrada en cada imagen
    visorImagen.classList.remove('entrando');
    void visorImagen.offsetWidth;
    visorImagen.classList.add('entrando');
  }

  linksGaleria.forEach(function (link, indice) {
    link.addEventListener('click', function (evento) {
      if (typeof visor.showModal !== 'function') {
        return;
      }
      evento.preventDefault();
      mostrarImagen(indice);
      visor.showModal();
    });
  });

  visor.querySelector('.visor-cerrar').addEventListener('click', function () {
    visor.close();
  });
  visor.querySelector('.visor-anterior').addEventListener('click', function () {
    mostrarImagen(indiceActual - 1);
  });
  visor.querySelector('.visor-siguiente').addEventListener('click', function () {
    mostrarImagen(indiceActual + 1);
  });
  visor.addEventListener('click', function (evento) {
    if (evento.target === visor) {
      visor.close();
    }
  });
  visor.addEventListener('keydown', function (evento) {
    if (evento.key === 'ArrowLeft') {
      mostrarImagen(indiceActual - 1);
    }
    if (evento.key === 'ArrowRight') {
      mostrarImagen(indiceActual + 1);
    }
  });
})();
