/**
 * zip-comic-extractor.js
 * Lê arquivos .zip e extrai arquivos internos .cbr ou .cbz para o leitor.
 * Requer JSZip disponível no escopo global (window.JSZip).
 *
 * Os quadrinhos saem ordenados pelo nome (ordem natural, capítulo 2
 * antes do 10). Se openComicCallback for fornecido, ele recebe a lista
 * de File extraídos; a lista também é retornada.
 */
export async function extractComicsFromZip(zipFileOrBuffer, openComicCallback) {
  const JSZipLib = typeof JSZip !== "undefined" ? JSZip : globalThis.JSZip;
  if (!JSZipLib) {
    throw new Error("JSZip não encontrado. Inclua a biblioteca JSZip antes de chamar extractComicsFromZip.");
  }

  const zip = await JSZipLib.loadAsync(zipFileOrBuffer);
  const comicEntries = [];

  zip.forEach((relativePath, file) => {
    if (file.dir || relativePath.startsWith("__MACOSX/")) return;
    const baseName = relativePath.split("/").pop();
    if (!baseName || baseName.startsWith(".")) return;
    if (/\.(cbz|cbr)$/i.test(baseName)) {
      comicEntries.push(file);
    }
  });

  if (comicEntries.length === 0) {
    throw new Error("Nenhum arquivo .cbr ou .cbz encontrado dentro do .zip.");
  }

  comicEntries.sort((a, b) =>
    a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" })
  );

  const extractedFiles = [];
  for (const entry of comicEntries) {
    const blob = await entry.async("blob");
    const cleanName = entry.name.split("/").pop();
    const type = /\.cbz$/i.test(cleanName)
      ? "application/vnd.comicbook+zip"
      : "application/vnd.comicbook-rar";
    extractedFiles.push(new File([blob], cleanName, { type }));
  }

  if (typeof openComicCallback === "function") {
    await openComicCallback(extractedFiles);
  }

  return extractedFiles;
}
