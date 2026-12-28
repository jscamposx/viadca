import { FiCheckSquare } from "react-icons/fi";
import { aTexto } from "@/shared/utils/aTexto";
import ExpandableContent from "@/shared/components/ui/ExpandableContent";

const Requirements = ({ requisitos }: { requisitos?: unknown }) => {
  const procesarRequisitos = (reqs: unknown): string[] => {
    if (Array.isArray(reqs)) {
      // Un elemento que no es texto llegaba tal cual a React: un objeto
      // reventaba el render y un numero se pintaba sin mas. `aTexto` lo
      // normaliza y los vacios se descartan, igual que en la rama de texto.
      return reqs.map((r) => aTexto(r)).filter((r) => r.length > 0);
    }
    if (typeof reqs === "string") {
      if (reqs.includes("\n") || reqs.includes("•") || reqs.includes("-")) {
        return reqs
          .split(/\n|•|-/)
          .map((req) => req.trim())
          .filter((req) => req.length > 0);
      }

      return [reqs];
    }

    return [];
  };

  const requisitosArray = procesarRequisitos(requisitos);

  if (requisitosArray.length === 0) {
    return (
      <div className="rounded-r-control border-l-4 border-border-subtle p-6">
        <p className="text-muted italic">No hay requisitos especificados.</p>
      </div>
    );
  }

  return (
    <ExpandableContent nombre="requisitos" collapsedHeight={192}>
      <div className="space-y-4 rounded-r-control border-l-4 border-accent p-6">
        {requisitosArray.map((requisito, index) => (
          <div key={index} className="flex items-start">
            <FiCheckSquare className="mt-1 mr-4 h-6 w-6 flex-shrink-0 text-accent" />
            <p className="leading-relaxed text-fg">{requisito}</p>
          </div>
        ))}
      </div>
    </ExpandableContent>
  );
};

export default Requirements;
