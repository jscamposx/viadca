import { useState, useCallback, useMemo } from "react";
import type { ComponentPropsWithoutRef, SyntheticEvent } from "react";
import { getImageUrl, getResponsiveImageUrls } from "@/shared/utils/imageUtils";
import type { ImageSource } from "@/shared/utils/imageUtils";
import { cloudinaryService } from "@/shared/services/cloudinaryService";
import { cn } from "@/shared/utils/cn";

/**
 * Componente optimizado para mostrar imágenes con soporte completo para Cloudinary
 * Incluye lazy loading, imágenes responsivas, placeholder y manejo de errores
 */
export type OptimizedImageProps = Omit<
  ComponentPropsWithoutRef<"img">,
  "src" | "alt" | "width" | "height" | "sizes" | "onLoad" | "onError"
> & {
  /** Una URL, un public_id de Cloudinary o el registro de imagen del dominio. */
  src?: ImageSource;
  alt: string;
  width?: number | "auto";
  height?: number | "auto";
  quality?: number | "auto";
  format?: string;
  crop?: string;
  gravity?: string;
  lazy?: boolean;
  responsive?: boolean;
  placeholder?: boolean;
  sizes?: string;
  onLoad?: (e: SyntheticEvent<HTMLImageElement>) => void;
  onError?: (e: SyntheticEvent<HTMLImageElement>) => void;
  priority?: boolean;
  placeholderFallback?: string;
  /** Desactivar la transición evita retrasar el LCP. */
  fadeIn?: boolean;
};

