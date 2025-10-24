/** Utilidad: formatea a moneda MXN */
function toMXN(num) {
    return Number(num || 0).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
}

/** Utilidad: toma precio desde data-precio (en selects/checks) */
function getPrecioFromDataset(el) {
    const raw = el?.dataset?.precio;
    return raw ? Number(raw) : 0;
}

document.addEventListener('DOMContentLoaded', () => {

    // =========================================================================
    // 1. LÓGICA DEL CARRITO DE COMPRAS (Nuevo Código)
    // =========================================================================
    
    // Referencias DOM del Carrito
    const carritoIconoContenedor = document.getElementById('carrito-icon-contenedor');
    const carritoDropdown = document.getElementById('carrito-dropdown');
    const contadorCarrito = document.getElementById('contador-carrito');
    const listaCarrito = document.getElementById('lista-carrito');
    const totalCarritoElemento = document.getElementById('total-carrito');
    const botonVaciarCarrito = document.getElementById('vaciar-carrito');
    const botonesAgregar = document.querySelectorAll('.btn-agregar');
    
    let carrito = [];

    // Función para guardar el carrito en el localStorage
    const guardarCarrito = () => {
        localStorage.setItem('carritoKehilicious', JSON.stringify(carrito));
    };

    // Función para cargar el carrito del localStorage
    const cargarCarrito = () => {
        const carritoGuardado = localStorage.getItem('carritoKehilicious');
        if (carritoGuardado) {
            carrito = JSON.parse(carritoGuardado);
            actualizarInterfazCarrito();
        }
    };

    // Función principal para renderizar el carrito en el dropdown
    const actualizarInterfazCarrito = () => {
        listaCarrito.innerHTML = ''; // Limpiar lista actual
        let total = 0;
        let cantidadTotal = 0;

        if (carrito.length === 0) {
            listaCarrito.innerHTML = '<li class="text-muted">El carrito está vacío 😔</li>';
            totalCarritoElemento.textContent = '0.00';
            contadorCarrito.textContent = '0';
            botonVaciarCarrito.disabled = true;
            return;
        }

        carrito.forEach(producto => {
            const li = document.createElement('li');
            const subtotal = producto.precio * producto.cantidad;
            total += subtotal;
            cantidadTotal += producto.cantidad;

            li.innerHTML = `
                <span>${producto.cantidad}x ${producto.nombre}</span>
                <span>
                    $${subtotal.toFixed(2)}
                    <i class="fas fa-times-circle eliminar-item" data-id="${producto.id}" title="Eliminar uno"></i>
                </span>
            `;
            listaCarrito.appendChild(li);
        });

        totalCarritoElemento.textContent = total.toFixed(2);
        contadorCarrito.textContent = cantidadTotal;
        botonVaciarCarrito.disabled = false;
        guardarCarrito(); // Guardar después de cada actualización
    };

    // Función para agregar un producto al carrito
    const agregarAlCarrito = (e) => {
        const card = e.target.closest('.producto-item'); 
        
        if (!card) return; // Asegurar que estamos en un producto

        const productoNuevo = {
            id: card.dataset.id,
            nombre: card.dataset.nombre,
            precio: parseFloat(card.dataset.precio),
            cantidad: 1
        };

        const productoExistente = carrito.find(item => item.id === productoNuevo.id);

        if (productoExistente) {
            productoExistente.cantidad++;
        } else {
            carrito.push(productoNuevo);
        }
        
        actualizarInterfazCarrito();
        // Opcional: Mostrar una notificación
        console.log(`✅ ¡"${productoNuevo.nombre}" añadido al carrito!`);
    };

    // Función para eliminar un producto del carrito
    const eliminarDelCarrito = (e) => {
        if (e.target.classList.contains('eliminar-item')) {
            const idAEliminar = e.target.dataset.id;
            const productoExistente = carrito.find(item => item.id === idAEliminar);

            if (productoExistente) {
                if (productoExistente.cantidad > 1) {
                    productoExistente.cantidad--; // Resta uno
                } else {
                    // Elimina el producto si la cantidad es 1
                    carrito = carrito.filter(item => item.id !== idAEliminar);
                }
            }
            actualizarInterfazCarrito();
        }
    };

    // Función para vaciar el carrito
    const vaciarCarrito = () => {
        if (confirm('¿Estás seguro de que deseas vaciar todo el carrito?')) {
            carrito = [];
            actualizarInterfazCarrito();
        }
    };

    // Listeners del carrito
    botonesAgregar.forEach(btn => {
        btn.addEventListener('click', agregarAlCarrito);
    });
    listaCarrito.addEventListener('click', eliminarDelCarrito);
    botonVaciarCarrito.addEventListener('click', vaciarCarrito);

    // Inicialización del carrito
    cargarCarrito();

    // =========================================================================
    // 2. LÓGICA DEL FORMULARIO DE PEDIDOS (Tu Código Original - Playeras)
    // =========================================================================

    // Referencias a elementos que usaremos:
    const form = document.getElementById('formPedido');
    const outNombre = document.getElementById('outNombre');
    const outLista = document.getElementById('outLista');
    const outTotal = document.getElementById('outTotal');
    const btnConfirmar = document.getElementById('btnConfirmar');
    const confirmNombre = document.getElementById('confirmNombre');

    // Toast UX (aviso corto)
    const toastEl = document.getElementById('toastAviso');
    // Verifica si existen los elementos del toast (si estás en la página del formulario)
    if (toastEl) {
        const toastBtn = document.getElementById('btnToast');
        const toast = bootstrap.Toast.getOrCreateInstance(toastEl);
        toastBtn.addEventListener('click', () => toast.show());
    }

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault(); // Evita recargar la página

            // 1) Leemos campos base
            const nombre = document.getElementById('nombreCliente').value.trim();
            const selModelo = document.getElementById('selModelo');
            const selTalla = document.getElementById('selTalla');
            const selColor = document.getElementById('selColor');
            const cantidad = Number(document.getElementById('inpCantidad').value || 0);

            // Validación mínima:
            if (!nombre || !selModelo.value || !selTalla.value || !selColor.value || cantidad < 1) {
                alert('Completa nombre, modelo, talla, color y cantidad (mínimo 1).');
                return;
            }

            // 2) Precios base
            const optModelo = selModelo.options[selModelo.selectedIndex];
            const precioModelo = getPrecioFromDataset(optModelo); // precio unitario del modelo
            let total = precioModelo * cantidad;

            // 3) Extras / personalización
            const chkNombreNumero = document.getElementById('chkNombreNumero');
            const chkParcheLiga = document.getElementById('chkParcheLiga');

            const extrasSeleccionados = [];
            if (chkNombreNumero.checked) {
                total += getPrecioFromDataset(chkNombreNumero) * cantidad; // costo por prenda
                extrasSeleccionados.push('Nombre y número');
            }
            if (chkParcheLiga.checked) {
                total += getPrecioFromDataset(chkParcheLiga) * cantidad; // costo por prenda
                extrasSeleccionados.push('Parche de liga');
            }

            // Campos condicionales (solo se muestran en resumen si tienen contenido)
            const inpNombre = document.getElementById('inpNombre')?.value.trim();
            const inpNumero = document.getElementById('inpNumero')?.value.trim();

            // 4) Envío e instrucciones
            const selEnvio = document.getElementById('selEnvio');
            const optEnvio = selEnvio.options[selEnvio.selectedIndex];
            const costoEnvio = getPrecioFromDataset(optEnvio);
            total += costoEnvio;

            const txtInstr = document.getElementById('txtInstrucciones').value.trim();

            // 5) Pintamos resumen
            outNombre.textContent = nombre;

            // Lista HTML del pedido
            outLista.innerHTML = `
                <li><strong>Modelo:</strong> ${selModelo.value} — ${toMXN(precioModelo)} c/u × ${cantidad}</li>
                <li><strong>Talla:</strong> ${selTalla.value}</li>
                <li><strong>Color:</strong> ${selColor.value}</li>
                <li><strong>Extras:</strong> ${extrasSeleccionados.length ? extrasSeleccionados.join(', ') : 'Ninguno'}</li>
                ${(inpNombre || inpNumero) ? `<li><strong>Personalización:</strong> ${inpNombre ? 'Nombre: ' + inpNombre : ''} ${inpNumero ? ' | Número: ' + inpNumero : ''}</li>` : ''}
                <li><strong>Envío:</strong> ${selEnvio.value} — ${toMXN(costoEnvio)}</li>
                ${txtInstr ? `<li><strong>Instrucciones:</strong> ${txtInstr}</li>` : ''}
            `;

            outTotal.textContent = toMXN(total);

            // Habilitamos confirmar y pasamos nombre al modal
            btnConfirmar.disabled = false;
            confirmNombre.textContent = nombre;
        });

        // Reset: limpiar también el resumen
        form.addEventListener('reset', () => {
            setTimeout(() => {
                outNombre.textContent = '—';
                outLista.innerHTML = '<li class="text-muted">Aún no has generado tu pedido.</li>';
                outTotal.textContent = '$0';
                btnConfirmar.disabled = true;
            }, 0);
        });
    }


    // =========================================================================
    // 3. LÓGICA DEL BOTÓN FLOTANTE DE WHATSAPP (Tu Código Original Corregido)
    // =========================================================================
    const waBtn = document.querySelector('.whatsapp-float');
    if (!waBtn) return; // Si no hay botón en la página, salimos

    // 1) Mensaje dinámico según hora local (9 a 18 h "en línea")
    const h = new Date().getHours();
    const enHorario = h >= 9 && h < 18;
    const msg = enHorario ? '¡Respondo ahora! ⏱️' : 'Fuera de horario, te contesto pronto 🌙';

    waBtn.title = `WhatsApp — ${msg}`;
    waBtn.setAttribute('aria-label', `Chatea por WhatsApp — ${msg}`);

    // Prefill del texto en el chat
    const telefono = '527221234567'; 
    const texto = encodeURIComponent('Hola, vengo del sitio web. Me interesa hacer un pedido.');
    waBtn.href = `https://wa.me/${telefono}?text=${texto}`;

    // 2) Mostrar/ocultar por scroll (aparece al bajar 300px)
    const UMBRAL = 300;

    const toggleWA = () => {
        if (window.scrollY > UMBRAL) {
            waBtn.classList.add('is-visible');
        } else {
            waBtn.classList.remove('is-visible');
        }
    };

    // Estado inicial y listener
    toggleWA();
    window.addEventListener('scroll', toggleWA, { passive: true });
});