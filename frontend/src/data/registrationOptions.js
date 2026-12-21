import { getCountryCallingCode } from "libphonenumber-js";

export const industryDomains = [
  "IT & Computer Science",
  "Engineering & Technology",
  "Medical & Healthcare",
  "Ayurveda & Traditional Medicine",
  "Agriculture & Agritech",
  "Biotechnology & Life Sciences",
  "Environmental Science & Sustainability",
  "Food Science & Technology",
  "Business, Management & Economics",
  "Social Sciences & Humanities",
  "Natural & Physical Sciences",
  "Construction & Built Environment",
  "Transport & Automotive Technology",
  "Other",
];

export const preferredSectorOptions = [
  "Deep-Tech & AI",
  "MedTech & BioTech",
  "FinTech",
  "AgriTech",
  "Sustainability & CleanTech",
  "EdTech",
  "HealthTech",
  "SaaS & Enterprise Solutions",
  "E-commerce & Retail",
  "Mobility & Transport",
  "Other",
];

export const investmentStageOptions = [
  { value: "Pre-Seed", label: "Pre-Seed – MVP development and early validation" },
  { value: "Seed", label: "Seed – Initial traction, validation and early revenue" },
  { value: "Series A / Growth", label: "Series A / Growth – Scalable revenue models and market expansion" },
  { value: "Other", label: "Other" },
];

export const ticketSizeOptions = [
  "LKR 3–5 Million",
  "LKR 5–10 Million",
  "LKR 10–30 Million",
  "Above LKR 30 Million",
  "Other",
];

export const expertiseOptions = [
  "Business Strategy",
  "Sales & Marketing",
  "Finance & Investment",
  "Technology & Product Development",
  "Operations & Management",
  "Legal & Compliance",
  "Human Resources & Executive Hiring",
  "Corporate Governance",
  "International Business & Expansion",
  "Other",
];

export const strategicSupportOptions = [
  "Sales & Marketing",
  "Cross-border Expansion & Global Market Access",
  "Corporate Partnerships & B2B Customer Introductions",
  "Technical Mentorship & Product Scaling Strategy",
  "Executive Hiring",
  "Governance & Board Leadership",
  "Financial Advisory",
  "Business Strategy & Operational Support",
  "Industry Networking",
  "None – Financial Investment Only",
  "Other",
];

export const geographicInterestOptions = [
  "Sri Lanka",
  "South Asia",
  "Southeast Asia",
  "Middle East",
  "Europe",
  "North America",
  "Africa",
  "Global",
  "Other",
];

export const startupStageOptions = [
  { label: "Idea - Concept stage, validating the problem", value: "IDEA" },
  { label: "POC Ready - Proof of concept completed", value: "POC_READY" },
  { label: "MVP Ready - Minimum viable product developed", value: "MVP_READY" },
  { label: "Product Ready - Full product developed and tested", value: "PRODUCT_READY" },
  { label: "Market Ready - Ready to enter the market", value: "MARKET_READY" },
  { label: "Up & Running - Operating with early customers", value: "UP_AND_RUNNING" },
  { label: "Scaling - Growing revenue and business operations", value: "SCALING" },
];

const countryCodes = "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW".split(" ");
const regionNames = typeof Intl.DisplayNames === "function"
  ? new Intl.DisplayNames(["en"], { type: "region" })
  : null;

export const countryOptions = countryCodes
  .map((code) => regionNames?.of(code) || code)
  .sort((a, b) => a.localeCompare(b));

export const countryCallingCode = (countryName) => {
  const code = countryCodes.find((countryCode) => (
    (regionNames?.of(countryCode) || countryCode) === countryName
  ));
  if (!code) return "";
  try {
    return `+${getCountryCallingCode(code)}`;
  } catch {
    return "";
  }
};

export const applyCountryCallingCode = (countryName, phone) => {
  const callingCode = countryCallingCode(countryName);
  if (!callingCode) return phone;
  const localNumber = String(phone || "").trim()
    .replace(/^\+\d{1,4}[\s.-]*/, "");
  return `${callingCode}${localNumber ? ` ${localNumber}` : " "}`;
};
