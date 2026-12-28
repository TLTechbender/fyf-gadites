"use client";

import { createContext, useContext } from "react";

export type EditContextValue = {
  /** True when rendered inside the admin's visual preview iframe. */
  editMode: boolean;
  /** Apply a change to the draft content by dot-path key. */
  change: (key: string, value: unknown) => void;
};

export const EditContext = createContext<EditContextValue>({
  editMode: false,
  change: () => {},
});

export const useEdit = () => useContext(EditContext);
