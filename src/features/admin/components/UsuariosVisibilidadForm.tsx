import { useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import {
  FiUsers,
  FiGlobe,
  FiLock,
  FiCheck,
  FiX,
  FiAlertCircle,
  FiSearch,
  FiPackage,
  FiLink,
} from "react-icons/fi";
import { useNonAdminUsers } from "@/features/admin/hooks/useNonAdminUsers";
import type { DatosDeFormularioDePaquete } from "@/features/admin/packageFormTypes";

/**
 * Quién ve el paquete: público, por link privado o una lista de
 * usuarios.
 *
 * No registra campos: son interruptores y botones, no inputs. Escribe
 * con `setValue` y lee con `useWatch` los tres campos que le importan.
 * `tipoAcceso` y `esPublico` se guardan juntos porque el backend quiere
 * el booleano y la pantalla la etiqueta.
 */
const UsuariosVisibilidadForm = () => {
  const { usuarios, loading, error } = useNonAdminUsers();
  const { control, setValue } = useFormContext<DatosDeFormularioDePaquete>();
  const [tipoAcceso = "publico", usuariosSeleccionados = [], activo] = useWatch(
    {
      control,
      name: ["tipoAcceso", "usuariosAutorizadosIds", "activo"],
    },
  );
  const [searchTerm, setSearchTerm] = useState("");

  const handleTipoAccesoChange = (nuevoTipo: string) => {
    setValue("tipoAcceso", nuevoTipo);
    setValue("esPublico", nuevoTipo === "publico");
    // Un link privado no lleva lista: la que hubiera se queda colgando.
    if (nuevoTipo === "link-privado") setValue("usuariosAutorizadosIds", []);
  };

  const handleToggleChange = (fieldName: "activo", value: boolean) =>
    setValue(fieldName, value);

  const handleToggleUsuario = (usuarioId: string | number) => {
    const isSelected = usuariosSeleccionados.includes(usuarioId);
    setValue(
      "usuariosAutorizadosIds",
      isSelected
        ? usuariosSeleccionados.filter(
            (id: string | number) => id !== usuarioId,
          )
        : [...usuariosSeleccionados, usuarioId],
    );
  };

  const handleSelectAll = () =>
    setValue(
      "usuariosAutorizadosIds",
      filteredUsuarios.map((u) => u.id),
    );

  const handleDeselectAll = () => setValue("usuariosAutorizadosIds", []);

  const filteredUsuarios = usuarios.filter((usuario) => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      usuario.nombre_completo?.toLowerCase().includes(search) ||
      usuario.usuario?.toLowerCase().includes(search) ||
      usuario.correo?.toLowerCase().includes(search)
    );
  });

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Selector de Tipo de Acceso - 3 opciones */}
      <div>
        <div className="mb-4 flex items-center gap-2">
          <FiPackage className="h-5 w-5 text-accent" />
          <h3 className="text-lg font-bold text-fg">Tipo de Acceso</h3>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Opción 1: PÚBLICO */}
          <button
            type="button"
            onClick={() => handleTipoAccesoChange("publico")}
            className={`relative rounded-card border-2 p-4 text-left transition-all duration-300 sm:p-5 ${
              tipoAcceso === "publico"
                ? "scale-[1.02] border-success bg-success/10"
                : "border-border-subtle bg-card hover:border-success/25"
            }`}
          >
            {tipoAcceso === "publico" && (
              <div className="absolute -top-2 -right-2 rounded-full bg-success-bg p-1.5 text-success-fg">
                <FiCheck className="h-4 w-4" />
              </div>
            )}

            <div className="flex flex-col gap-3">
              <div
                className={`w-fit rounded-card p-3 ${tipoAcceso === "publico" ? "bg-success-bg" : "bg-success/10"}`}
              >
                <FiGlobe
                  className={`h-6 w-6 ${tipoAcceso === "publico" ? "text-success-fg" : "text-success"}`}
                />
              </div>

              <div>
                <h4 className="mb-1 text-base font-bold text-fg">Público</h4>
                <p className="mb-2 text-xs leading-relaxed text-muted sm:text-sm">
                  Visible para todos en el listado público
                </p>

                <div className="space-y-1">
                  <div className="flex items-start gap-2 text-xs text-muted">
                    <FiCheck className="mt-0.5 h-3 w-3 shrink-0 text-success" />
                    <span className="min-w-0 break-words">
                      Aparece en /paquetes
                    </span>
                  </div>
                  <div className="flex items-start gap-2 text-xs text-muted">
                    <FiCheck className="mt-0.5 h-3 w-3 shrink-0 text-success" />
                    <span className="min-w-0 break-words">
                      No requiere login
                    </span>
                  </div>
                  <div className="flex items-start gap-2 text-xs text-muted">
                    <FiCheck className="mt-0.5 h-3 w-3 shrink-0 text-success" />
                    <span className="min-w-0 break-words">
                      Accesible por URL directa
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </button>

          {/* Opción 2: PRIVADO */}
          <button
            type="button"
            onClick={() => handleTipoAccesoChange("privado")}
            className={`relative rounded-card border-2 p-4 text-left transition-all duration-300 sm:p-5 ${
              tipoAcceso === "privado"
                ? "scale-[1.02] border-accent bg-accent/10"
                : "border-border-subtle bg-card hover:border-accent/25"
            }`}
          >
            {tipoAcceso === "privado" && (
              <div className="absolute -top-2 -right-2 rounded-full bg-accent-bg p-1.5 text-white">
                <FiCheck className="h-4 w-4" />
              </div>
            )}

            <div className="flex flex-col gap-3">
              <div
                className={`w-fit rounded-card p-3 ${tipoAcceso === "privado" ? "bg-accent-bg" : "bg-accent/10"}`}
              >
                <FiLock
                  className={`h-6 w-6 ${tipoAcceso === "privado" ? "text-white" : "text-accent"}`}
                />
              </div>

              <div>
                <h4 className="mb-1 text-base font-bold text-fg">Privado</h4>
                <p className="mb-2 text-xs leading-relaxed text-muted sm:text-sm">
                  Solo usuarios autorizados con login
                </p>

                <div className="space-y-1">
                  <div className="flex items-start gap-2 text-xs text-muted">
                    <FiCheck className="mt-0.5 h-3 w-3 shrink-0 text-accent" />
                    <span className="min-w-0 break-words">
                      Aparece en /mis-paquetes
                    </span>
                  </div>
                  <div className="flex items-start gap-2 text-xs text-muted">
                    <FiCheck className="mt-0.5 h-3 w-3 shrink-0 text-accent" />
                    <span className="min-w-0 break-words">
                      Requiere autenticación
                    </span>
                  </div>
                  <div className="flex items-start gap-2 text-xs text-muted">
                    <FiCheck className="mt-0.5 h-3 w-3 shrink-0 text-accent" />
                    <span className="min-w-0 break-words">
                      Envía notificaciones email
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </button>

          {/* Opción 3: LINK-PRIVADO */}
          <button
            type="button"
            onClick={() => handleTipoAccesoChange("link-privado")}
            className={`relative rounded-card border-2 p-4 text-left transition-all duration-300 sm:p-5 ${
              tipoAcceso === "link-privado"
                ? "scale-[1.02] border-accent bg-accent/10"
                : "border-border-subtle bg-card hover:border-accent/25"
            }`}
          >
            {tipoAcceso === "link-privado" && (
              <div className="absolute -top-2 -right-2 rounded-full bg-accent-bg p-1.5 text-white">
                <FiCheck className="h-4 w-4" />
              </div>
            )}

            <div className="flex flex-col gap-3">
              <div
                className={`w-fit rounded-card p-3 ${tipoAcceso === "link-privado" ? "bg-accent-bg" : "bg-accent/10"}`}
              >
                <FiLink
                  className={`h-6 w-6 ${tipoAcceso === "link-privado" ? "text-white" : "text-accent"}`}
                />
              </div>

              <div>
                <h4 className="mb-1 text-base font-bold text-fg">
                  Link Privado
                </h4>
                <p className="mb-2 text-xs leading-relaxed text-muted sm:text-sm">
                  Solo accesible por URL directa
                </p>

                <div className="space-y-1">
                  <div className="flex items-start gap-2 text-xs text-muted">
                    <FiCheck className="mt-0.5 h-3 w-3 shrink-0 text-accent" />
                    <span className="min-w-0 break-words">
                      No aparece en listados
                    </span>
                  </div>
                  <div className="flex items-start gap-2 text-xs text-muted">
                    <FiCheck className="mt-0.5 h-3 w-3 shrink-0 text-accent" />
                    <span className="min-w-0 break-words">
                      No requiere login
                    </span>
                  </div>
                  <div className="flex items-start gap-2 text-xs text-muted">
                    <FiCheck className="mt-0.5 h-3 w-3 shrink-0 text-accent" />
                    <span className="min-w-0 break-words">
                      Ideal para WhatsApp/Email
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Selector de usuarios autorizados - Solo visible si es PRIVADO */}
      {tipoAcceso === "privado" && (
        <div className="rounded-card border-2 border-accent/25 bg-card p-4 sm:rounded-card sm:p-6">
          {/* Header con contador */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div className="shrink-0 rounded-control bg-accent-bg p-2">
                <FiUsers className="h-5 w-5 text-white" />
              </div>
              <div className="min-w-0">
                <h4 className="text-base font-bold text-fg sm:text-lg">
                  Seleccionar Usuarios
                </h4>
                <p className="text-xs text-muted">
                  Quiénes podrán ver este paquete
                </p>
              </div>
            </div>
            {usuariosSeleccionados.length > 0 && (
              <div className="shrink-0 rounded-full bg-accent-bg px-3 py-1.5 text-sm font-bold text-white sm:px-4 sm:py-2">
                {usuariosSeleccionados.length}
              </div>
            )}
          </div>

          {loading ? null : error ? (
            <div className="flex items-center gap-3 rounded-card border border-destructive/25 bg-destructive/10 p-4 text-destructive">
              <FiAlertCircle className="h-5 w-5 flex-shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          ) : (
            <>
              {/* Barra de búsqueda mejorada */}
              <div className="mb-4">
                <div className="relative">
                  <FiSearch className="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 transform text-accent" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Buscar usuarios..."
                    className="w-full rounded-card border-2 border-accent/25 bg-card py-3.5 pr-10 pl-12 text-sm font-medium transition-all duration-200 placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/30"
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      onClick={() => setSearchTerm("")}
                      className="absolute top-1/2 right-3 -translate-y-1/2 transform rounded-control p-1 text-muted transition-colors hover:bg-divider hover:text-muted"
                    >
                      <FiX className="h-5 w-5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Botones de selección masiva mejorados */}
              <div className="mb-4 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleSelectAll}
                  className="flex items-center justify-center gap-2 rounded-control bg-accent-bg px-4 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-accent-bg"
                >
                  <FiCheck className="h-4 w-4" />
                  Todos
                </button>
                <button
                  type="button"
                  onClick={handleDeselectAll}
                  className="flex items-center justify-center gap-2 rounded-control border-2 border-border-subtle bg-card px-4 py-2.5 text-sm font-semibold text-fg transition-all duration-200 hover:border-border-subtle hover:bg-window"
                >
                  <FiX className="h-4 w-4" />
                  Ninguno
                </button>
              </div>

              {/* Lista de usuarios mejorada */}
              <div className="max-h-80 overflow-y-auto rounded-card border-2 border-accent/25 bg-card">
                {filteredUsuarios.length === 0 ? (
                  <div className="p-8 text-center">
                    <div className="mb-3 inline-flex h-16 w-16 items-center justify-center rounded-full bg-divider">
                      <FiUsers className="h-8 w-8 text-muted" />
                    </div>
                    <p className="text-sm font-medium text-muted">
                      {searchTerm
                        ? "No se encontraron usuarios"
                        : "No hay usuarios disponibles"}
                    </p>
                    {searchTerm && (
                      <button
                        onClick={() => setSearchTerm("")}
                        className="mt-2 text-xs font-medium text-accent hover:text-accent"
                      >
                        Limpiar búsqueda
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="divide-y divide-divider">
                    {filteredUsuarios.map((usuario) => {
                      const isSelected = usuariosSeleccionados.includes(
                        usuario.id,
                      );

                      return (
                        <label
                          key={usuario.id}
                          className={`flex cursor-pointer flex-wrap items-center gap-3 p-3 transition-all duration-200 sm:flex-nowrap sm:p-4 ${
                            isSelected
                              ? "bg-accent/10 hover:bg-accent/10"
                              : "hover:bg-window"
                          }`}
                        >
                          {/* Checkbox personalizado */}
                          <div className="relative flex flex-shrink-0 items-center justify-center">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => handleToggleUsuario(usuario.id)}
                              className="sr-only"
                            />
                            <div
                              className={`flex h-6 w-6 items-center justify-center rounded-control border-2 transition-all duration-200 ${
                                isSelected
                                  ? "scale-110 border-accent bg-accent-bg"
                                  : "border-border-subtle bg-card hover:border-accent/25"
                              }`}
                            >
                              {isSelected && (
                                <FiCheck className="h-4 w-4 font-bold text-white" />
                              )}
                            </div>
                          </div>

                          {/* Info del usuario */}
                          <div className="min-w-0 flex-1">
                            <p
                              className={`truncate text-sm font-semibold ${isSelected ? "text-accent" : "text-fg"}`}
                            >
                              {usuario.nombre_completo ||
                                usuario.usuario ||
                                "Sin nombre"}
                            </p>
                            <p className="truncate text-xs text-muted">
                              {usuario.correo}
                            </p>
                          </div>

                          {/* Badge de rol */}
                          {usuario.rol && usuario.rol !== "usuario" && (
                            <span className="shrink-0 rounded-full bg-accent/10 px-2.5 py-1 text-xs font-semibold tracking-wide whitespace-nowrap text-accent uppercase">
                              {usuario.rol}
                            </span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* Toggle para estado del paquete - Diseño mejorado */}
      <div className="rounded-card border border-border-subtle bg-card p-4 sm:rounded-card sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div
              className={`shrink-0 rounded-card p-2.5 transition-all duration-300 ${
                activo
                  ? "bg-success-bg text-success-fg"
                  : "bg-divider text-muted"
              }`}
            >
              <FiPackage className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h4 className="text-base font-bold text-fg sm:text-lg">
                Estado del Paquete
              </h4>
              <p className="text-xs text-muted">
                {activo ? "Visible en la plataforma" : "Oculto para usuarios"}
              </p>
            </div>
          </div>

          {/* Toggle switch mejorado */}
          <button
            type="button"
            onClick={() => handleToggleChange("activo", !activo)}
            className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full transition-all duration-300 focus:ring-2 focus:ring-offset-2 focus:outline-none ${
              activo
                ? "bg-success-bg focus:ring-success/30"
                : "bg-divider focus:ring-border-subtle"
            }`}
            role="switch"
            aria-checked={activo}
          >
            <span
              className={`inline-block h-6 w-6 transform rounded-full bg-card transition-transform duration-300 ${
                activo ? "translate-x-7" : "translate-x-1"
              }`}
            >
              <span className="flex h-full items-center justify-center">
                {activo ? (
                  <FiCheck className="h-3 w-3 text-success" />
                ) : (
                  <FiX className="h-3 w-3 text-muted" />
                )}
              </span>
            </span>
          </button>
        </div>

        {/* Indicador visual del estado */}
        <div
          className={`rounded-control border-2 p-3 ${
            activo
              ? "border-success/25 bg-success/10"
              : "border-border-subtle bg-window"
          }`}
        >
          <div className="flex items-center gap-2">
            <div
              className={`h-2 w-2 rounded-full ${
                activo ? "animate-pulse bg-success-bg" : "bg-divider"
              }`}
            ></div>
            <span
              className={`text-sm font-semibold ${
                activo ? "text-success" : "text-muted"
              }`}
            >
              {activo ? "Paquete Activo" : "Paquete Inactivo"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UsuariosVisibilidadForm;
