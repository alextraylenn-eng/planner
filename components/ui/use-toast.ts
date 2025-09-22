"use client";

// Based on shadcn/ui toast implementation
import * as React from "react";

const TOAST_LIMIT = 5;
const TOAST_REMOVE_DELAY = 1000;

type ToasterToast = {
  id: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  duration?: number;
  onDismiss?: () => void;
  onPause?: () => void;
  onResume?: () => void;
  variant?: "default" | "destructive";
};

const listeners = new Set<(toast: ToasterToast[]) => void>();
let toasts: ToasterToast[] = [];

function dispatch(action: { type: "ADD"; toast: ToasterToast } | { type: "DISMISS"; toastId?: string } | { type: "REMOVE"; toastId?: string }) {
  switch (action.type) {
    case "ADD":
      toasts = [action.toast, ...toasts].slice(0, TOAST_LIMIT);
      break;
    case "DISMISS":
      toasts = toasts.map((toast) =>
        toast.id === action.toastId || action.toastId === undefined ? { ...toast, duration: 0 } : toast
      );
      break;
    case "REMOVE":
      toasts = toasts.filter((toast) => toast.id !== action.toastId);
      break;
  }
  listeners.forEach((listener) => {
    listener(toasts);
  });
}

export function useToast() {
  const [state, setState] = React.useState<ToasterToast[]>([]);

  React.useEffect(() => {
    listeners.add(setState);
    return () => {
      listeners.delete(setState);
    };
  }, []);

  const toast = React.useCallback((toast: Omit<ToasterToast, "id">) => {
    const id = crypto.randomUUID();
    const toastWithId: ToasterToast = { ...toast, id };
    dispatch({ type: "ADD", toast: toastWithId });
    if (toastWithId.duration !== Infinity) {
      setTimeout(() => dispatch({ type: "REMOVE", toastId: id }), toastWithId.duration ?? 5000);
    }
    return id;
  }, []);

  const dismiss = React.useCallback((toastId?: string) => dispatch({ type: "DISMISS", toastId }), []);

  return { toast, dismiss, toasts: state };
}

export type { ToasterToast };