const OptimizedImage = ({
  src,
  // `alt` es obligatorio: con un valor por defecto, ESLint no puede ver que
  // falta y una omision produce en silencio una imagen decorativa.
  alt,
  className = "",
  width,
  height,
  quality = "auto",
  format = "auto",
  crop = "fill",
  gravity = "auto",
  lazy = true,
  responsive = false,
  placeholder = true,
  sizes,
  onLoad,
  onError,
  priority = false, // NUEVO
  placeholderFallback,
  fadeIn = true, // NUEVO: permite desactivar la transición (evitar retrasar LCP)
  ...props
}: OptimizedImageProps) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [triedOriginal, setTriedOriginal] = useState(false);
  const [skipVersion, setSkipVersion] = useState(false);
  const [isInView, setIsInView] = useState(!lazy);
  const [prevSrc, setPrevSrc] = useState(src);
  const [fallbackSrc, setFallbackSrc] = useState<ImageSource | undefined>(src);

  if (src !== prevSrc) {
    setPrevSrc(src);
    setFallbackSrc(src);
    setSkipVersion(false);
    setHasError(false);
    setTriedOriginal(false);
    setIsLoaded(false);
  }

  const effectiveSrc = useMemo(() => {
    if (!skipVersion) return src;
    if (typeof src === "string" && src.includes("cloudinary.com")) {
      const versionless = src.replace(/\/v\d+\//, "/");
      return versionless;
    }
    return src;
  }, [src, skipVersion]);

  // Opciones de optimización
  const optimizationOptions = useMemo(
    () => ({
      width,
      height,
      quality,
      format,
      crop,
      gravity,
    }),
    [width, height, quality, format, crop, gravity],
  );

  // URL procesada
  const processedUrl = useMemo(() => {
    if (!effectiveSrc) return null;
    if (hasError && triedOriginal) return null; // ya falló original también
    try {
      // Si ya hubo error con versión optimizada, intentar usar src original literal (sin transformaciones)
      if (hasError && !triedOriginal && fallbackSrc) {
        return typeof fallbackSrc === "string"
          ? fallbackSrc
          : fallbackSrc.cloudinary_url || null;
      }
      // Si es blob: o data: (previsualización local) devolver tal cual
      if (
        typeof effectiveSrc === "string" &&
        (effectiveSrc.startsWith("blob:") || effectiveSrc.startsWith("data:"))
      ) {
        return effectiveSrc; // no optimizar
      }

      if (
        typeof effectiveSrc === "string" &&
        !effectiveSrc.includes("http") &&
        !effectiveSrc.includes("cloudinary.com") &&
        !effectiveSrc.startsWith("/")
      ) {
        // Interpretar como public_id de Cloudinary (puede incluir carpetas). No asumimos extensión.
        const optimized = cloudinaryService.getOptimizedImageUrl(
          effectiveSrc,
          optimizationOptions,
        );
        return optimized;
      }
      return getImageUrl(effectiveSrc, optimizationOptions);
    } catch (err) {
      console.error("Error generando processedUrl para OptimizedImage:", {
        src: effectiveSrc,
        err,
      });
      return null;
    }
  }, [effectiveSrc, optimizationOptions, hasError, triedOriginal, fallbackSrc]);

  // URLs responsivas si se solicitan
  const responsiveUrls = useMemo(() => {
    if (!responsive || !effectiveSrc || hasError) return null;
    return getResponsiveImageUrls(effectiveSrc);
  }, [responsive, effectiveSrc, hasError]);

  // SrcSet para imágenes responsivas
  const srcSet = useMemo(() => {
    if (!responsive || !effectiveSrc || hasError) return undefined;

    const baseOptions = {
      width,
      height,
      quality,
      format,
      crop,
      gravity,
    };

    // Si es Cloudinary, generar srcSet optimizado
    if (typeof effectiveSrc === "object" && effectiveSrc.cloudinary_public_id) {
      return cloudinaryService.generateSrcSet(
        effectiveSrc.cloudinary_public_id,
        baseOptions,
      );
    }

    // Si es URL de Cloudinary, extraer public_id y generar srcSet
    if (
      typeof effectiveSrc === "string" &&
      effectiveSrc.includes("cloudinary.com")
    ) {
      const publicId = cloudinaryService.extractPublicId(effectiveSrc);
      if (publicId) {
        // Extraer versión y extensión para evitar 404 cuando el derivado necesita esos datos
        let version: string | null = null;
        try {
          const versionMatch = effectiveSrc.match(
            /\/image\/upload\/[^]*?(v\d+)\//,
          );
          version = versionMatch?.[1] ?? null;
        } catch {
          // Silencioso; fallback sin versión
        }
        const enrichedBase = {
          ...baseOptions,
          version,
          cloudName: cloudinaryService.extractCloudName(effectiveSrc),
        };
        return cloudinaryService.generateSrcSet(publicId, enrichedBase);
      }
    }

    // Para otras imágenes, usar responsiveUrls básico
    if (responsiveUrls) {
      return Object.entries(responsiveUrls)
        .map(([size, url]) => {
          const sizeMap: Record<string, string> = {
            thumbnail: "150w",
            small: "400w",
            medium: "800w",
            large: "1200w",
            original: "1600w",
          };
          return `${url} ${sizeMap[size] ?? "800w"}`;
        })
        .join(", ");
    }

    return undefined;
  }, [
    responsive,
    effectiveSrc,
    hasError,
    responsiveUrls,
    width,
    height,
    quality,
    format,
    crop,
    gravity,
  ]);

  // Manejadores de eventos
  const handleLoad = useCallback(
    (e: SyntheticEvent<HTMLImageElement>) => {
      setIsLoaded(true);
      // `hasError` no se borra aquí: si lo que cargó es el respaldo, borrarlo
      // vuelve a la URL optimizada que acaba de fallar y el ciclo
      // 404 → respaldo → 404 no termina nunca.
      onLoad?.(e);
    },
    [onLoad],
  );

  const handleError = useCallback(
    (e: SyntheticEvent<HTMLImageElement>) => {
      // Detectar 404 en Cloudinary con patrón de fallback para prevenir loops silenciosos
      const objetivo = e?.target as HTMLImageElement | null;
      if (objetivo?.src) {
        const url = objetivo.src;
        if (url.includes("/image/upload") && !triedOriginal) {
          console.warn(
            "⚠️ Falla de carga Cloudinary (primera fase). Intentando original:",
            url,
          );
        } else if (url.includes("/image/upload") && triedOriginal) {
          console.error(
            "❌ Falla de carga Cloudinary incluso con original:",
            url,
          );
        }
      }

      // Primer intento: si la URL trae versión y todavía no la omitimos, reintentar sin v###
      if (
        !skipVersion &&
        typeof src === "string" &&
        src.includes("cloudinary.com")
      ) {
        const versionRegex = /\/v\d+\//;
        if (versionRegex.test(src)) {
          const versionless = src.replace(versionRegex, "/");
          console.warn(
            "↩️ Reintentando imagen Cloudinary sin versión explícita:",
            {
              original: src,
              fallback: versionless,
            },
          );
          setFallbackSrc(versionless);
          setSkipVersion(true);
          setIsLoaded(false);
          onError?.(e);
          return;
        }
      }
      if (!hasError) {
        // Primer fallo: marcar error y forzar re-render para usar original
        setHasError(true);
        setIsLoaded(false);
      } else if (hasError && !triedOriginal) {
        // Segundo fallo: marcar que ya intentamos original
        setTriedOriginal(true);
      } else if (hasError && triedOriginal) {
        // Tercer intento: si la URL parece un publicId sin extensión y no contiene un punto final, probar con .jpg
        if (
          typeof src === "string" &&
          !src.includes(".") &&
          !src.startsWith("http") &&
          !src.startsWith("/")
        ) {
          const fallbackPublicId = `${src}.jpg`;
          console.warn(
            "🔁 Intentando fallback agregando extensión .jpg:",
            fallbackPublicId,
          );
          setFallbackSrc(fallbackPublicId);
          setHasError(false);
          setTriedOriginal(false);
          setIsLoaded(false);
        }
      }
      onError?.(e);
    },
    [onError, hasError, triedOriginal, skipVersion, src],
  );

  // Intersection Observer para lazy loading
  const imgRef = useCallback(
    (node: HTMLImageElement | null) => {
      if (!lazy || isInView) return;

      if (node && typeof IntersectionObserver !== "undefined") {
        const observer = new IntersectionObserver(
          ([entry]) => {
            if (entry?.isIntersecting) {
              setIsInView(true);
              observer.disconnect();
            }
          },
          { threshold: 0.1 },
        );

        observer.observe(node);

        return () => observer.disconnect();
      } else {
        // Fallback si no hay IntersectionObserver
        setIsInView(true);
      }
    },
    [lazy, isInView],
  );

  // URL del placeholder
  const placeholderUrl = useMemo(() => {
    if (!placeholder) return null;
    if (placeholderFallback) return placeholderFallback;
    const w = width || 600;
    const h = height || 400;
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop stop-color='%23f1f5f9' offset='0%'/><stop stop-color='%23e2e8f0' offset='50%'/><stop stop-color='%23f1f5f9' offset='100%'/></linearGradient></defs><rect fill='url(%23g)' width='100%' height='100%'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-family='Arial' font-size='14' fill='%2394a3b8'>Cargando…</text></svg>`;
    return `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`;
  }, [placeholder, placeholderFallback, width, height]);

  // Helper para clases de fade únicamente cuando se desea
  const buildImgClass = (loaded: boolean) => {
    if (!fadeIn) return className; // sin transición
    return cn(
      "transition-opacity duration-300",
      loaded ? "opacity-100" : "opacity-0",
      className,
    );
  };

  /*
    Fuera de vista (carga diferida) el hueco **reserva el sitio y nada más**.

    Antes pintaba un bloque gris con un barrido de brillo, y llevaba
    `aria-busy`/`aria-live` para anunciarlo. Las tres cosas se han ido juntas,
    y es importante que sea juntas: un `aria-busy="true"` sobre una caja que
    ya no enseña nada anuncia una carga que el ojo no ve, que es peor que no
    anunciarla. Lo único que se queda es el `aspect-ratio`, porque eso no es
    una señal de carga: es lo que impide que el texto salte cuando la imagen
    entra.
  */
  if (lazy && !isInView) {
    return (
      <div
        ref={imgRef}
        className={cn("rounded-control", className)}
        style={{
          aspectRatio: width && height ? `${width}/${height}` : undefined,
        }}
        {...props}
      />
    );
  }

  // Mostrar imagen de error
  if (hasError && triedOriginal) {
    return (
      <div
        className={cn(
          "flex items-center justify-center border-2 border-dashed border-border-subtle bg-window",
          className,
        )}
        style={{
          aspectRatio: width && height ? `${width}/${height}` : undefined,
        }}
        {...props}
      >
        <div className="text-center text-muted">
          <svg
            className="mx-auto mb-2 h-8 w-8"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <span className="text-sm">Error al cargar imagen</span>
          {import.meta.env.DEV && (
            <span className="mt-1 block max-w-[180px] text-[10px] break-all text-muted">
              {typeof src === "string" ? src : JSON.stringify(src)}
            </span>
          )}
        </div>
      </div>
    );
  }

  // Mostrar placeholder mientras carga
  if (!isLoaded && placeholder && placeholderUrl) {
    return (
      <div
        className={cn("relative", className)}
        style={{
          aspectRatio: width && height ? `${width}/${height}` : undefined,
        }}
      >
        <img
          src={processedUrl ?? undefined}
          alt={alt}
          className={buildImgClass(isLoaded)}
          width={width}
          height={height}
          srcSet={srcSet}
          sizes={sizes}
          onLoad={handleLoad}
          onError={handleError}
          loading={priority ? "eager" : lazy ? "lazy" : "eager"}
          fetchPriority={priority ? "high" : undefined}
          decoding={priority ? "sync" : "async"}
          aria-busy="true"
          {...props}
        />
      </div>
    );
  }

  // Imagen principal
  return (
    <img
      src={processedUrl ?? undefined}
      alt={alt}
      className={buildImgClass(isLoaded)}
      width={width}
      height={height}
      srcSet={srcSet}
      sizes={sizes}
      onLoad={handleLoad}
      onError={handleError}
      loading={priority ? "eager" : lazy ? "lazy" : "eager"}
      fetchPriority={priority ? "high" : undefined}
      decoding={priority ? "sync" : "async"}
      {...props}
    />
  );
};

/** Props de los envoltorios: `alt` lo ponen ellos, y `size` solo el avatar. */
type EnvoltorioProps = Omit<OptimizedImageProps, "alt"> & { alt?: string };

// Componente específico para imágenes de perfil/avatar
export const AvatarImage = ({
  src,
  size = 40,
  alt = "Avatar",
  className,
  ...props
}: EnvoltorioProps & { size?: number }) => (
  <OptimizedImage
    src={src}
    alt={alt}
    width={size}
    height={size}
    crop="thumb"
    gravity="face"
    quality="auto"
    format="auto"
    className={cn("rounded-full object-cover", className)}
    {...props}
  />
);

// Componente específico para thumbnails
export const ThumbnailImage = ({
  src,
  alt = "Thumbnail",
  className,
  ...props
}: EnvoltorioProps) => (
  <OptimizedImage
    src={src}
    alt={alt}
    width={150}
    height={150}
    crop="thumb"
    quality={80}
    format="auto"
    className={cn("rounded-control object-cover", className)}
    {...props}
  />
);

// Componente específico para imágenes de hero/banner
export const HeroImage = ({
  src,
  alt = "Hero image",
  fadeIn = false,
  className,
  ...props
}: EnvoltorioProps) => (
  <OptimizedImage
    src={src}
    alt={alt}
    responsive
    lazy={false}
    quality="auto"
    format="auto"
    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 70vw"
    className={cn("h-64 w-full object-cover md:h-96", className)}
    priority
    placeholder={false}
    fadeIn={fadeIn}
    {...props}
  />
);

// Componente específico para galerías
export const GalleryImage = ({
  src,
  alt = "Gallery image",
  className,
  ...props
}: EnvoltorioProps) => (
  <OptimizedImage
    src={src}
    alt={alt}
    width={400}
    height={300}
    crop="fill"
    quality={85}
    format="auto"
    responsive
    className={cn(
      "rounded-control object-cover transition-transform duration-300 hover:scale-105",
      className,
    )}
    {...props}
  />
);

export default OptimizedImage;
