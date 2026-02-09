import React, { createContext, useContext, useState } from "react";

type TechCount = { [key: string]: number };

type ApplianceData = {
  company: string;
  tankCapacity: number;
  purchaseDate?: string;
  image?: string;
  basicTech: TechCount;
  additionalTech: TechCount;
};

type Ctx = {
  appliance: ApplianceData;
  updateAppliance: (data: Partial<ApplianceData>) => void;
  resetAppliance: () => void;
};

const ApplianceContext = createContext<Ctx>(null as any);

export const useAppliance = () => useContext(ApplianceContext);

export default function ApplianceProvider({ children }: any) {
  const [appliance, setAppliance] = useState<ApplianceData>({
    company: "",
    tankCapacity: 0,
    purchaseDate: "",
    image: "",
    basicTech: {},
    additionalTech: {},
  });

  const updateAppliance = (data: Partial<ApplianceData>) =>
    setAppliance(prev => ({ ...prev, ...data }));

  const resetAppliance = () =>
    setAppliance({
      company: "",
      tankCapacity: 0,
      purchaseDate: "",
      image: "",
      basicTech: {},
      additionalTech: {},
    });

  return (
    <ApplianceContext.Provider value={{ appliance, updateAppliance, resetAppliance }}>
      {children}
    </ApplianceContext.Provider>
  );
}
