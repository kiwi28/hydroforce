"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  MIN_SUBMIT_TIME_MS,
  MAX_IMAGES_PER_INQUIRY,
  MAX_IMAGE_SIZE_MB,
} from "@/lib/constants";

export function ContactForm() {
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const formRef = useRef<HTMLFormElement>(null);
  const loadTimeRef = useRef(Date.now());

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    if (files.length + selected.length > MAX_IMAGES_PER_INQUIRY) {
      setError(`Maxim ${MAX_IMAGES_PER_INQUIRY} poze acceptate`);
      return;
    }
    const valid = selected.filter((f) => {
      if (f.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
        setError(`Fiecare poză trebuie să aibă maxim ${MAX_IMAGE_SIZE_MB}MB`);
        return false;
      }
      return true;
    });
    setFiles((prev) => [...prev, ...valid].slice(0, MAX_IMAGES_PER_INQUIRY));
    setError("");
  };

  const removeFile = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const elapsed = Date.now() - loadTimeRef.current;
    if (elapsed < MIN_SUBMIT_TIME_MS) {
      setSuccess(true);
      return;
    }

    const form = formRef.current;
    if (!form) return;

    const formData = new FormData(form);
    files.forEach((f) => formData.append("images", f));
    formData.append("loadTimestamp", loadTimeRef.current.toString());

    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiry", { method: "POST", body: formData });
      if (res.ok) {
        setSuccess(true);
        form.reset();
        setFiles([]);
        loadTimeRef.current = Date.now();
      } else {
        const data = await res.json();
        setError(data.message || "A apărut o eroare. Încearcă din nou.");
      }
    } catch {
      setError("A apărut o eroare de rețea. Verifică conexiunea.");
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="rounded-2xl border border-green-200 bg-green-50 p-8 text-center">
        <p className="text-2xl">✅</p>
        <h3 className="mt-2 text-lg font-bold text-green-800">Mulțumim!</h3>
        <p className="mt-1 text-sm text-green-700">
          Am primit cererea ta. Te vom contacta în maxim 24 de ore.
        </p>
        <Button variant="outline" className="mt-4" onClick={() => setSuccess(false)}>
          Trimite altă cerere
        </Button>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="text-sm font-semibold text-text-secondary">
          Nume Complet <span className="text-red-500">*</span>
        </label>
        <Input
          name="name"
          required
          placeholder="Numele și prenumele"
          className="mt-1 bg-surface-light border-border-default"
        />
      </div>

      <div>
        <label className="text-sm font-semibold text-text-secondary">
          Email <span className="text-red-500">*</span>
        </label>
        <Input
          name="email"
          type="email"
          required
          placeholder="email@exemplu.com"
          className="mt-1 bg-surface-light border-border-default"
        />
      </div>

      <div>
        <label className="text-sm font-semibold text-text-secondary">
          Telefon <span className="text-red-500">*</span>
        </label>
        <Input
          name="phone"
          type="tel"
          required
          placeholder="07XX XXX XXX"
          className="mt-1 bg-surface-light border-border-default"
        />
      </div>

      {/* Honeypot field — invisible to humans, visible to bots */}
      <div className="absolute opacity-0 pointer-events-none" aria-hidden="true">
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div>
        <label className="text-sm font-semibold text-text-secondary">
          Poze (max {MAX_IMAGES_PER_INQUIRY})
        </label>
        <div className="mt-1 rounded-lg border-2 border-dashed border-border-default bg-surface-light p-6 text-center">
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleFileChange}
            className="hidden"
            id="file-upload"
          />
          <label htmlFor="file-upload" className="cursor-pointer text-sm text-text-muted">
            <span className="text-2xl block mb-1">📸</span>
            Trage pozele aici sau click pentru a selecta
            <br />
            <span className="text-xs">
              JPEG, PNG, WebP — max {MAX_IMAGE_SIZE_MB}MB fiecare
            </span>
          </label>
        </div>
        {files.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-2">
            {files.map((f, i) => (
              <li
                key={i}
                className="flex items-center gap-1 rounded bg-brand-blue/10 px-2 py-1 text-xs text-brand-blue"
              >
                {f.name}
                <button
                  type="button"
                  onClick={() => removeFile(i)}
                  className="ml-1 text-red-500 hover:text-red-700"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <label className="text-sm font-semibold text-text-secondary">
          Mesaj <span className="text-red-500">*</span>
        </label>
        <Textarea
          name="message"
          required
          rows={4}
          placeholder="Descrie serviciul de care ai nevoie..."
          className="mt-1 bg-surface-light border-border-default"
        />
      </div>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</p>
      )}

      <Button
        type="submit"
        disabled={submitting}
        className="w-full bg-brand-blue hover:bg-brand-soft text-white font-semibold text-base py-6"
      >
        {submitting ? "Se trimite..." : "Trimite Cererea →"}
      </Button>
      <p className="text-center text-xs text-text-light">
        🔒 Protejat anti-spam. Datele tale sunt în siguranță.
      </p>
    </form>
  );
}
