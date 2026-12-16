export const MAX_PHOTO_FILE_SIZE = 5 * 1024 * 1024;
export const MAX_PHOTOS_PER_REPORT = 10;
export const MAX_PHOTO_DIMENSION = 1280;
export const MAX_PHOTO_DATA_URL_BYTES = 320 * 1024;

const ACCEPTED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export function isAcceptedImageType(type: string) {
  return ACCEPTED_IMAGE_TYPES.has(type);
}

export function isPhotoDataUrl(value: string) {
  return value.startsWith("data:image/");
}

export function getDisplayImageSrc(src: string) {
  return isPhotoDataUrl(src) || src.startsWith("blob:")
    ? src
    : `${src}?auto=format&fit=crop&w=1200&q=82`;
}

export function getFullImageSrc(src: string) {
  return isPhotoDataUrl(src) || src.startsWith("blob:")
    ? src
    : `${src}?auto=format&fit=max&w=1800&q=90`;
}

function loadImage(file: File) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new window.Image();

    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Gambar tidak dapat dibaca."));
    };

    image.src = objectUrl;
  });
}

function canvasToDataUrl(
  canvas: HTMLCanvasElement,
  quality: number,
) {
  try {
    const webp = canvas.toDataURL("image/webp", quality);

    if (webp.startsWith("data:image/webp")) {
      return webp;
    }
  } catch {
    // Fall through to JPEG.
  }

  return canvas.toDataURL("image/jpeg", quality);
}

function dataUrlByteLength(dataUrl: string) {
  const base64 = dataUrl.split(",", 2)[1] ?? "";

  return Math.ceil((base64.length * 3) / 4);
}

export async function compressImageToBase64(file: File) {
  if (!isAcceptedImageType(file.type)) {
    throw new Error("Format foto tidak didukung.");
  }

  if (file.size > MAX_PHOTO_FILE_SIZE) {
    throw new Error("Ukuran foto melebihi batas 5 MB.");
  }

  const image = await loadImage(file);
  const scale = Math.min(
    1,
    MAX_PHOTO_DIMENSION /
      Math.max(image.naturalWidth, image.naturalHeight),
  );

  const width = Math.max(
    1,
    Math.round(image.naturalWidth * scale),
  );
  const height = Math.max(
    1,
    Math.round(image.naturalHeight * scale),
  );

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error(
      "Browser tidak mendukung pemrosesan gambar.",
    );
  }

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, width, height);

  const qualities = [0.82, 0.74, 0.66, 0.58, 0.5];
  let best = canvasToDataUrl(canvas, qualities.at(-1) ?? 0.5);

  for (const quality of qualities) {
    const candidate = canvasToDataUrl(canvas, quality);
    best = candidate;

    if (
      dataUrlByteLength(candidate) <=
      MAX_PHOTO_DATA_URL_BYTES
    ) {
      break;
    }
  }

  canvas.width = 1;
  canvas.height = 1;

  if (dataUrlByteLength(best) > MAX_PHOTO_DATA_URL_BYTES) {
    throw new Error(
      "Foto terlalu besar setelah kompresi. Pilih foto yang lebih kecil.",
    );
  }

  return best;
}

export function dataUrlToBlob(dataUrl: string) {
  const [header, encoded] = dataUrl.split(",", 2);

  if (!header || !encoded) {
    throw new Error("Data foto Base64 tidak valid.");
  }

  const mimeMatch = header.match(/^data:(.*?);base64$/);

  if (!mimeMatch) {
    throw new Error("Format Data URL foto tidak valid.");
  }

  const bytes = atob(encoded);
  const array = new Uint8Array(bytes.length);

  for (let index = 0; index < bytes.length; index += 1) {
    array[index] = bytes.charCodeAt(index);
  }

  return new Blob([array], {
    type: mimeMatch[1],
  });
}
