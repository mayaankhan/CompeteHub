export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read the file."));
    reader.readAsDataURL(file);
  });
}

export async function openInNewTab(url) {
  // Real mode: a normal (signed) link can be opened directly
  if (!url.startsWith("data:")) {
    window.open(url, "_blank", "noopener");
    return;
  }
  // Mock mode: browsers block opening data: URLs, so convert to a temporary blob URL
  const blob = await (await fetch(url)).blob();
  window.open(URL.createObjectURL(blob), "_blank", "noopener");
}
