import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function scrollToConcernForm(e?: { preventDefault?: () => void }) {
  if (e && typeof e.preventDefault === 'function') {
    e.preventDefault();
  }
  if (typeof document === 'undefined') return;

  const target =
    document.getElementById('concern-form') ||
    document.getElementById('concern');

  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const nameInput = document.getElementById('concern-name') as HTMLInputElement | null;
    if (nameInput) {
      setTimeout(() => {
        try {
          nameInput.focus({ preventScroll: true });
        } catch {
          nameInput.focus();
        }
      }, 450);
    }
  } else if (typeof window !== 'undefined') {
    window.location.hash = '#concern';
  }
}

