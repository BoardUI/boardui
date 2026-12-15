"use client";

import { createContext, useContext } from "react";

/**
 * The settings modal's own actions, for the pages it renders: Billing closes
 * the modal on its way to another route, and a page that saves on its own
 * (Desktop app, Developer, Git, Plugins) raises the "Saved" toast.
 */
export interface SettingsModalContextValue {
  /** Shows the "Saved" toast on the panel's bottom edge. */
  showSaved: () => void;
  /** Closes the modal, as the close button does. */
  close: () => void;
}

const noop = () => {};

export const SettingsModalContext = createContext<SettingsModalContextValue>({ showSaved: noop, close: noop });

export function useSettingsModal(): SettingsModalContextValue {
  return useContext(SettingsModalContext);
}
