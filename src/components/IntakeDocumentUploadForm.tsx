"use client";

import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { siteConfig } from "@/lib/siteConfig";

type Status =
  | "idle"
  | "submitting"
  | "sent"
  | "error"
  | "not_configured"
  | "validation_error";

const MAX_FILE_BYTES = 8 * 1024 * 1024;
const MAX_TOTAL_BYTES = 20 * 1024 * 1024;
const MAX_FILES = 5;
const ALLOWED_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png",
];

export default function IntakeDocumentUploadForm() {
  const t = useTranslations("Intake");
  const referralTypeOptions = t.raw("referralTypeOptions") as string[];

  const [status, setStatus] = useState<Status>("idle");
  const [validationError, setValidationError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  function isValidEmail(value: string) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;

    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const files = data.getAll("documents").filter((f): f is File => f instanceof File && f.size > 0);

    if (!name || !email) {
      setValidationError(t("uploadMissingFieldsMessage"));
      setStatus("validation_error");
      return;
    }
    if (!isValidEmail(email)) {
      setValidationError(t("uploadInvalidEmailMessage"));
      setStatus("validation_error");
      return;
    }
    if (files.length === 0) {
      setValidationError(t("uploadNoFilesMessage"));
      setStatus("validation_error");
      return;
    }
    if (files.length > MAX_FILES) {
      setValidationError(t("uploadTooManyFilesMessage"));
      setStatus("validation_error");
      return;
    }
    const totalBytes = files.reduce((sum, f) => sum + f.size, 0);
    if (totalBytes > MAX_TOTAL_BYTES) {
      setValidationError(t("uploadTotalTooLargeMessage"));
      setStatus("validation_error");
      return;
    }
    for (const file of files) {
      if (file.size > MAX_FILE_BYTES) {
        setValidationError(t("uploadFileTooLargeMessage"));
        setStatus("validation_error");
        return;
      }
      if (file.type && !ALLOWED_TYPES.includes(file.type)) {
        setValidationError(t("uploadFileInvalidTypeMessage"));
        setStatus("validation_error");
        return;
      }
    }

    setStatus("submitting");
    try {
      const res = await fetch("/api/intake-documents", { method: "POST", body: data });
      const result = await res.json();

      if (res.ok && result.status === "sent") {
        setStatus("sent");
        formRef.current?.reset();
      } else if (res.ok && result.status === "not_configured") {
        setStatus("not_configured");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="rounded-2xl border border-harbor-100 bg-harbor-50 p-8 text-center">
        <p className="font-display text-lg font-semibold text-harbor-900">{t("uploadSuccessMessage")}</p>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-harbor-100 p-6 sm:p-8">
      <div>
        <h2 className="font-display text-xl font-bold text-harbor-900">{t("uploadTitle")}</h2>
        <p className="mt-2 text-sm text-harbor-600">{t("uploadIntro")}</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="intake-name" className="block text-sm font-medium text-harbor-800">
            {t("nameLabel")} *
          </label>
          <input
            id="intake-name"
            name="name"
            type="text"
            required
            className="mt-1.5 w-full rounded-lg border border-harbor-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dawn-400"
          />
        </div>
        <div>
          <label htmlFor="intake-email" className="block text-sm font-medium text-harbor-800">
            {t("emailLabel")} *
          </label>
          <input
            id="intake-email"
            name="email"
            type="email"
            required
            className="mt-1.5 w-full rounded-lg border border-harbor-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dawn-400"
          />
        </div>
        <div>
          <label htmlFor="intake-phone" className="block text-sm font-medium text-harbor-800">
            {t("phoneLabel")}
          </label>
          <input
            id="intake-phone"
            name="phone"
            type="tel"
            className="mt-1.5 w-full rounded-lg border border-harbor-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dawn-400"
          />
        </div>
        <div>
          <label htmlFor="intake-referralType" className="block text-sm font-medium text-harbor-800">
            {t("referralTypeLabel")}
          </label>
          <select
            id="intake-referralType"
            name="referralType"
            defaultValue=""
            className="mt-1.5 w-full rounded-lg border border-harbor-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dawn-400"
          >
            <option value="" disabled>
              {t("referralTypePlaceholder")}
            </option>
            {referralTypeOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="intake-notes" className="block text-sm font-medium text-harbor-800">
          {t("notesLabel")}
        </label>
        <textarea
          id="intake-notes"
          name="notes"
          rows={3}
          className="mt-1.5 w-full rounded-lg border border-harbor-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dawn-400"
        />
      </div>

      <div>
        <label htmlFor="intake-documents" className="block text-sm font-medium text-harbor-800">
          {t("documentsLabel")}
        </label>
        <input
          id="intake-documents"
          name="documents"
          type="file"
          multiple
          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/jpeg,image/png"
          className="mt-1.5 w-full rounded-lg border border-harbor-200 px-3 py-2 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-harbor-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-harbor-700"
        />
      </div>

      {status === "validation_error" && (
        <p className="rounded-lg bg-dawn-50 px-4 py-3 text-sm text-dawn-800">{validationError}</p>
      )}
      {status === "error" && (
        <p className="rounded-lg bg-dawn-50 px-4 py-3 text-sm text-dawn-800">{t("uploadErrorMessage")}</p>
      )}
      {status === "not_configured" && (
        <p className="rounded-lg bg-harbor-50 px-4 py-3 text-sm text-harbor-700">
          {t("uploadNotConfiguredMessage")}{" "}
          <a href={`tel:+1${siteConfig.phone.replace(/\D/g, "")}`} className="font-medium text-dawn-700 hover:underline">
            {siteConfig.phone}
          </a>
          .
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <p className="text-xs text-harbor-500">{t("requiredNote")}</p>
        <button type="submit" disabled={status === "submitting"} className="btn-primary disabled:cursor-not-allowed disabled:opacity-60">
          {status === "submitting" ? t("uploadSubmitting") : t("uploadSubmit")}
        </button>
      </div>
      <p className="text-xs text-harbor-400">{t("uploadConsentNote")}</p>
    </form>
  );
}
