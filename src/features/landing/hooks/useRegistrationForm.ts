"use client";
import { useForm, type Resolver, type UseFormProps } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import type { FormFieldDef } from "@/shared/content/siteContentSchema";

import {
  buildRegistrationSchema,
  type DynamicFormValues,
} from "../lib/registrationFormSchema";
import { apiClient, ApiClientError } from "@/shared/lib/apiUtilsClient";

type SubmitErrorDetails = { fieldErrors?: Record<string, string> };

export type UseRegistrationFormOptions = {
  fields: FormFieldDef[];
  mode?: UseFormProps<DynamicFormValues>["mode"];
};

export function useRegistrationForm({ fields }: UseRegistrationFormOptions) {
  const resolver = zodResolver(buildRegistrationSchema(fields));

  const form = useForm<DynamicFormValues>({
    resolver,
    mode: "onChange",
  });

  const mutation = useMutation({
    mutationFn: (values: DynamicFormValues) =>
      apiClient.post<{ ok: true }>("/api/registrations", values),
    retry: false,
  });

  const handleSubmit = form.handleSubmit(
    async (values) => {
      form.clearErrors("root");
      try {
        await mutation.mutateAsync(values);
      } catch (error) {
        if (error instanceof ApiClientError) {
          const fieldErrors = (error.details as SubmitErrorDetails | undefined)
            ?.fieldErrors;
          if (fieldErrors) {
            for (const [key, message] of Object.entries(fieldErrors)) {
              form.setError(key as keyof DynamicFormValues, { message });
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

  const {
    register,
    setError,
    clearErrors,
    watch,
    formState: { errors, isValid, isDirty, isSubmitting },
  } = form;

  const reset = () => {
    form.reset();
  };

  const submitError =
    errors.root?.message ??
    (mutation.isError
      ? mutation.error instanceof Error
        ? mutation.error.message
        : "Something went wrong. Please try again."
      : null);

  return {
    register,
    handleSubmit,
    errors,
    isValid,
    isDirty,
    isSubmitting: isSubmitting || mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
    submitError,
    setError,
    clearErrors,
    reset,
    watch,
  };
}
