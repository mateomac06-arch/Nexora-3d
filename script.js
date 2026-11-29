import * as THREE from "three";
import { STLLoader } from "three/addons/loaders/STLLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// ====== CAMBIA SOLO ESTA PARTE ======
const WHATSAPP = "593XXXXXXXXX";      // tu número: 593 + número sin el 0
const CODIGO = "NEXORA10";            // tu código de descuento
const DESCUENTO = 10;                 // porcentaje de descuento
const TOTAL = 50;                     // unidades por pieza
const STOCK = {                       // unidades que quedan (cámbialas a mano al vender)
  "Maqueta de escritorio": 50,
  "Objeto de diseño": 50,
  "Pieza de temporada": 50
};
const MODELO = "modelos/pieza1.stl";  // tu archivo STL
const CANAL_YOUTUBE = "";             // ID de tu canal de YouTube (empieza con UC)
// =====================================

const abrirWhatsApp = (texto) =>
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`, "_blank");

// Barra de promoción
document.getElementById("promo").textContent =
  `Lanzamiento: ${DESCUENTO}% de descuento con el código ${CODIGO}`;

// Cinta que se mueve sola
const cinta = document.getElementById("marquee");
cinta.innerHTML += cinta.innerHTML;

// Unidades que quedan
document.querySelectorAll("[data-stock]").forEach((p) => {
  const q = STOCK[p.dataset.stock] ?? 0;
  p.querySelector("b").textContent = q > 0 ? `Quedan ${q} de ${TOTAL}` : "Agotada";
  p.querySelector("i").style.setProperty("--w", `${(q / TOTAL) * 100}%`);
});

// Animación al hacer scroll
const io = new IntersectionObserver((items) => items.forEach((it) => {
  if (it.isIntersecting) { it.target.classList.add("in"); io.unobserve(it.target); }
}), { threshold: 0.15 });
document.querySelectorAll("section:not(.hero) > *:not(.grid):not(.serv), .card, .serv article")
  .forEach((el, i) => {
    el.classList.add("reveal");
    if (el.matches(".card, .serv article")) el.style.transitionDelay = `${(i % 4) * 0.12}s`;
    io.observe(el);
  });

// Transmisión en vivo permanente: siempre muestra tu canal cuando está en directo
const video = document.getElementById("video");
if (CANAL_YOUTUBE) {
  video.innerHTML = `<iframe src="https://www.youtube.com/embed/live_stream?channel=${CANAL_YOUTUBE}&autoplay=1&mute=1" title="Nexora en vivo" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
} else {
  video.textContent = "Pronto: mira cómo nace cada pieza, en vivo desde el taller.";
}

// Número de pedido: NX-AAMMDD-0000
function numeroPedido() {
  const d = new Date();
  const fecha = String(d.getFullYear()).slice(2) +
    String(d.getMonth() + 1).padStart(2, "0") +
    String(d.getDate()).padStart(2, "0");
  return `NX-${fecha}-${Math.floor(1000 + Math.random() * 9000)}`;
}

// "Pedir esta pieza" deja la pieza elegida en el formulario
document.querySelectorAll("[data-pieza]").forEach((b) =>
  b.addEventListener("click", () => {
    document.getElementById("tipo").value = b.dataset.pieza;
  })
);

// Enviar pedido
document.getElementById("form-pedido").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));
  const num = numeroPedido();
  const codigo = (f.codigo || "").trim().toUpperCase();
  const descuento = codigo === CODIGO
    ? `Descuento ${DESCUENTO}% (código ${CODIGO})`
    : codigo ? `Código no válido: ${codigo}` : "Sin código";
  const msg =
    `Hola Nexora, quiero hacer un pedido.\n` +
    `Número de pedido: ${num}\nNombre: ${f.nombre}\nWhatsApp: ${f.whatsapp}\n` +
    `Pieza: ${f.tipo}\nIdea: ${f.idea}\nTamaño: ${f.tamano || "por definir"}\n` +
    `Para cuándo: ${f.fecha || "por definir"}\n${descuento}`;
  document.getElementById("confirmacion").textContent =
    `Tu número de pedido es ${num}. ${descuento}. Guárdalo para consultar el estado.`;
  abrirWhatsApp(msg);
  e.target.reset();
});

// Consultar estado
document.getElementById("form-seguimiento").addEventListener("submit", (e) => {
  e.preventDefault();
  const num = document.getElementById("num").value.trim();
  abrirWhatsApp(`Hola Nexora, quiero saber el estado de mi pedido ${num}.`);
});

// Botón de contacto
document.getElementById("wa").addEventListener("click", (e) => {
  e.preventDefault();
  abrirWhatsApp("Hola Nexora, quiero más información.");
});

// Visor 3D
function iniciarVisor() {
  const caja = document.getElementById("visor");
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(caja.clientWidth, caja.clientHeight);
  caja.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(40, caja.clientWidth / caja.clientHeight, 0.1, 5000);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x333333, 1.4));
  const luz = new THREE.DirectionalLight(0xffffff, 1.6);
  luz.position.set(3, 5, 4);
  scene.add(luz);

  const ctl = new OrbitControls(cam, renderer.domElement);
  ctl.enableDamping = true;
  ctl.autoRotate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  ctl.autoRotateSpeed = 2;

  new STLLoader().load(
    MODELO,
    (geo) => {
      geo.center();
      geo.computeBoundingSphere();
      const r = geo.boundingSphere.radius;
      const mesh = new THREE.Mesh(
        geo,
        new THREE.MeshStandardMaterial({ color: 0xff5f00, metalness: 0.25, roughness: 0.45 })
      );
      mesh.rotation.x = -Math.PI / 2;
      scene.add(mesh);
      cam.position.set(0, r * 0.6, r * 3);
      ctl.update();
    },
    undefined,
    () => { caja.dataset.vacio = "Pon tu archivo STL en la carpeta modelos con el nombre pieza1.stl"; }
  );

  (function animar() {
    requestAnimationFrame(animar);
    ctl.update();
    renderer.render(scene, cam);
  })();

  window.addEventListener("resize", () => {
    renderer.setSize(caja.clientWidth, caja.clientHeight);
    cam.aspect = caja.clientWidth / caja.clientHeight;
    cam.updateProjectionMatrix();
  });
}
iniciarVisor();
