/** Shrinks an uploaded logo to at most 600×300 px and returns it as a data URL (stored in Firestore, so no paid Storage is needed). */
export async function readLogo(file: File): Promise<{ data: string; w: number; h: number }> {
  const url = URL.createObjectURL(file), img = new Image();
  try {
    await new Promise((res, rej) => { img.onload = res; img.onerror = () => rej(new Error("That file is not an image we can read.")); img.src = url; });
    const sc = Math.min(1, 600 / img.naturalWidth, 300 / img.naturalHeight);
    const w = Math.max(1, Math.round(img.naturalWidth * sc)), h = Math.max(1, Math.round(img.naturalHeight * sc));
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const x = c.getContext("2d")!;
    const draw = (white: boolean) => { x.clearRect(0, 0, w, h); if (white) { x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); } x.drawImage(img, 0, 0, w, h); };
    const png = file.type !== "image/jpeg";
    draw(!png);
    let data = c.toDataURL(png ? "image/png" : "image/jpeg", 0.88);
    if (data.length > 300000) { draw(true); data = c.toDataURL("image/jpeg", 0.82); }
    return { data, w, h };
  } finally {
    URL.revokeObjectURL(url);
  }
}
