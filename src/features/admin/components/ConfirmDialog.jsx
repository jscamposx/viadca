import { FiAlertTriangle, FiX, FiTrash2, FiCheck } from "react-icons/fi";

const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirmar eliminación",
  message = "¿Estás seguro de que quieres eliminar este elemento?",
  confirmText = "Eliminar",
  cancelText = "Cancelar",
  type = "danger", // danger, warning, info, success
  itemName = "",
}) => {
  if (!isOpen) return null;

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  const typeStyles = {
    danger: {
      icon: <FiTrash2 className="h-6 w-6 text-destructive" />,
      iconBg: "bg-destructive/10",
      confirmBtn:
        "bg-destructive-bg hover:bg-destructive-bg focus:ring-destructive/30",
      border: "border-destructive/25",
    },
    warning: {
      icon: <FiAlertTriangle className="h-6 w-6 text-warning" />,
      iconBg: "bg-warning/10",
      confirmBtn: "bg-warning-bg hover:bg-warning-bg focus:ring-warning/30",
      border: "border-warning/25",
    },
    info: {
      icon: <FiCheck className="h-6 w-6 text-accent" />,
      iconBg: "bg-accent/10",
      confirmBtn: "bg-accent-bg hover:bg-accent-bg focus:ring-accent/30",
      border: "border-accent/25",
    },
    success: {
      icon: <FiCheck className="h-6 w-6 text-success" />,
      iconBg: "bg-success/10",
      confirmBtn: "bg-success-bg hover:bg-success-bg focus:ring-success/30",
      border: "border-success/25",
    },
  };

  const currentStyle = typeStyles[type] || typeStyles.danger; // Fallback a danger si el tipo no existe

  return (
    <div
      className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={handleBackdropClick}
    >
      <div
        className={`rounded-2xl border bg-white shadow-2xl ${currentStyle.border} mx-4 w-full max-w-md scale-100 transform opacity-100 transition-all duration-300`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border-subtle p-6">
          <div className="flex items-center gap-4">
            <div className={`rounded-full p-3 ${currentStyle.iconBg}`}>
              {currentStyle.icon}
            </div>
            <h3 className="text-lg font-semibold text-fg">{title}</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-muted transition-all duration-200 hover:bg-divider hover:text-muted"
            aria-label="Cerrar"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <p className="leading-relaxed text-muted">
            {message}
            {itemName && (
              <span className="mt-2 block font-medium text-fg">
                "{itemName}"
              </span>
            )}
          </p>
          <p className="mt-3 text-sm text-muted">
            Esta acción no se puede deshacer.
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 border-t border-border-subtle bg-window/50 p-6">
          <button
            onClick={onClose}
            className="rounded-lg border border-border-subtle bg-white px-4 py-2.5 text-sm font-medium text-fg transition-all duration-200 hover:bg-window hover:text-fg focus:ring-2 focus:ring-border-subtle focus:ring-offset-2 focus:outline-none"
          >
            {cancelText}
          </button>
          <button
            onClick={handleConfirm}
            className={`rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-all duration-200 focus:ring-2 focus:ring-offset-2 focus:outline-none ${currentStyle.confirmBtn}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
