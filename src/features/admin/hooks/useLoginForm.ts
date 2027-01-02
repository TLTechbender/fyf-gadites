"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { apiClient, ApiClientError } from "@/shared/lib/apiUtilsClient";
import { loginSchema, type LoginValues } from "../lib/loginSchema";

type LoginErrorDetails = { fieldErrors?: Record<string, string> };

export function useLoginForm() {
  const router = useRouter();

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
    defaultValues: { email: "", password: "" },
  });

  const mutation = useMutation({
    mutationFn: (values: LoginValues) =>
      apiClient.post<{ ok: true }>("/api/login", values),
    retry: false,
  });

  const handleSubmit = form.handleSubmit(
    async (values) => {
      form.clearErrors("root");
      try {
        await mutation.mutateAsync(values);
        router.replace("/admin/content");
        router.refresh();
      } catch (error) {
        if (error instanceof ApiClientError) {
          const fieldErrors = (error.details as LoginErrorDetails | undefined)
            ?.fieldErrors;
          if (fieldErrors) {
            for (const [key, message] of Object.entries(fieldErrors)) {
              form.setError(key as keyof LoginValues, { message });
            }
          }
        }
      }
    },
    () => {
      form.setError("root", {
        message: "Please check the highlighted fields.",
      });
    },
  );

  const submitError =
    form.formState.errors.root?.message ??
    (mutation.isError
      ? mutation.error instanceof Error
        ? mutation.error.message
        : "Could not sign in."
      : null);

  return {
    register: form.register,
    handleSubmit,
    errors: form.formState.errors,
    isValid: form.formState.isValid,
    isSubmitting: form.formState.isSubmitting || mutation.isPending,
    submitError,
  };
}
