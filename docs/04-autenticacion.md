# 4. Autenticación y sesión

## Las tres piezas

La sesión está repartida a propósito en tres sitios, cada uno con el tipo de
estado que le corresponde:

| Pieza                                     | Tipo de estado     | Qué guarda                                                              |
| ----------------------------------------- | ------------------ | ----------------------------------------------------------------------- |
| `shared/api/tokenManager.ts`              | memoria del módulo | El `access_token`. En iOS y Safari también en `sessionStorage`          |
| `app/authSessionStore.ts` (Zustand)       | cliente, global    | Solo una marca: `hasSession`, persistida en `localStorage.auth_session` |
| `app/useProfileQuery.ts` (TanStack Query) | servidor, en caché | El perfil del usuario (`GET /usuarios/profile`)                         |

`AuthProvider` (`app/AuthContext.tsx`) las une y expone `useAuth()`.

### Por qué una marca y no el usuario en `localStorage`

El perfil es **estado de servidor**: su sitio es la caché de Query, que
deduplica peticiones y sobrevive al doble montaje de `StrictMode`. La marca
`hasSession` solo existe para **no pedir `/usuarios/profile` en una visita
anónima**, que daría un 401 inútil. Medido: una visita con el almacenamiento
limpio hace cero llamadas a ese endpoint.

Quien tuviera guardado el formato antiguo (`localStorage.auth_user` con el JSON
del usuario) se migra solo al arrancar: se conserva la marca y se borra la
copia.

### Por qué el token persiste solo en Safari

La sesión viaja por cookie (`withCredentials: true`) **y** por cabecera
`Authorization`. En iOS (cualquier navegador, todos son WebKit) y en Safari de
macOS el token se guarda además en `sessionStorage` para sobrevivir a una
recarga; en el resto vive solo en memoria.

El código no deja escrita la razón. La explicación probable es la prevención
de rastreo de WebKit (ITP): la API está en otro host (`api.viadca.app`), y
WebKit trata esa cookie como de terceros y puede bloquearla, así que ahí la
cookie sola no basta. Conviene confirmarlo antes de tocar esta lógica.

## Flujos

```mermaid
sequenceDiagram
  participant U as Usuario
  participant L as LoginPage
  participant A as AuthProvider
  participant API
  participant Q as Query cache

  U->>L: envía correo y contraseña
  L->>A: login(credenciales)
  A->>API: POST /usuarios/login
  API-->>A: { access_token } + cookie
  A->>A: setAccessToken(token)
  A->>Q: fetchQuery(usuarios.perfil, staleTime 0)
  Q->>API: GET /usuarios/profile
  API-->>Q: Usuario
  A->>A: iniciarSesion() → hasSession = true
  A-->>L: { usuario }
```

- **Logout:** `POST /usuarios/logout` y, pase lo que pase, `clearAuth()`:
  baja la marca, borra el token, pone el perfil a `null` y **elimina de la
  caché** mis paquetes, la lista de usuarios, la cola y la papelera, para que
  la siguiente sesión no vea datos de la anterior.
- **401 al pedir el perfil:** `useProfileQuery` llama a `onUnauthorized`, que
  es `clearAuth`. **Solo ante un 401**: un 500 o un corte de red dicen que la
  API falló, no que la sesión caducó, así que la marca se conserva y la
  siguiente carga vuelve a intentarlo. Hay pruebas de los tres casos.
- **Recarga con sesión:** `hasSession` sale de `localStorage`, la consulta del
  perfil se activa y `loading` es verdadero hasta que responde.
- **Verificación de correo:** el token es de **un solo uso**. `VerifyEmailPage`
  lo consume desde un efecto con una guarda por ref (el token, no un booleano),
  porque `StrictMode` ejecuta los efectos dos veces en desarrollo y la segunda
  llamada vería el token ya gastado.

## `useAuth()`

Su forma es **API pública** (la consumen 17 sitios): cambiarla obliga a tocar
todos a la vez.

```ts
const {
  user,
  loading,
  isProfileLoaded,
  login,
  logout,
  register,
  verifyEmail,
  forgotPassword,
  resetPassword,
  updateProfile,
  safeUpdateProfile,
  isAuthenticated,
  isAdmin,
  isPreAuthorized,
  hasRole,
} = useAuth();
```

`authService` se importa de forma **perezosa** dentro de cada acción, para no
cargarlo en el bundle inicial de una visita anónima.

## Roles

El campo es `rol` (el dominio no se traduce):

| `rol`            | Significado                                                                 |
| ---------------- | --------------------------------------------------------------------------- |
| `usuario`        | Cliente registrado                                                          |
| `pre-autorizado` | Registrado, pendiente de revisión: se le redirige a `/aprobacion-pendiente` |
| `admin`          | Acceso al panel                                                             |

## Rutas protegidas

`ProtectedRoute` envuelve `/admin` con `requiredRole="admin"`:

1. Mientras el perfil carga, o mientras hace una **verificación perezosa**
   (sin usuario en memoria pero quizá con una cookie válida, prueba una vez
   `updateProfile`), devuelve `null`. No hay esqueleto: inventarse la página
   que viene detrás sería peor.
2. Sin sesión → `/iniciar-sesion`, guardando la ubicación en `state.from` para
   volver después.
3. Con rol `pre-autorizado` → `/aprobacion-pendiente`.
4. Con otro rol → pantalla de "Acceso denegado".

`/perfil` y `/mis-paquetes` **no** pasan por `ProtectedRoute`: cada página
resuelve el caso sin sesión por su cuenta (`MyPackagesPage` muestra su rama
"Inicia sesión").

## Observaciones abiertas

Encontradas al escribir este documento, leyendo el código. No se han cambiado:

- **`ProtectedRoute` compara con un literal** (`"/aprobacion-pendiente"`) en
  vez de `ROUTES.pendingApproval`, que es lo que pide la regla 5.2.
- El botón "Volver a Homepage" de "Acceso denegado" **solo navega**, así que
  debería ser un `<Link>`; y su `hover:bg-accent-bg` es idéntico al fondo, así
  que el hover no pinta nada.
