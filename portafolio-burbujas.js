// Nombres de las imágenes (sin _thumb)
const nombres = [
    "imagen1.jpg",
    "imagen2.jpg",
    "imagen3.jpg",
    "imagen4.jpg",
    "imagen5.jpg",
    "imagen6.jpg",
    "imagen7.jpg",
    "imagen8.jpg",
    "imagen9.jpg",
    "imagen10.jpg",
    "imagen11.jpg"
];

const contenedor = document.getElementById('burbujas-container');
const overlay = document.getElementById('overlay-burbuja');
let burbujas = [];


let animando = false;
function crearBurbujas() {
    contenedor.innerHTML = '';
    burbujas = nombres.map((nombre, i) => {
        const img = document.createElement('img');
        img.src = `imagenes reducidas/${nombre}`;
        img.alt = `Burbuja ${i+1}`;
        img.className = 'burbuja-img';
        // Posición inicial: abajo de la pantalla, x aleatoria
        const radio = window.innerWidth < 700 ? 30 : 45;
        img._radio = radio;
        img._x = Math.random() * (window.innerWidth - 2*radio) + radio;
        img._y = window.innerHeight + Math.random()*100 + radio;
        // Velocidad inicial: más angulosa al subir
        const ang = Math.PI/2 + (Math.random()-0.5)*Math.PI/2; // Más dispersión lateral
        const v = window.innerWidth < 700 ? 0.55 : 0.85;
        img._vx = v * Math.cos(ang);
        img._vy = -v * (1.2 + Math.random()*0.7);
        img.style.left = (img._x-radio) + 'px';
        img.style.top = (img._y-radio) + 'px';
        img.addEventListener('click', () => agrandarBurbujaGrande(nombre, img));
        contenedor.appendChild(img);
        return img;
    });
    if (!animando) animarFisica();
}

let lastFrame = 0;
function animarFisica(ts) {
    animando = true;
    const fps = 60;
    if (!lastFrame) lastFrame = ts || performance.now();
    const now = ts || performance.now();
    if (now - lastFrame < 1000/fps) {
        requestAnimationFrame(animarFisica);
        return;
    }
    lastFrame = now;
    const ancho = window.innerWidth;
    const alto = window.innerHeight;
    for (let i = 0; i < burbujas.length; i++) {
        const a = burbujas[i];
        if (!a.parentNode) continue;
        a._x += a._vx;
        a._y += a._vy;
        // Rebote con paredes (cambia solo la componente correspondiente)
        if (a._x - a._radio < 0) { a._x = a._radio; a._vx *= -1; }
        if (a._x + a._radio > ancho) { a._x = ancho - a._radio; a._vx *= -1; }
        if (a._y - a._radio < 0) { a._y = a._radio; a._vy *= -1; }
        if (a._y + a._radio > alto) { a._y = alto - a._radio; a._vy *= -1; }
        // Rebote entre burbujas (elástico, solo intercambia dirección)
        for (let j = i+1; j < burbujas.length; j++) {
            const b = burbujas[j];
            const dx = b._x - a._x;
            const dy = b._y - a._y;
            const dist = Math.sqrt(dx*dx + dy*dy);
            if (dist < a._radio + b._radio) {
                // Separar
                const overlap = (a._radio + b._radio) - dist;
                const nx = dx/dist, ny = dy/dist;
                a._x -= nx*overlap/2; a._y -= ny*overlap/2;
                b._x += nx*overlap/2; b._y += ny*overlap/2;
                // Intercambiar velocidades (solo dirección, magnitud igual)
                // Proyectar velocidades sobre la normal y tangente
                const va_n = a._vx*nx + a._vy*ny;
                const vb_n = b._vx*nx + b._vy*ny;
                const va_t = -a._vx*ny + a._vy*nx;
                const vb_t = -b._vx*ny + b._vy*nx;
                // Intercambiar solo la normal
                a._vx = vb_n*nx - va_t*ny;
                a._vy = vb_n*ny + va_t*nx;
                b._vx = va_n*nx - vb_t*ny;
                b._vy = va_n*ny + vb_t*nx;
            }
        }
        a.style.left = (a._x - a._radio) + 'px';
        a.style.top = (a._y - a._radio) + 'px';
    }
    requestAnimationFrame(animarFisica);
}



function agrandarBurbujaGrande(nombre, burbuja) {
    overlay.innerHTML = '';
    overlay.style.display = 'flex';
    overlay.classList.remove('ocultar');
    setTimeout(() => overlay.classList.add('mostrar'), 10);
    const img = document.createElement('img');
    img.src = `imagenes/${nombre}`;
    img.alt = 'Imagen grande';
    overlay.appendChild(img);
    document.body.style.overflow = 'hidden';
    overlay.onclick = () => {
        overlay.classList.remove('mostrar');
        overlay.classList.add('ocultar');
        setTimeout(() => {
            overlay.style.display = 'none';
            overlay.classList.remove('ocultar');
            overlay.innerHTML = '';
            document.body.style.overflow = '';
        }, 350);
    };
}


window.addEventListener('resize', crearBurbujas);
document.addEventListener('DOMContentLoaded', crearBurbujas);
