import React, { useState, useEffect } from "react";
import { FiUsers, FiSearch, FiX, FiCheck, FiAlertCircle } from "react-icons/fi";
import api from "../../../api";

const UsuariosAutorizadosSelector = ({
  usuariosAutorizadosIds = [],
  onUsuariosChange,
  esPublico = true,
}) => {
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
        // Filtrar solo usuarios no-admin para la lista
        const usuariosNoAdmin = (
          response?.usuarios ||
          response?.data ||
          []
        ).filter((u) => u.rol !== "admin");
        setUsuarios(usuariosNoAdmin);
      } catch (err) {
        console.error("Error cargando usuarios:", err);
        setError("No se pudieron cargar los usuarios");
      } finally {
        setLoading(false);
      }
    }

    fetchUsuarios();
  }, []);

  const handleToggleUsuario = (usuarioId) => {
    const isSelected = usuariosAutorizadosIds.includes(usuarioId);
    const newIds = isSelected
      ? usuariosAutorizadosIds.filter((id) => id !== usuarioId)
      : [...usuariosAutorizadosIds, usuarioId];

    onUsuariosChange(newIds);
  };

  const handleSelectAll = () => {
    const allIds = filteredUsuarios.map((u) => u.id);
    onUsuariosChange(allIds);
  };

  const handleDeselectAll = () => {
    onUsuariosChange([]);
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

  if (esPublico) {
    return null; // No mostrar selector si el paquete es público
  }

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4 shadow-sm sm:rounded-2xl sm:p-6">
        <div className="flex items-center justify-center py-8">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-purple-600"></div>
          <span className="ml-3 text-slate-600">Cargando usuarios...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-gradient-to-br from-slate-50 to-white p-4 shadow-sm sm:rounded-2xl sm:p-6">
        <div className="flex items-center gap-3 text-red-600">
          <FiAlertCircle className="h-5 w-5 flex-shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4 shadow-sm sm:rounded-2xl sm:p-6">
      <h4 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-900 sm:mb-6 sm:gap-3 sm:text-lg">
        <div className="rounded-lg bg-purple-100 p-1.5 sm:p-2">
          <FiUsers className="h-4 w-4 text-purple-600 sm:h-5 sm:w-5" />
        </div>
        <span className="flex-1">Usuarios Autorizados</span>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-normal text-slate-500">
          Paso 3
        </span>
        {usuariosAutorizadosIds.length > 0 && (
          <span className="rounded-full bg-purple-100 px-3 py-1 text-sm font-normal text-purple-700">
            {usuariosAutorizadosIds.length} seleccionado
            {usuariosAutorizadosIds.length !== 1 ? "s" : ""}
          </span>
        )}
      </h4>

      {/* Banner de información */}
      <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 p-3 sm:rounded-xl sm:p-4">
        <div className="flex gap-3">
          <FiUsers className="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-600" />
          <div>
            <p className="mb-1 text-sm font-semibold text-blue-900">
              Selecciona los Usuarios con Acceso
            </p>
            <p className="text-xs text-blue-700 sm:text-sm">
              Solo los usuarios seleccionados podrán ver este paquete privado en
              la sección "Mis Paquetes". Los administradores siempre tienen
              acceso completo.
            </p>
          </div>
        </div>
      </div>

      {/* Barra de búsqueda */}
      <div className="mb-4">
        <div className="relative">
          <FiSearch className="absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 transform text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por nombre, usuario o correo..."
            className="w-full rounded-lg border border-slate-300 bg-white py-3 pr-10 pl-10 text-sm transition-all duration-200 focus:border-transparent focus:ring-2 focus:ring-purple-500"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute top-1/2 right-3 -translate-y-1/2 transform text-slate-400 transition-colors hover:text-slate-600"
            >
              <FiX className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      {/* Botones de selección masiva */}
      <div className="mb-4 flex gap-2">
        <button
          type="button"
          onClick={handleSelectAll}
          className="flex-1 rounded-lg bg-purple-100 px-3 py-2 text-sm font-medium text-purple-700 transition-colors duration-200 hover:bg-purple-200"
        >
          Seleccionar todos
        </button>
        <button
          type="button"
          onClick={handleDeselectAll}
          className="flex-1 rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-200"
        >
          Limpiar selección
        </button>
      </div>

      {/* Lista de usuarios */}
      <div className="max-h-80 overflow-y-auto rounded-lg border border-slate-200 bg-white">
        {filteredUsuarios.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            <FiUsers className="mx-auto mb-3 h-12 w-12 text-slate-300" />
            <p className="text-sm">
              {searchTerm
                ? "No se encontraron usuarios"
                : "No hay usuarios disponibles"}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredUsuarios.map((usuario) => {
              const isSelected = usuariosAutorizadosIds.includes(usuario.id);

              return (
                <label
                  key={usuario.id}
                  className={`flex cursor-pointer items-center gap-3 p-3 transition-colors duration-150 hover:bg-slate-50 ${
                    isSelected ? "bg-purple-50 hover:bg-purple-100" : ""
                  }`}
                >
                  <div className="relative flex flex-shrink-0 items-center justify-center">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggleUsuario(usuario.id)}
                      className="sr-only"
                    />
                    <div
                      className={`flex h-5 w-5 items-center justify-center rounded border-2 transition-all duration-200 ${
                        isSelected
                          ? "border-purple-600 bg-purple-600"
                          : "border-slate-300 bg-white"
                      }`}
                    >
                      {isSelected && <FiCheck className="h-3 w-3 text-white" />}
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {usuario.nombre_completo ||
                        usuario.usuario ||
                        "Sin nombre"}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {usuario.correo}
                    </p>
                  </div>

                  {usuario.rol && usuario.rol !== "usuario" && (
                    <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-700">
                      {usuario.rol}
                    </span>
                  )}
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* Información adicional */}
      {usuariosAutorizadosIds.length === 0 && !esPublico && (
        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3">
          <p className="flex items-start gap-2 text-xs text-amber-800">
            <FiAlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
            <span>
              <strong>Atención:</strong> No has seleccionado ningún usuario
              autorizado. El paquete solo será visible para administradores.
            </span>
          </p>
        </div>
      )}
    </div>
  );
};

export default UsuariosAutorizadosSelector;
