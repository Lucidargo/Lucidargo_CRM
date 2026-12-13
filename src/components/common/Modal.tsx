import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export interface ModalProps {
  open?: boolean;
  isOpen?: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  side?: boolean;
  width?: string;
}

/** Centered modal (default) or right-hand drawer (side) */
export function Modal({
  open,
  isOpen,
  onClose,
  title,
  children,
  side = false,
  width = 'max-w-lg',
}: ModalProps) {
  const isVisible = open !== undefined ? open : Boolean(isOpen);

  useEffect(() => {
    if (!isVisible) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isVisible, onClose]);

  if (!isVisible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Dialog'}
    >
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
      />
      <div
        className={
          side
            ? 'relative right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl flex flex-col z-10 animate-in slide-in-from-right duration-250'
            : `relative w-full ${width} bg-white rounded-[5px] shadow-2xl max-h-[92vh] flex flex-col z-10 border border-[#EAEEF6] animate-in zoom-in-95 fade-in duration-200 my-auto`
        }
      >
        <div className="flex items-center justify-between px-5 sm:px-6 h-14 sm:h-16 border-b border-[#EAEEF6] shrink-0 bg-[#F8FAFC] rounded-t-[5px]">
          <h2 className="font-black text-sm sm:text-base text-[#202033] tracking-tight">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition cursor-pointer"
          >
            <X className="h-4 sm:h-5 w-4 sm:w-5" />
          </button>
        </div>
        <div className="overflow-y-auto p-5 sm:p-6">{children}</div>
      </div>
    </div>
  );
}

export default Modal;
