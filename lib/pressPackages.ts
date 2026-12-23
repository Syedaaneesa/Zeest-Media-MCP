export const pressPackages = [
    { value: "199", label: "Starter", price: "$199", desc: "Small local businesses /SEO tests" },
    { value: "299", label: "National", price: "$299", desc: "Growing brands / E-commerce" },
    { value: "599", label: "US Premium", price: "$599", desc: "Enterprise" },
]


export const cryptoPackages = [
    { value: "1899", label: "Starter", price: "$1899", desc: "Small local businesses /SEO tests" },
    { value: "2599", label: "Pro", price: "$2599", desc: "Growing brands / E-commerce" },
    { value: "6799", label: "Elite", price: "$6799", desc: "Enterprise" },
]


export const getPackageLabel = (value: string) => {
  const pkg = [...pressPackages, ...cryptoPackages].find(
    (pkg) => pkg.value === value
  );

  return pkg?.label ?? null;
};

export const getPackagePrice = (value: string) => {
  const pkg = [...pressPackages, ...cryptoPackages].find(
    (pkg) => pkg.value === value
  );

  return pkg?.price ?? null;
};

export const getPackage = (value: string) => {
  return [...pressPackages, ...cryptoPackages].find(
    (pkg) => pkg.value === value
  ) ?? null;
};



export const getPackages = (niche?: string, selectedPackage?: string) => {
  // New order page
  if (niche === "crypto") return cryptoPackages;
  if (niche) return pressPackages;

  // Edit page
  if (selectedPackage) {
    if (cryptoPackages.some((p) => p.value === selectedPackage)) {
      return cryptoPackages;
    }

    if (pressPackages.some((p) => p.value === selectedPackage)) {
      return pressPackages;
    }
  }

  // Default
  return pressPackages;
};