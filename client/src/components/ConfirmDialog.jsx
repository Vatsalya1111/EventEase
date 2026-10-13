import React from 'react';
import { Modal } from './Modal.jsx';
import { AlertTriangle, AlertCircle, Info, Loader2 } from 'lucide-react';

export const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed with this action? This operation cannot be undone.',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'danger',
  isLoading = false,
}) => {
  const iconColor =
    type === 'danger'
      ? 'var(--color-danger)'
      : type === 'warning'
      ? 'var(--color-warning)'
      : 'var(--color-primary)';

  const btnClass =
    type === 'danger'
      ? 'btn-danger'
      : type === 'warning'
      ? 'btn-warning'
      : 'btn-primary';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      maxWidth="460px"
      footer={
        <>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onClose}
            disabled={isLoading}
          >
            {cancelText}
          </button>
          <button
            type="button"
            className={`btn ${btnClass} btn-sm`}
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              confirmText
            )}
          </button>
        </>
      }
    >
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
        <div
          style={{
            width: '40px',
            height: '40px',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'var(--color-bg-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {type === 'danger' && <AlertTriangle size={22} color={iconColor} />}
          {type === 'warning' && <AlertCircle size={22} color={iconColor} />}
          {type === 'info' && <Info size={22} color={iconColor} />}
        </div>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: '0.9375rem', color: 'var(--color-text-secondary)', lineHeight: '1.5' }}>
            {message}
          </p>
        </div>
      </div>
    </Modal>
  );
};
