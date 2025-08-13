export const branding = {
  name: "Golden Minute Assistant",
  tagline: "Neonatal Resuscitation Protocol Guide",
  logoUrl: "/logo.svg",
  colors: {
    primary: "222.2 47.4% 11.2%",
    accent: "262 83% 58%",
  },
  features: {
    collaboration: false,
    ai: true,
  },
  // Online images for each step (Unsplash Source queries). Replace with your own URLs anytime.
  stepImages: {
    1: "https://source.unsplash.com/800x600/?newborn,warmth",
    2: "https://source.unsplash.com/800x600/?baby,blanket",
    3: "https://source.unsplash.com/800x600/?newborn,assessment",
    4: "https://source.unsplash.com/800x600/?newborn,breathing",
    5: "https://source.unsplash.com/800x600/?airway,neonatal",
    6: "https://source.unsplash.com/800x600/?medical,suction",
    7: "https://source.unsplash.com/800x600/?nasal,aspirator",
    8: "https://source.unsplash.com/800x600/?newborn,care",
    9: "https://source.unsplash.com/800x600/?stethoscope,breathing",
    10: "https://source.unsplash.com/800x600/?resuscitator,medical",
    11: "https://source.unsplash.com/800x600/?mask,ventilation",
    12: "https://source.unsplash.com/800x600/?positive-pressure,ventilation",
    13: "https://source.unsplash.com/800x600/?stopwatch,timer",
    14: "https://source.unsplash.com/800x600/?respiratory,monitoring",
    15: "https://source.unsplash.com/800x600/?ecg,stethoscope",
    16: "https://source.unsplash.com/800x600/?airway,management",
    17: "https://source.unsplash.com/800x600/?respiratory,care",
    18: "https://source.unsplash.com/800x600/?cpr,training",
    19: "https://source.unsplash.com/800x600/?neonatal,manikin",
    20: "https://source.unsplash.com/800x600/?oxygen,mask",
    21: "https://source.unsplash.com/800x600/?timer,clock",
    22: "https://source.unsplash.com/800x600/?ecg,monitor",
    23: "https://source.unsplash.com/800x600/?iv,infant",
    24: "https://source.unsplash.com/800x600/?syringe,medication",
    25: "https://source.unsplash.com/800x600/?clipboard,documentation",
  } as Record<number, string>,
  aiApiUrl: import.meta.env?.VITE_AI_API_URL || "",
};

export default branding;
