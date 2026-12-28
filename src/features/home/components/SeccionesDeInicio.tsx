import { useEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Footer, { type FooterProps } from "@/app/layout/Footer";
import MontajeEscalonado from "@/shared/components/MontajeEscalonado";
import Carousel from "./Carousel";
import Features from "./Features";
import GetStartedSection from "./GetStartedSection";
import GrowthSection from "./GrowthSection";
import LegalFoot from "./LegalFoot";
import Logos from "./Logos";
import Reviews from "./Reviews";

/** Recalcula ScrollTrigger cuando ya están todas las secciones. */
const RefrescarScrollTrigger = () => {
  useEffect(() => {
    ScrollTrigger.refresh(true);
  }, []);
  return null;
};

type SeccionesDeInicioProps = FooterProps & {
  /** Todas en el mismo commit, para cuando lo que falta es la altura de la página. */
  deGolpe: boolean;
};

/** Todo lo que va debajo del héroe, en un solo trozo: siempre hace falta junto. */
const SeccionesDeInicio = ({ deGolpe, ...pie }: SeccionesDeInicioProps) => (
  <MontajeEscalonado tanda={deGolpe ? Infinity : 1}>
    <Carousel />
    <Features />
    <GrowthSection />
    <Reviews />
    <GetStartedSection />
    <LegalFoot />
    <Logos />
    <Footer {...pie} />
    <RefrescarScrollTrigger />
  </MontajeEscalonado>
);

export default SeccionesDeInicio;
