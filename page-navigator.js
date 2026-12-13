/**
 * page-navigator.js
 * Padronização dos botões Anterior/Próxima no navegador de páginas (CBR/CBZ).
 *
 * Opções:
 * - getState(): retorna { currentIndex, totalPages, rtl? }
 * - onPageChange(index): chamado quando a página deve mudar
 * - prevId / nextId / counterId: ids dos elementos (padrão: btn-prev-page,
 *   btn-next-page, page-counter)
 * - keyboard: se true (padrão), as setas do teclado viram a página,
 *   respeitando a direção de leitura (rtl) e sem rolar a tela
 * - isActive(): se fornecido e retornar false, o teclado é ignorado
 *   (útil quando o leitor está fechado)
 * - formatCounter(currentIndex, totalPages): texto do contador
 *
 * Retorna { goToPage, render, destroy }. Chame render() quando o estado
 * mudar por fora (abrir/fechar o leitor, trocar de página pelo slider)
 * e destroy() para remover os eventos.
 */
export function createPageNavigator({
  getState,
  onPageChange,
  prevId = "btn-prev-page",
  nextId = "btn-next-page",
  counterId = "page-counter",
  keyboard = true,
  isActive = null,
  formatCounter = null,
}) {
  const prevBtn = document.getElementById(prevId);
  const nextBtn = document.getElementById(nextId);
  const counterEl = document.getElementById(counterId);

  function goToPage(targetIndex) {
    const { currentIndex, totalPages } = getState();
    if (!totalPages || totalPages <= 0) return;

    const clamped = Math.max(0, Math.min(totalPages - 1, targetIndex));
    if (clamped === currentIndex) return;

    onPageChange(clamped);
    render();
  }

  function render() {
    const state = getState();
    const { currentIndex, totalPages } = state;
    const hasPages = totalPages > 0;

    // O estado pode informar canPrev/canNext/counterText (ex.: modo de
    // página dupla, em que a última dupla não tem próxima página e o
    // contador mostra um intervalo). Sem isso, vale a regra simples.
    if (prevBtn) prevBtn.disabled = !hasPages || !(state.canPrev ?? currentIndex > 0);
    if (nextBtn) nextBtn.disabled = !hasPages || !(state.canNext ?? currentIndex < totalPages - 1);
    if (counterEl) {
      counterEl.textContent = state.counterText ?? (formatCounter
        ? formatCounter(currentIndex, totalPages)
        : hasPages
          ? `Página ${currentIndex + 1}/${totalPages}`
          : "Página 0/0");
    }
  }

  const onPrev = () => goToPage(getState().currentIndex - 1);
  const onNext = () => goToPage(getState().currentIndex + 1);
  const onKey = (e) => {
    if (isActive && !isActive()) return;
    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const { currentIndex, rtl } = getState();
    // Em leitura da direita para a esquerda (mangá), a seta para a
    // direita volta a página, como no toque nas laterais.
    const forward = e.key === "ArrowRight" ? !rtl : !!rtl;
    goToPage(currentIndex + (forward ? 1 : -1));
  };

  if (prevBtn) prevBtn.addEventListener("click", onPrev);
  if (nextBtn) nextBtn.addEventListener("click", onNext);
  if (keyboard) document.addEventListener("keydown", onKey);

  function destroy() {
    if (prevBtn) prevBtn.removeEventListener("click", onPrev);
    if (nextBtn) nextBtn.removeEventListener("click", onNext);
    if (keyboard) document.removeEventListener("keydown", onKey);
  }

  render();
  return { goToPage, render, destroy };
}
