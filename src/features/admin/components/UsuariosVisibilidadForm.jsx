import React, { useState, useEffect } from "react";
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
import api from "../../../api";

const UsuariosVisibilidadForm = ({ formData, onFormChange }) => {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    async function fetchUsuarios() {
      try {
        setLoading(true);
        setError(null);
        const response = await api.users.getAllUsers({ page: 1, limit: 1000 });

        // La respuesta tiene estructura: { data: { data: [...usuarios], pagination: {...} } }
        // authService ya devuelve response.data, así que aquí recibimos { data: [...], pagination: {...} }
        const usuariosList = response?.data || [];

        console.log("👥 Total de usuarios recibidos:", usuariosList.length);

        // Filtrar usuarios que NO sean admin
        const usuariosNoAdmin = usuariosList.filter((u) => u.rol !== "admin");
        console.log(
          "✅ Usuarios disponibles (sin admin):",
          usuariosNoAdmin.length,
        );

        setUsuarios(usuariosNoAdmin);
      } catch (err) {
        console.error("❌ Error cargando usuarios:", err);
        console.error(
          "❌ Detalles del error:",
          err.response?.data || err.message,
        );
        setError("No se pudieron cargar los usuarios");
      } finally {
        setLoading(false);
      }
    }

    fetchUsuarios();
  }, []);

  const handleTipoAccesoChange = (tipoAcceso) => {
    console.log(`🔄 Tipo de acceso cambió:`, tipoAcceso);

    // Actualizar tipoAcceso y esPublico
    onFormChange({
      target: { name: "tipoAcceso", value: tipoAcceso },
    });

    // Actualizar esPublico basado en el tipo
    onFormChange({
      target: { name: "esPublico", value: tipoAcceso === "publico" },
    });

    // Si cambia a link-privado, limpiar usuarios autorizados
    if (tipoAcceso === "link-privado") {
      onFormChange({
        target: { name: "usuariosAutorizadosIds", value: [] },
      });
    }
  };

  // Función para manejar el cambio del toggle de activo/inactivo
  const handleToggleChange = (fieldName, value) => {
    console.log(`🔄 Toggle cambió - ${fieldName}:`, value);
    onFormChange({
      target: { name: fieldName, value: value },
    });
  };

  const handleToggleUsuario = (usuarioId) => {
    const currentIds = formData.usuariosAutorizadosIds || [];
    const isSelected = currentIds.includes(usuarioId);
    const newIds = isSelected
      ? currentIds.filter((id) => id !== usuarioId)
      : [...currentIds, usuarioId];

    onFormChange({
      target: { name: "usuariosAutorizadosIds", value: newIds },
    });
  };

  const handleSelectAll = () => {
    const allIds = filteredUsuarios.map((u) => u.id);
    onFormChange({
      target: { name: "usuariosAutorizadosIds", value: allIds },
    });
  };

  const handleDeselectAll = () => {
    onFormChange({
      target: { name: "usuariosAutorizadosIds", value: [] },
    });
  };

  const filteredUsuarios = usuarios.filter((usuario) => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      usuario.nombre_completo?.toLowerCase().includes(search) ||
      usuario.usuario?.toLowerCase().includes(search) ||
      usuario.correo?.toLowerCase().includes(search)
    );
  });

  const usuariosSeleccionados = formData.usuariosAutorizadosIds || [];
  const tipoAcceso = formData.tipoAcceso || "publico";

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Selector de Tipo de Acceso - 3 opciones */}
      <div>
        <div className="mb-4 flex items-center gap-2">
          <FiPackage className="h-5 w-5 text-indigo-600" />
          <h3 className="text-lg font-bold text-slate-900">Tipo de Acceso</h3>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Opción 1: PÚBLICO */}
          <button
            type="button"
            onClick={() => handleTipoAccesoChange("publico")}
            className={`relative rounded-xl border-2 p-4 text-left transition-all duration-300 sm:p-5 ${
              tipoAcceso === "publico"
                ? "scale-[1.02] border-green-500 bg-gradient-to-br from-green-50 to-emerald-50 shadow-lg"
                : "border-slate-200 bg-white hover:border-green-300 hover:shadow-md"
            }`}
          >
            {tipoAcceso === "publico" && (
              <div className="absolute -top-2 -right-2 rounded-full bg-green-500 p-1.5 text-white shadow-lg">
                <FiCheck className="h-4 w-4" />
              </div>
            )}

            <div className="flex flex-col gap-3">
              <div
                className={`w-fit rounded-xl p-3 ${tipoAcceso === "publico" ? "bg-green-500" : "bg-green-100"}`}
              >
                <FiGlobe
                  className={`h-6 w-6 ${tipoAcceso === "publico" ? "text-white" : "text-green-600"}`}
                />
              </div>

              <div>
                <h4 className="mb-1 text-base font-bold text-slate-900">
                  Público
                </h4>
                <p className="mb-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  Visible para todos en el listado público
                </p>

                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <FiCheck className="h-3 w-3 text-green-600" />
                    <span>Aparece en /paquetes</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <FiCheck className="h-3 w-3 text-green-600" />
                    <span>No requiere login</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <FiCheck className="h-3 w-3 text-green-600" />
                    <span>Accesible por URL directa</span>
                  </div>
                </div>
              </div>
            </div>
          </button>

          {/* Opción 2: PRIVADO */}
          <button
            type="button"
            onClick={() => handleTipoAccesoChange("privado")}
            className={`relative rounded-xl border-2 p-4 text-left transition-all duration-300 sm:p-5 ${
              tipoAcceso === "privado"
                ? "scale-[1.02] border-purple-500 bg-gradient-to-br from-purple-50 to-indigo-50 shadow-lg"
                : "border-slate-200 bg-white hover:border-purple-300 hover:shadow-md"
            }`}
          >
            {tipoAcceso === "privado" && (
              <div className="absolute -top-2 -right-2 rounded-full bg-purple-500 p-1.5 text-white shadow-lg">
                <FiCheck className="h-4 w-4" />
              </div>
            )}

            <div className="flex flex-col gap-3">
              <div
                className={`w-fit rounded-xl p-3 ${tipoAcceso === "privado" ? "bg-purple-500" : "bg-purple-100"}`}
              >
                <FiLock
                  className={`h-6 w-6 ${tipoAcceso === "privado" ? "text-white" : "text-purple-600"}`}
                />
              </div>

              <div>
                <h4 className="mb-1 text-base font-bold text-slate-900">
                  Privado
                </h4>
                <p className="mb-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  Solo usuarios autorizados con login
                </p>

                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <FiCheck className="h-3 w-3 text-purple-600" />
                    <span>Aparece en /mis-paquetes</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <FiCheck className="h-3 w-3 text-purple-600" />
                    <span>Requiere autenticación</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <FiCheck className="h-3 w-3 text-purple-600" />
                    <span>Envía notificaciones email</span>
                  </div>
                </div>
              </div>
            </div>
          </button>

          {/* Opción 3: LINK-PRIVADO */}
          <button
            type="button"
            onClick={() => handleTipoAccesoChange("link-privado")}
            className={`relative rounded-xl border-2 p-4 text-left transition-all duration-300 sm:p-5 ${
              tipoAcceso === "link-privado"
                ? "scale-[1.02] border-blue-500 bg-gradient-to-br from-blue-50 to-cyan-50 shadow-lg"
                : "border-slate-200 bg-white hover:border-blue-300 hover:shadow-md"
            }`}
          >
            {tipoAcceso === "link-privado" && (
              <div className="absolute -top-2 -right-2 rounded-full bg-blue-500 p-1.5 text-white shadow-lg">
                <FiCheck className="h-4 w-4" />
              </div>
            )}

            <div className="flex flex-col gap-3">
              <div
                className={`w-fit rounded-xl p-3 ${tipoAcceso === "link-privado" ? "bg-blue-500" : "bg-blue-100"}`}
              >
                <FiLink
                  className={`h-6 w-6 ${tipoAcceso === "link-privado" ? "text-white" : "text-blue-600"}`}
                />
              </div>

              <div>
                <h4 className="mb-1 text-base font-bold text-slate-900">
                  Link Privado
                </h4>
                <p className="mb-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  Solo accesible por URL directa
                </p>

                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <FiCheck className="h-3 w-3 text-blue-600" />
                    <span>No aparece en listados</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <FiCheck className="h-3 w-3 text-blue-600" />
                    <span>No requiere login</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <FiCheck className="h-3 w-3 text-blue-600" />
                    <span>Ideal para WhatsApp/Email</span>
                  </div>
                </div>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Selector de usuarios autorizados - Solo visible si es PRIVADO */}
      {tipoAcceso === "privado" && (
        <div className="rounded-xl border-2 border-purple-200 bg-gradient-to-br from-purple-50 via-white to-indigo-50 p-4 shadow-lg sm:rounded-2xl sm:p-6">
          {/* Header con contador */}
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-purple-500 p-2">
                <FiUsers className="h-5 w-5 text-white" />
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-900 sm:text-lg">
                  Seleccionar Usuarios
                </h4>
                <p className="text-xs text-slate-600">
                  Quiénes podrán ver este paquete
                </p>
              </div>
            </div>
            {usuariosSeleccionados.length > 0 && (
              <div className="rounded-full bg-purple-500 px-4 py-2 text-sm font-bold text-white shadow-md">
                {usuariosSeleccionados.length}
              </div>
            )}
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center rounded-xl bg-white py-12">
              <div className="mb-3 h-10 w-10 animate-spin rounded-full border-b-3 border-purple-600"></div>
              <span className="text-sm font-medium text-slate-600">
                Cargando usuarios...
              </span>
            </div>
          ) : error ? (
            <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-600">
              <FiAlertCircle className="h-5 w-5 flex-shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          ) : (
            <>
              {/* Barra de búsqueda mejorada */}
              <div className="mb-4">
                <div className="relative">
                  <FiSearch className="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 transform text-purple-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Buscar usuarios..."
                    className="w-full rounded-xl border-2 border-purple-200 bg-white py-3.5 pr-10 pl-12 text-sm font-medium transition-all duration-200 placeholder:text-slate-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-500"
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      onClick={() => setSearchTerm("")}
                      className="absolute top-1/2 right-3 -translate-y-1/2 transform rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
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
                  className="flex items-center justify-center gap-2 rounded-lg bg-purple-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:bg-purple-600 hover:shadow-lg"
                >
                  <FiCheck className="h-4 w-4" />
                  Todos
                </button>
                <button
                  type="button"
                  onClick={handleDeselectAll}
                  className="flex items-center justify-center gap-2 rounded-lg border-2 border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50"
                >
                  <FiX className="h-4 w-4" />
                  Ninguno
                </button>
              </div>

              {/* Lista de usuarios mejorada */}
              <div className="max-h-80 overflow-y-auto rounded-xl border-2 border-purple-100 bg-white shadow-inner">
                {filteredUsuarios.length === 0 ? (
                  <div className="p-8 text-center">
                    <div className="mb-3 inline-flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
                      <FiUsers className="h-8 w-8 text-slate-400" />
                    </div>
                    <p className="text-sm font-medium text-slate-600">
                      {searchTerm
                        ? "No se encontraron usuarios"
                        : "No hay usuarios disponibles"}
                    </p>
                    {searchTerm && (
                      <button
                        onClick={() => setSearchTerm("")}
                        className="mt-2 text-xs font-medium text-purple-600 hover:text-purple-700"
                      >
                        Limpiar búsqueda
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {filteredUsuarios.map((usuario) => {
                      const isSelected = usuariosSeleccionados.includes(
                        usuario.id,
                      );

                      return (
                        <label
                          key={usuario.id}
                          className={`flex cursor-pointer items-center gap-3 p-4 transition-all duration-200 ${
                            isSelected
                              ? "bg-purple-50 hover:bg-purple-100"
                              : "hover:bg-slate-50"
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
                              className={`flex h-6 w-6 items-center justify-center rounded-lg border-2 transition-all duration-200 ${
                                isSelected
                                  ? "scale-110 border-purple-500 bg-purple-500"
                                  : "border-slate-300 bg-white hover:border-purple-300"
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
                              className={`truncate text-sm font-semibold ${isSelected ? "text-purple-900" : "text-slate-900"}`}
                            >
                              {usuario.nombre_completo ||
                                usuario.usuario ||
                                "Sin nombre"}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {usuario.correo}
                            </p>
                          </div>

                          {/* Badge de rol */}
                          {usuario.rol && usuario.rol !== "usuario" && (
                            <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-semibold tracking-wide text-blue-700 uppercase">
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
      <div className="rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4 shadow-sm sm:rounded-2xl sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`rounded-xl p-2.5 transition-all duration-300 ${
                formData.activo ? "bg-green-500" : "bg-slate-300"
              }`}
            >
              <FiPackage className="h-5 w-5 text-white" />
            </div>
            <div>
              <h4 className="text-base font-bold text-slate-900 sm:text-lg">
                Estado del Paquete
              </h4>
              <p className="text-xs text-slate-600">
                {formData.activo
                  ? "Visible en la plataforma"
                  : "Oculto para usuarios"}
              </p>
            </div>
          </div>

          {/* Toggle switch mejorado */}
          <button
            type="button"
            onClick={() => handleToggleChange("activo", !formData.activo)}
            className={`relative inline-flex h-8 w-14 items-center rounded-full shadow-md transition-all duration-300 focus:ring-2 focus:ring-offset-2 focus:outline-none ${
              formData.activo
                ? "bg-green-500 focus:ring-green-500"
                : "bg-slate-300 focus:ring-slate-400"
            }`}
            role="switch"
            aria-checked={formData.activo}
          >
            <span
              className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-lg transition-transform duration-300 ${
                formData.activo ? "translate-x-7" : "translate-x-1"
              }`}
            >
              <span className="flex h-full items-center justify-center">
                {formData.activo ? (
                  <FiCheck className="h-3 w-3 text-green-500" />
                ) : (
                  <FiX className="h-3 w-3 text-slate-400" />
                )}
              </span>
            </span>
          </button>
        </div>

        {/* Indicador visual del estado */}
        <div
          className={`rounded-lg border-2 p-3 ${
            formData.activo
              ? "border-green-200 bg-green-50"
              : "border-slate-200 bg-slate-50"
          }`}
        >
          <div className="flex items-center gap-2">
            <div
              className={`h-2 w-2 rounded-full ${
                formData.activo ? "animate-pulse bg-green-500" : "bg-slate-400"
              }`}
            ></div>
            <span
              className={`text-sm font-semibold ${
                formData.activo ? "text-green-700" : "text-slate-600"
              }`}
            >
              {formData.activo ? "Paquete Activo" : "Paquete Inactivo"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UsuariosVisibilidadForm;
