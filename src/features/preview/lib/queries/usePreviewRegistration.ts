"use client";

import { useMutation } from "@tanstack/react-query";
import { apiFetch } from "@/shared/lib/apiUtilsClient";
import type { DynamicFormValues } from "@/features/landing/lib/registrationFormSchema";

export function useRegistration() {
  return useMutation({
    mutationFn: (body: DynamicFormValues) =>
      apiFetch<{ ok: true }>("/api/registrations", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      }),
    retry: false,
  });
}
