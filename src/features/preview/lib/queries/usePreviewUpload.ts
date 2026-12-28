"use client";

import { useMutation } from "@tanstack/react-query";
import { apiFetch } from "@/shared/lib/apiUtilsClient";

export function useUpload() {
  return useMutation({
    mutationFn: (file: File) => {
      const fd = new FormData();
      fd.append("file", file);
      return apiFetch<{ url: string; path: string; width: number; height: number }>(
        "/api/upload",
        { method: "POST", body: fd },
      );
    },
  });
}
