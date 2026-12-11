"use client";

// File field for the wholesale application. Same upload endpoint and stored value
// (the S3 key) as globals/Fields/UploadSingleFile, styled for the sign-up form.
import React, { useId, useRef, useState } from "react";
import axios from "axios";
import { CheckCircle2, FileText, Loader2, UploadCloud, X } from "lucide-react";

const IMAGE_EXT = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"];
const MAX_MB = 20;

type Props = {
  label: string;
  hint?: string;
  required?: boolean;
  value?: string;
  error?: string;
  folder: string;
  onChange: (key: string) => void;
};

export default function DocumentUpload({ label, hint, required, value, error, folder, onChange }: Props) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const fileUrl = value ? `${process.env.NEXT_PUBLIC_S3_IMG_URL}${value}` : "";
  const fileName = value ? value.split("/").pop() : "";
  const isImage = !!value && IMAGE_EXT.some((ext) => value.toLowerCase().endsWith(ext));
  const shownError = uploadError || error;

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);
    if (file.size > MAX_MB * 1024 * 1024) {
      setUploadError(`That file is larger than ${MAX_MB} MB. Please choose a smaller file.`);
      return;
    }
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", folder);
    setUploading(true);
    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_ADDRESS}/v1/upload?folder=${folder}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const key = res?.data?.data?.data?.key;
      if (!key) throw new Error("no key");
      onChange(key);
    } catch {
      setUploadError("The upload didn't work. Please try again.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div>
      <p id={`${id}-label`} className="mb-1.5 text-sm font-medium text-kayhan-ink">
        {label}
        {required ? (
          <span className="ml-0.5 text-kayhan-red" aria-hidden>*</span>
        ) : (
          <span className="ml-1.5 text-xs font-normal text-gray-500">(optional)</span>
        )}
      </p>

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept="image/*,application/pdf"
        className="sr-only"
        aria-labelledby={`${id}-label`}
        aria-describedby={shownError ? `${id}-error` : hint ? `${id}-hint` : undefined}
        onChange={(e) => upload(e.target.files?.[0])}
      />

      {value && !uploading ? (
        <div className="flex items-center gap-3 rounded-lg border border-green-200 bg-green-50/60 p-3">
          {isImage ? (
            // eslint-disable-next-line @next/next/no-img-element -- user upload from S3, preview only
            <img src={fileUrl} alt="" className="h-12 w-12 shrink-0 rounded-md border border-white object-cover" />
          ) : (
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-white text-gray-500">
              <FileText className="h-6 w-6" aria-hidden />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-sm font-medium text-green-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden /> Uploaded
            </p>
            <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="block truncate text-sm text-gray-600 hover:underline">
              {fileName}
            </a>
          </div>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="rounded-md px-3 py-1.5 text-sm font-medium text-kayhan-ink hover:bg-white"
          >
            Replace
          </button>
          <button
            type="button"
            aria-label={`Remove ${label}`}
            onClick={() => onChange("")}
            className="rounded-md p-1.5 text-gray-500 hover:bg-white hover:text-red-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            upload(e.dataTransfer.files?.[0]);
          }}
          className={[
            "flex w-full flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed px-4 py-6 text-center transition",
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-kayhan-red/40",
            dragging ? "border-kayhan-red bg-kayhan-red/5" : shownError ? "border-red-300 bg-red-50/50" : "border-kayhan-line bg-white hover:border-gray-400 hover:bg-gray-50",
          ].join(" ")}
        >
          {uploading ? (
            <>
              <Loader2 className="h-6 w-6 animate-spin text-kayhan-red" aria-hidden />
              <span className="text-sm font-medium text-kayhan-ink">Uploading…</span>
            </>
          ) : (
            <>
              <UploadCloud className="h-6 w-6 text-gray-400" aria-hidden />
              <span className="text-sm text-gray-700">
                <span className="font-semibold text-kayhan-red">Choose a file</span> or drag it here
              </span>
              <span className="text-xs text-gray-500">PDF or image, up to {MAX_MB} MB</span>
            </>
          )}
        </button>
      )}

      {shownError ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-red-600">{shownError}</p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-gray-500">{hint}</p>
      ) : null}
    </div>
  );
}
