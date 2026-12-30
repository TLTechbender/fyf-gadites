"use client";

import { createContext, useContext } from "react";

export type EditContextValue = {

  editMode: boolean;

  updateField: (key: string, value: unknown) => void;
};

export const EditContext = createContext<EditContextValue>({
  editMode: false,
  updateField: () => {},
});

export const useEdit = () => useContext(EditContext);
