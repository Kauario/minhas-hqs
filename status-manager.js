/**
 * status-manager.js
 * Persistência e atualização de status (lido, lendo, pausado, desistido)
 * para Pastas e HQs.
 *
 * Cada item na tela deve ter data-item-id="<id>"; o status atual fica em
 * data-status, e as cores de contorno vêm de status-borders.css.
 */
const STATUS_STORAGE_KEY = "hq_reader_status_map_v1";

export const STATUS_VALUES = ["lido", "lendo", "pausado", "desistido"];

export function loadStatusMap() {
  try {
    const map = JSON.parse(localStorage.getItem(STATUS_STORAGE_KEY) || "{}");
    return map && typeof map === "object" && !Array.isArray(map) ? map : {};
  } catch {
    return {};
  }
}

export function getItemStatus(itemId) {
  return loadStatusMap()[itemId] || "nenhum";
}

export function setItemStatus(itemId, status) {
  if (!itemId) return getStatusCounts();
  const map = loadStatusMap();
  if (!status || status === "nenhum" || !STATUS_VALUES.includes(status)) {
    delete map[itemId];
  } else {
    map[itemId] = status;
  }
  try {
    localStorage.setItem(STATUS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    /* armazenamento cheio ou indisponível: mantém só o visual */
  }
  applyStatusToDOM(itemId, map[itemId] || "nenhum");
  return getStatusCounts();
}

function selectorFor(itemId) {
  const escaped =
    typeof CSS !== "undefined" && CSS.escape ? CSS.escape(String(itemId)) : String(itemId);
  return `[data-item-id="${escaped}"]`;
}

export function applyStatusToDOM(itemId, status) {
  document.querySelectorAll(selectorFor(itemId)).forEach((el) => {
    el.setAttribute("data-status", status);
  });
}

export function syncAllStatusesToDOM() {
  const map = loadStatusMap();
  document.querySelectorAll("[data-item-id]").forEach((el) => {
    const id = el.getAttribute("data-item-id");
    el.setAttribute("data-status", map[id] || "nenhum");
  });
  return getStatusCounts();
}

export function getStatusCounts() {
  const map = loadStatusMap();
  const counts = { lido: 0, lendo: 0, pausado: 0, desistido: 0 };
  Object.values(map).forEach((status) => {
    if (Object.hasOwn(counts, status)) counts[status] += 1;
  });
  return counts;
}
