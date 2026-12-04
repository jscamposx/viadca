import PageTransition from "@/shared/components/ui/PageTransition";
import UnifiedNav from "@/shared/components/layout/UnifiedNav";
import Footer from "@/shared/components/layout/Footer";
import { useContactChannels } from "@/features/contact/hooks/useContactChannels";
import ContactChannelCards from "@/features/contact/components/ContactChannelCards";
import ContactCta from "@/features/contact/components/ContactCta";
import ContactHero from "@/features/contact/components/ContactHero";
import ContactHours from "@/features/contact/components/ContactHours";
import ContactMap from "@/features/contact/components/ContactMap";
import ContactSocials from "@/features/contact/components/ContactSocials";
import { usePageSeo } from "@/app/usePageSeo";
import { ROUTES } from "@/app/routes";

/** Solo ensambla: los datos salen de useContactChannels (regla 1.4). */
const ContactPage = () => {
  usePageSeo(ROUTES.contact);
  const {
    contactInfo,
    canales,
    horarios,
    direccion,
    mapaUrl,
    googleMapsUrl,
    ToastPortal,
  } = useContactChannels();

  return (
    <>
      <UnifiedNav
        contactInfo={contactInfo}
        transparentOnTop={false}
        hideNavLinks
      />
      <PageTransition>
        <div className="min-h-screen bg-window">
          <main id="main-content">
            <ContactHero />
            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
              <ContactChannelCards canales={canales} />
              <div className="grid items-start gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2">
                  <ContactMap
                    direccion={direccion}
                    mapaUrl={mapaUrl}
                    googleMapsUrl={googleMapsUrl}
                  />
                </div>
                <div className="space-y-6">
                  <ContactHours horarios={horarios} />
                  <ContactSocials contactInfo={contactInfo} />
                </div>
              </div>
              <ContactCta canales={canales} />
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
