import React from "react";
import { ClaveCamara, Sacudida } from "../componentes/escena/camara";
import { Escena } from "../componentes/escena/Escena";
import { FONDOS, NombreFondo } from "./index";

/** <Escena> con uno de los fondos del catálogo: <Escenario lugar="ciudad" camara={[...]}>…</Escenario> */
export const Escenario: React.FC<{
  lugar: NombreFondo;
  camara?: ClaveCamara[];
  sacudidas?: Sacudida[];
  children?: React.ReactNode;
}> = ({ lugar, camara, sacudidas, children }) => {
  const { Componente, colorBase } = FONDOS[lugar];
  return (
    <Escena fondo={<Componente />} colorBase={colorBase} camara={camara} sacudidas={sacudidas}>
      {children}
    </Escena>
  );
};
