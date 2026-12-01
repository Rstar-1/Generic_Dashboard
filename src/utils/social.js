/**
 * Social media & business links parsing, serialization, and rendering configuration.
 * Shared across Profile and Dashboard pages.
 */

export const parseSocialArray = (social) => {
  const result = {
    website: "",
    gst: "",
    instagram: "",
    whatsapp: "",
    facebook: "",
    linkedin: "",
    twitter: "",
    youtube: "",
  };
  if (!social) return result;
  let arr = social;
  if (typeof social === "string") {
    try {
      arr = JSON.parse(social);
    } catch {
      return result;
    }
  }
  if (Array.isArray(arr)) {
    arr.forEach((item) => {
      if (!item || typeof item !== "object") return;
      if ("field" in item && "value" in item) {
        const k = String(item.field || "").trim().toLowerCase();
        if (k) result[k] = String(item.value || "").trim();
      } else {
        Object.entries(item).forEach(([k, v]) => {
          const cleanK = String(k || "").trim().toLowerCase();
          if (cleanK) result[cleanK] = String(v || "").trim();
        });
      }
    });
  } else if (typeof arr === "object") {
    Object.entries(arr).forEach(([k, v]) => {
      const cleanK = String(k || "").trim().toLowerCase();
      if (cleanK) result[cleanK] = String(v || "").trim();
    });
  }
  return result;
};

export const formatSocialArray = (socialObj) => {
  if (!socialObj || typeof socialObj !== "object") return [];
  const fields = ["website", "gst", "instagram", "whatsapp", "facebook", "linkedin", "twitter", "youtube"];
  return fields
    .map((f) => {
      const val = (socialObj[f] || "").trim();
      return val ? { [f]: val } : null;
    })
    .filter(Boolean);
};

export const buildSocialUrl = (val, domainRegex, baseUrl, transform = (v) => v) => {
  const clean = String(val || "").trim();
  if (!clean) return "#";
  if (/^https?:\/\//i.test(clean)) return clean;
  if (domainRegex && domainRegex.test(clean)) return `https://${clean}`;
  return `${baseUrl}${transform(clean)}`;
};

export const SOCIAL_HANDLES_CONFIG = [
  {
    key: "instagram",
    label: "Instagram",
    icon: "Instagram",
    bgClass: "bg-insta",
    getHref: (val) => buildSocialUrl(val, /instagram\.com/i, "https://instagram.com/", (v) => v.replace(/^@/, "")),
  },
  {
    key: "facebook",
    label: "Facebook",
    icon: "Facebook",
    bgClass: "bg-info",
    getHref: (val) => buildSocialUrl(val, /facebook\.com|fb\.com/i, "https://facebook.com/"),
  },
  {
    key: "youtube",
    label: "YouTube",
    icon: "YouTube",
    bgClass: "bg-danger",
    getHref: (val) => buildSocialUrl(val, /youtube\.com|youtu\.be/i, "https://youtube.com/", (v) => (v.startsWith("@") ? v : `@${v}`)),
  },
  {
    key: "whatsapp",
    label: "WhatsApp",
    icon: "WhatsApp",
    bgClass: "bg-success",
    getHref: (val) => buildSocialUrl(val, /wa\.me|whatsapp\.com/i, "https://wa.me/", (v) => v.replace(/\D/g, "")),
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    icon: "LinkedIn",
    bgClass: "bg-info",
    getHref: (val) => buildSocialUrl(val, /linkedin\.com/i, "https://linkedin.com/in/"),
  },
  {
    key: "twitter",
    label: "Twitter / X",
    icon: "Twitter",
    bgClass: "bg-primary",
    getHref: (val) => buildSocialUrl(val, /(twitter|x)\.com/i, "https://x.com/", (v) => v.replace(/^@/, "")),
  },
];
