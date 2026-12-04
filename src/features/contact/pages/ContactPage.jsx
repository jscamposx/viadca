import React from "react";
import PageTransition from "../../../components/ui/PageTransition";
import UnifiedNav from "../../../components/layout/UnifiedNav";
import Footer from "../../home/components/Footer";
import { useContactInfo } from "../../../hooks/useContactInfo";
import { useContactActions } from "../../../hooks/useContactActions";
import {
  FiMail,
  FiPhone,
  FiMapPin,
  FiClock,
  FiMessageSquare,
  FiArrowRight,
  FiExternalLink,
  FiCalendar,
} from "react-icons/fi";
import {
  FaWhatsapp,
  FaFacebook,
  FaInstagram,
  FaTiktok,
  FaYoutube,
} from "react-icons/fa";

const ContactPage = () => {
  const { contactInfo } = useContactInfo();
  const { openWhatsApp, onPhoneClick, ToastPortal } = useContactActions();

  // --- Lógica de Coordenadas (Para OpenStreetMap) ---
  const getCoordinates = () => {
    if (contactInfo?.direccion) {
      const coordMatch = contactInfo.direccion.match(
        /(-?\d+\.\d+),\s*(-?\d+\.\d+)/,
      );
      if (coordMatch) {
        return {
          lat: parseFloat(coordMatch[1]),
          lng: parseFloat(coordMatch[2]),
        };
      }
    }
    // Default Durango Centro
    return { lat: 24.0277, lng: -104.6532 };
  };

  const coordinates = getCoordinates();
  const osmMapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${
    coordinates.lng - 0.008
  },${coordinates.lat - 0.008},${coordinates.lng + 0.008},${
    coordinates.lat + 0.008
  }&layer=mapnik&marker=${coordinates.lat},${coordinates.lng}`;

  // --- Enlace Inteligente a Google Maps ---
  const googleMapsUrl = contactInfo?.direccion
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        contactInfo.direccion,
      )}`
    : `https://www.google.com/maps/search/?api=1&query=${coordinates.lat},${coordinates.lng}`;

  // --- Datos de Contacto ---
  const contactMethods = [
    {
      id: "whatsapp",
      icon: FaWhatsapp,
      title: "WhatsApp",
      description: "Chat directo y rápido",
      value:
        contactInfo?.whatsapp || contactInfo?.telefono || "+52 618 123 4567",
      action: () =>
        openWhatsApp(
          "Hola! Me gustaría obtener más información sobre sus servicios.",
        ),
      gradient: "from-green-500 to-emerald-600",
      bg: "bg-gradient-to-br from-green-50 to-emerald-50",
      btnColor: "bg-green-500 hover:bg-green-600",
      iconColor: "text-green-600",
      show: true,
    },
    {
      id: "phone",
      icon: FiPhone,
      title: "Llámanos",
      description: "Atención personalizada",
      value: contactInfo?.telefono || "+52 618 123 4567",
      action: () => onPhoneClick(),
      gradient: "from-blue-500 to-indigo-600",
      bg: "bg-gradient-to-br from-blue-50 to-indigo-50",
      btnColor: "bg-blue-500 hover:bg-blue-600",
      iconColor: "text-blue-600",
      show: contactInfo?.telefono,
    },
    {
      id: "email",
      icon: FiMail,
      title: "Correo",
      description: "Solicita cotizaciones",
      value: contactInfo?.email || "contacto@viadca.com",
      action: () =>
        (window.location.href = `mailto:${
          contactInfo?.email || "contacto@viadca.com"
        }`),
      gradient: "from-purple-500 to-pink-600",
      bg: "bg-gradient-to-br from-purple-50 to-pink-50",
      btnColor: "bg-purple-500 hover:bg-purple-600",
      iconColor: "text-purple-600",
      show: contactInfo?.email,
    },
  ].filter((method) => method.show);

  // --- Redes Sociales ---
  const socialLinks = [
    {
      icon: <FaFacebook />,
      name: "Facebook",
      url: contactInfo?.facebook,
      gradient: "from-[#1877F2] to-blue-600",
      show: contactInfo?.facebook,
    },
    {
      icon: <FaInstagram />,
      name: "Instagram",
      url: contactInfo?.instagram,
      gradient: "from-pink-500 via-purple-500 to-orange-500",
      show: contactInfo?.instagram,
    },
    {
      icon: <FaTiktok />,
      name: "TikTok",
      url: contactInfo?.tiktok,
      gradient: "from-gray-900 to-black",
      show: contactInfo?.tiktok,
    },
    {
      icon: <FaYoutube />,
      name: "YouTube",
      url: contactInfo?.youtube,
      gradient: "from-[#FF0000] to-red-600",
      show: contactInfo?.youtube,
    },
  ].filter((social) => social.show);

  const parseHorario = () => {
    if (!contactInfo?.horario) {
      return [
        { dia: "Lunes - Viernes", horario: "9:00 AM - 6:00 PM" },
        { dia: "Sábado", horario: "10:00 AM - 2:00 PM" },
        { dia: "Domingo", horario: "Cerrado" },
      ];
    }
    if (typeof contactInfo.horario === "string") {
      const lines = contactInfo.horario.split("\n").filter((l) => l.trim());
      return lines.map((line) => {
        const match = line.match(/^([^:]+):\s*(.+)$/);
        return match
          ? { dia: match[1].trim(), horario: match[2].trim() }
          : { dia: line.trim(), horario: "" };
      });
    }
    return [{ dia: "Horario", horario: String(contactInfo.horario) }];
  };
  const horarios = parseHorario();

  return (
    <>
      <UnifiedNav
        contactInfo={contactInfo}
        transparentOnTop={false}
        hideNavLinks={true}
      />
      <PageTransition>
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white font-sans">
          {/* --- HERO SECTION --- */}
          <section className="relative overflow-hidden pt-28 pb-20 md:pb-32">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-purple-50"></div>
            <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-gradient-to-r from-blue-100/30 to-transparent blur-3xl"></div>
            <div className="absolute bottom-0 left-0 h-96 w-96 rounded-full bg-gradient-to-r from-purple-100/30 to-transparent blur-3xl"></div>

            <div className="relative mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-200/50 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 px-4 py-2 text-sm font-semibold tracking-wider text-blue-600 uppercase">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-500 opacity-75"></span>
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-600"></span>
                </span>
                Estamos aquí para ayudarte
              </div>

              <h1 className="mb-6 text-4xl leading-tight font-bold tracking-tight text-slate-900 md:text-6xl lg:text-7xl">
                Conectemos
                <span className="mt-2 block bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  tu próxima aventura
                </span>
              </h1>

              <p className="mx-auto mb-10 max-w-2xl text-lg leading-relaxed text-slate-600 md:text-xl">
                Diseñamos experiencias únicas. Contáctanos y comencemos a
                planear el viaje perfecto para ti.
              </p>
            </div>
          </section>

          <main className="relative -mt-8 px-4 pb-20 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
              {/* --- CONTACT CARDS --- */}
              <div className="mb-16 grid gap-6 md:grid-cols-3">
                {contactMethods.map((method) => (
                  <div
                    key={method.id}
                    onClick={method.action}
                    className="group relative transform cursor-pointer overflow-hidden rounded-3xl border border-slate-200/50 bg-white p-8 shadow-lg transition-all duration-500 hover:-translate-y-2 hover:border-transparent hover:shadow-2xl hover:shadow-blue-900/10"
                  >
                    <div
                      className={`absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 ${method.gradient} transition-opacity duration-500`}
                    ></div>

                    <div className="relative z-10">
                      <div
                        className={`h-20 w-20 rounded-2xl ${method.bg} mb-6 flex items-center justify-center text-3xl shadow-lg transition-all duration-500 group-hover:scale-110`}
                      >
                        <method.icon
                          className={`h-10 w-10 ${method.iconColor}`}
                        />
                      </div>

                      <h3 className="mb-2 text-2xl font-bold text-slate-900 transition-colors duration-300 group-hover:text-white">
                        {method.title}
                      </h3>
                      <p className="mb-6 text-sm text-slate-500 transition-colors duration-300 group-hover:text-white/90">
                        {method.description}
                      </p>

                      <p className="mb-6 font-mono text-sm text-slate-700 transition-colors duration-300 group-hover:text-white">
                        {method.value}
                      </p>

                      <div
                        className={`${method.btnColor} flex transform items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-bold text-white transition-all duration-300 group-hover:scale-105`}
                      >
                        Contactar
                        <FiArrowRight className="h-4 w-4 -translate-x-2 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* --- MAIN CONTENT GRID (BENTO) --- */}
              <div className="grid items-stretch gap-8 lg:grid-cols-3">
                {/* COLUMNA IZQUIERDA: Mapa */}
                <div className="flex h-full flex-col lg:col-span-2">
                  <div className="group relative h-full min-h-[500px] flex-1 overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 to-slate-800 shadow-2xl">
                    {/* Header del Mapa Mejorado: Tarjeta Flotante Blanca/Glass */}
                    <div className="pointer-events-none absolute top-6 left-6 z-20 max-w-[90%]">
                      <div className="pointer-events-auto flex items-center gap-4 rounded-2xl border border-white/50 bg-white/90 p-4 shadow-xl backdrop-blur-md">
                        <div className="shrink-0 rounded-xl border border-blue-100 bg-blue-50 p-3">
                          <FiMapPin className="h-6 w-6 text-blue-600" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-base leading-tight font-bold text-slate-900">
                            Nuestra Ubicación
                          </h3>
                          <p className="mt-0.5 text-sm leading-snug font-medium break-words text-slate-600">
                            {contactInfo?.direccion
                              ?.replace(/(-?\d+\.\d+),\s*(-?\d+\.\d+)/, "")
                              .trim() || "Durango, México"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Iframe del Mapa */}
                    <iframe
                      src={osmMapUrl}
                      className="h-full w-full grayscale-0 transition-all duration-700"
                      style={{ border: 0 }}
                      allowFullScreen=""
                      loading="lazy"
                      title="Mapa de Ubicación"
                    />

                    {/* Botón flotante Google Maps */}
                    <a
                      href={googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group/btn absolute right-6 bottom-6 z-30 flex items-center gap-3 rounded-xl border border-white/20 bg-white px-5 py-3 text-sm font-bold text-slate-900 shadow-xl transition-all duration-300 hover:scale-105 hover:bg-slate-50"
                    >
                      <div className="rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500 p-2">
                        <FiExternalLink className="h-4 w-4 text-white" />
                      </div>
                      Abrir en Google Maps
                    </a>
                  </div>
                </div>

                {/* COLUMNA DERECHA: Horarios y Redes */}
                <div className="flex flex-col space-y-6">
                  {/* Horarios Widget */}
                  <div className="flex-1 rounded-3xl border border-slate-100 bg-gradient-to-br from-white to-slate-50 p-8 shadow-xl">
                    <div className="mb-8 flex items-center gap-4">
                      <div className="rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 p-3 shadow-lg">
                        <FiClock className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-slate-900">
                          Horario de Atención
                        </h3>
                        <p className="text-sm text-slate-500">Te esperamos</p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {horarios.map((item, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between rounded-xl border border-slate-100 bg-white p-4 transition-all duration-300 hover:border-blue-200 hover:bg-blue-50"
                        >
                          <div className="flex items-center gap-3">
                            <FiCalendar className="h-4 w-4 text-slate-400" />
                            <span className="font-semibold text-slate-700">
                              {item.dia}
                            </span>
                          </div>
                          <span
                            className={`rounded-lg px-3 py-1.5 text-sm font-bold ${
                              item.horario.toLowerCase().includes("cerrado")
                                ? "bg-slate-100 text-slate-500"
                                : "bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-sm"
                            }`}
                          >
                            {item.horario}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Redes Sociales Widget */}
                  {socialLinks.length > 0 && (
                    <div className="rounded-3xl border border-slate-100 bg-gradient-to-br from-white to-slate-50 p-8 shadow-xl">
                      <div className="mb-8 flex items-center gap-4">
                        <div className="rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 p-3 shadow-lg">
                          <FiMessageSquare className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-slate-900">
                            Síguenos
                          </h3>
                          <p className="text-sm text-slate-500">
                            Únete a la comunidad
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        {socialLinks.map((social, idx) => (
                          <a
                            key={idx}
                            href={social.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-4 transition-all duration-500 hover:border-transparent hover:bg-slate-50 hover:shadow-lg"
                          >
                            <div
                              className={`absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 ${social.gradient} transition-opacity duration-500`}
                            ></div>

                            <div className="relative z-10 flex flex-col items-center justify-center">
                              <div className="mb-3 transform transition-transform duration-500 group-hover:scale-110">
                                {React.cloneElement(social.icon, {
                                  className:
                                    "w-8 h-8 text-slate-700 group-hover:text-white transition-colors duration-300",
                                })}
                              </div>
                              <span className="text-xs font-bold text-slate-700 transition-colors duration-300 group-hover:text-white">
                                {social.name}
                              </span>
                            </div>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* --- CALL TO ACTION BOTTOM (DISEÑO LIMPIO) --- */}
              <div className="mt-20 border-t border-slate-100 pt-12">
                <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center lg:gap-12">
                  {/* Texto Izquierda */}
                  <div className="max-w-2xl space-y-5">
                    <h2 className="font-volkhov text-3xl leading-tight font-bold text-slate-900">
                      ¿Aún necesitas ayuda?
                    </h2>
                    <p className="text-base leading-relaxed text-slate-600 sm:text-lg">
                      Escríbenos y un asesor te responderá personalmente para
                      planificar tu viaje o aclarar cualquier duda que no
                      encontraste arriba.
                    </p>

                    {/* Badges */}
                    <ul className="flex flex-wrap gap-3">
                      <li className="inline-flex items-center gap-2 rounded-full border border-slate-100 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-500"></span>
                        Asesoría personalizada
                      </li>
                      <li className="inline-flex items-center gap-2 rounded-full border border-slate-100 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-rose-500"></span>
                        Respuestas rápidas
                      </li>
                      <li className="inline-flex items-center gap-2 rounded-full border border-slate-100 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-indigo-500"></span>
                        Experiencia en viajes
                      </li>
                    </ul>
                  </div>

                  {/* Botones Derecha */}
                  <div className="flex w-full shrink-0 flex-col gap-4 sm:w-auto sm:flex-row">
                    <button
                      type="button"
                      onClick={() => contactMethods[0]?.action()}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 font-medium text-white shadow-md shadow-blue-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/30"
                    >
                      <FaWhatsapp className="h-5 w-5" />
                      Chatear por WhatsApp
                    </button>
                    <button
                      onClick={() => contactMethods[1]?.action()}
                      className="group inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 font-medium text-slate-700 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50"
                    >
                      <FiPhone className="h-5 w-5 text-slate-400 group-hover:text-slate-600" />
                      Llamar ahora
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </main>
          <Footer contactInfo={contactInfo} />
        </div>
      </PageTransition>
      <ToastPortal />
    </>
  );
};

export default ContactPage;
