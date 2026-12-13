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

  if (comicEntries.length > 200) {
    throw new Error("ZIP com quadrinhos demais (máximo 200 por arquivo).");
  }

  const extractedFiles = [];
  let totalBytes = 0;
  for (const entry of comicEntries) {
    // Teto anti zip-bomb: confere o tamanho descomprimido antes de extrair.
    const declared = entry._data && entry._data.uncompressedSize;
    if (declared && declared > 536870912) continue; // pula item > 512 MB
    const blob = await entry.async("blob");
    if (blob.size > 536870912) continue;
    totalBytes += blob.size;
    if (totalBytes > 2147483648) {
      throw new Error("ZIP grande demais depois de extraído (máximo 2 GB).");
    }
    const cleanName = entry.name.split("/").pop();
    const type = /\.cbz$/i.test(cleanName)
      ? "application/vnd.comicbook+zip"
      : "application/vnd.comicbook-rar";
    extractedFiles.push(new File([blob], cleanName, { type }));
  }

  if (extractedFiles.length === 0) {
    throw new Error("Os quadrinhos dentro do .zip são grandes demais (máximo 512 MB cada).");
  }

  if (typeof openComicCallback === "function") {
    await openComicCallback(extractedFiles);
  }

  return extractedFiles;
}
