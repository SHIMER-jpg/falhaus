"use client";

import { uploadToSignedImageUrl, validateImageUpload } from "@/lib/models/image-upload";
import Image from "next/image";
import { useActionState, useRef, useState, useTransition } from "react";
import type { ModelEditPayload } from "@/lib/models";
import { setImageKeysAction, createImageUploadAction } from "../../actions";
import {
  FormActions,
  StatusMessage,
  initialActionState,
} from "./_shared";

type Img = { key: string; url: string };

export function GalleryTab({
  payload,
  initialImages,
}: {
  payload: ModelEditPayload;
  initialImages: Img[];
}) {
  const bound = setImageKeysAction.bind(null, payload.id);
  const [state, action, pending] = useActionState(bound, initialActionState);

  const [images, setImages] = useState<Img[]>(initialImages);
  const [removed, setRemoved] = useState<string[]>([]);
  const [uploading, startUpload] = useTransition();
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  function onPickFile() {
    fileRef.current?.click();
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    const validationError = validateImageUpload(file);
    if (validationError) {
      setUploadError(validationError);
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    startUpload(async () => {
      try {
        const result = await createImageUploadAction(payload.id, { size: file.size, type: file.type });
        if ("error" in result) {
          setUploadError(result.error);
          return;
        }
        await uploadToSignedImageUrl(result.signedUrl, file);
        setImages((cur) => [...cur, { key: result.key, url: result.url }]);
      } catch (error) {
        setUploadError(error instanceof Error ? error.message : "Error al subir la imagen. Intentá nuevamente.");
      }
    });
    if (fileRef.current) fileRef.current.value = "";
  }

  function move(i: number, dir: -1 | 1) {
    setImages((cur) => {
      const j = i + dir;
      if (j < 0 || j >= cur.length) return cur;
      const next = cur.slice();
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }
  function remove(i: number) {
    setImages((cur) => {
      const target = cur[i];
      if (target) setRemoved((r) => [...r, target.key]);
      return cur.filter((_, idx) => idx !== i);
    });
  }

  const keys = images.map((img) => img.key);

  return (
    <form action={action} className="grid gap-5">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-ink-muted max-w-xl">
          La primera imagen se usa como banner detrás del modelo en la página
          pública. Las imágenes heredadas de <code>/public</code> se conservan
          hasta que se borren. PNG, JPEG, WebP o AVIF; máximo 20 MB.
        </p>
        <button type="button" onClick={onPickFile} className="btn-secondary" disabled={uploading}>
          {uploading ? "Subiendo…" : "+ Subir imagen"}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/png, image/jpeg, image/webp, image/avif"
          className="hidden"
          onChange={onFileChange}
        />
      </div>

      {uploadError && <p className="text-sm text-terracotta">{uploadError}</p>}

      {images.length === 0 ? (
        <p className="text-sm text-ink-muted">Sin imágenes todavía.</p>
      ) : (
        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map((img, i) => (
            <li
              key={img.key}
              className="relative border border-line bg-bone overflow-hidden"
              style={{ borderRadius: "var(--radius-md)" }}
            >
              <div className="relative aspect-[4/3] bg-bone-soft">
                {img.url ? (
                  <Image
                    src={img.url}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                    className="object-cover"
                    unoptimized
                  />
                ) : null}
                {i === 0 && (
                  <span
                    className="absolute top-2 left-2 inline-flex items-center px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] bg-forest text-bone"
                    style={{ borderRadius: "var(--radius-sm)" }}
                  >
                    Banner
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between p-2 text-xs">
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => move(i, -1)} className="text-ink-muted hover:text-ink px-1">↑</button>
                  <button type="button" onClick={() => move(i, 1)} className="text-ink-muted hover:text-ink px-1">↓</button>
                </div>
                <button
                  type="button"
                  onClick={() => remove(i)}
                  className="text-terracotta underline-offset-4 hover:underline"
                >
                  Quitar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <input type="hidden" name="keys" value={JSON.stringify(keys)} />
      <input type="hidden" name="removed" value={JSON.stringify(removed)} />

      <StatusMessage state={state} />
      <FormActions pending={pending || uploading} saveLabel="Guardar galería" />
    </form>
  );
}
