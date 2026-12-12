// Figuras de personajes: la ilustración oficial sobre una base, sin animaciones.
function stageMarkup(character, { profile = false } = {}) {
  const symbol = String(character.symbol).replace(/[&<>"']/g, "");
  const alt = profile ? String(character.name).replace(/"/g, "&quot;") : "";
  const image = character.portrait
    ? `<img class="fx-img" src="${character.portrait}" alt="${alt}" ${profile ? "" : 'loading="lazy"'} decoding="async" referrerpolicy="no-referrer" onerror="this.closest('.stage').classList.add('no-img')">`
    : "";
  // Ficha: la sombra es la misma ilustración en negro, aplastada y recortada a la cara superior de la base.
  const pedestal = profile ? `<span class="fx-pedestal" aria-hidden="true"><span class="fx-pedestal-top">${character.portrait ? `<img class="fx-shadow" src="${character.portrait}" alt="" decoding="async" referrerpolicy="no-referrer">` : ""}</span></span>` : "";
  return `
    <span class="stage${profile ? " is-profile" : ""}${character.portrait ? "" : " no-img"}" data-char="${character.id}" style="--c:${character.color}">
      <span class="fx-base"></span>${pedestal}
      <span class="fx-actor">${image}<span class="fx-fallback">${symbol}</span></span>
    </span>`;
}

// Inclinación 3D que sigue al puntero. Solo con mouse y sin "reducir movimiento".
const canTilt = window.matchMedia("(hover: hover) and (pointer: fine)").matches
  && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function bindTilt(root, selector, max) {
  if (!canTilt || !root) return;
  const target = (event) => (selector ? event.target.closest(selector) : root);
  root.addEventListener("pointermove", (event) => {
    const element = target(event);
    if (!element || !root.contains(element)) return;
    const rect = element.getBoundingClientRect();
    const x = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1) - .5;
    const y = Math.min(Math.max((event.clientY - rect.top) / rect.height, 0), 1) - .5;
    element.style.setProperty("--ry", `${(x * max * 2).toFixed(2)}deg`);
    element.style.setProperty("--rx", `${(-y * max * 2).toFixed(2)}deg`);
    element.style.setProperty("--px", x.toFixed(3));
    element.style.setProperty("--py", y.toFixed(3));
    element.style.setProperty("--gx", `${((x + .5) * 100).toFixed(1)}%`);
    element.style.setProperty("--gy", `${((y + .5) * 100).toFixed(1)}%`);
  });
  root.addEventListener("pointerout", (event) => {
    const element = target(event);
    if (!element || element.contains(event.relatedTarget)) return;
    ["--rx", "--ry", "--px", "--py"].forEach((property) => element.style.removeProperty(property));
  });
}

// Monedas: las sueltan los bloques del inicio.
const coinCounter = document.getElementById("coin-counter");
const coinCount = document.getElementById("coin-count");
let coins = Number(localStorage.getItem("mario-index-coins")) || 0;

function paintCoins() {
  if (coinCount) coinCount.textContent = String(coins).padStart(2, "0");
}

function addCoin() {
  coins += 1;
  try { localStorage.setItem("mario-index-coins", String(coins)); } catch (error) { /* almacenamiento no disponible */ }
  paintCoins();
  if (!coinCounter) return;
  coinCounter.classList.remove("is-bump");
  void coinCounter.offsetWidth;
  coinCounter.classList.add("is-bump");
  if (coins % 50 === 0) {
    coinCounter.classList.remove("is-oneup");
    void coinCounter.offsetWidth;
    coinCounter.classList.add("is-oneup");
  }
}

paintCoins();
