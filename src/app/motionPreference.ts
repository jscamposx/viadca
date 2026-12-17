import { createContext, useContext } from "react";

export const ForceMotionContext = createContext(false);

export const useForceMotion = () => useContext(ForceMotionContext);
