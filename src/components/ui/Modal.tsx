import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './Button';

interface ModalProps {
  open: boolean;
  title?: string;
  onClose: () => void;
  children: React.ReactNode;
  /** 底部按钮区（取消/保存 等） */
  footer?: React.ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  /** 自定义宽度（px），覆盖 size 预设 */
  width?: number;
}

const sizeClasses = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
};

export const Modal = ({
  open,
  title,
  onClose,
  children,
  footer,
  className,
  size = 'md',
  width,
}: ModalProps) => {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    if (open) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center"
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-[var(--color-backdrop)] animate-fade-in" />

      {/* Modal */}
      <div
        className={cn(
          'relative w-full mx-4 bg-[var(--color-surface-card)] rounded-[var(--radius-lg)] shadow-[var(--shadow-modal)] animate-scale-in',
          sizeClasses[size],
          className
        )}
        style={width ? { maxWidth: `${width}px` } : undefined}
      >
        {/* Header */}
        {title && (
          <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--color-border)]">
            <h3 className="text-base font-semibold text-[var(--color-text-primary)]">{title}</h3>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 rounded-[var(--radius-md)]"
              onClick={onClose}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        )}

        {/* Content */}
        <div className="px-5 py-4">{children}</div>

        {/* Footer */}
        {footer && (
          <div className="flex justify-end items-center gap-2 px-5 py-4 border-t border-[var(--color-border)] bg-[var(--color-surface-bg)] rounded-b-[var(--radius-lg)]">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};