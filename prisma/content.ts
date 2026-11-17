/* Home page content taken from the approved home page design (Nov 2026).
 * Figures, partner names, milestones and news items come from that design and should be
 * verified by UMKHL before launch. Everything here is editable in the admin panel. */

export const ABOUT_V2 = `**United Mewa Khola Hydropower Limited (UMKHL)** is developing the **50 MW Mewa Khola Hydroelectric Project (MeKHP)**, a run-of-river scheme engineered using a design discharge of 33.0 m³/sec and gross head of 198.78 m.

The project is geographically situated in the rugged Taplejung district of Koshi Province (formerly Mechi zone, Eastern Development Region) of Nepal. This strategic mountain district borders the Tibet Autonomous Region of China to the north, India's Sikkim state to the east, Sankhuwasabha in the west, and Panchthar and Tehrathum districts in the south.`;

export const HOME_STATS = [
  { label: "Annual Energy", value: "285.4", unit: "GWh", icon: "zap", description: "Contracted annual generation injected into the Nepal Electricity Authority Integrated Grid." },
  { label: "Headrace Tunnel", value: "4,820", unit: "m", icon: "route", description: "Modified horseshoe low-pressure rock tunnel driven through high-strength gneiss strata." },
  { label: "Turbine Type", value: "2 × Pelton", unit: "", icon: "sliders", description: "Vertical axis 6-nozzle high-efficiency impulse runners manufactured to withstand sand abrasion." },
  { label: "Transmission", value: "18.5", unit: "km", icon: "plug", description: "Double-circuit 132 kV transmission corridor linking the powerhouse to Dhungesanghu Hub." },
];

export const KEY_FEATURES = [
  { title: "50.0 MW Output", icon: "zap", description: "Twin 25 MW vertical Pelton turbines operating under 198.8 m gross head." },
  { title: "132 kV Intertie", icon: "cable", description: "18.5 km double-circuit transmission direct to Dhungesanghu Substation." },
  { title: "Run-of-River (RoR)", icon: "droplets", description: "Eco-conscious diversion preserving aquatic lifecycle and riverbed ecology." },
];

export const MILESTONES = [
  { title: "LiDAR & Feasibility", status: "COMPLETED", description: "Discharge modeling & 3D terrain scan cleared by DoED.", dateLabel: "Q2 2021", metric: "100% Valid", gate: "Feasibility Gate", gateDetail: "DPR Clearance" },
  { title: "NEA PPA Execution", status: "COMPLETED", description: "Power Purchase Agreement signed at posted tariff band.", dateLabel: "Q4 2022", metric: "Take-or-Pay", gate: "Statutory PPA", gateDetail: "30-Year Agreement" },
  { title: "Financial Closure", status: "COMPLETED", description: "Consortium financing lead: Citizens Bank & Nepal SBI.", dateLabel: "Q1 2023", metric: "70:30 D/E", gate: "Debt Syndicate", gateDetail: "Disbursement Active" },
  { title: "River Diversion", status: "COMPLETED", description: "Mewa Khola flow channeled via concrete conduit.", dateLabel: "Q4 2023", metric: "Bypass Live", gate: "River Diversion", gateDetail: "Dry Pit Achieved" },
  { title: "Tunnel Breakthrough", status: "IN_PROGRESS", description: "Final 770 m rock heading daylighting Adit-1 to Adit-2.", dateLabel: "Target: Q3 2025", metric: "770 m Left", gate: "Adits 3 & 2 Convergence", gateDetail: "Dual Shield Rig" },
  { title: "Synchronized COD", status: "UPCOMING", description: "50 MW full wet commissioning onto 132 kV national grid.", dateLabel: "Target: Q4 2025", metric: "Commercial Op", gate: "Commissioning Gate", gateDetail: "National Grid Sync" },
] as const;

export const PARTNERS = [
  { type: "BANK", name: "Citizens Bank", shortName: "", role: "Lead Arranger", description: "", tag: "" },
  { type: "BANK", name: "Nepal SBI Bank", shortName: "", role: "Consortium Member", description: "", tag: "" },
  { type: "BANK", name: "Sanima Bank", shortName: "", role: "Consortium Member", description: "", tag: "" },
  { type: "BANK", name: "Himalayan Bank", shortName: "", role: "Consortium Member", description: "", tag: "" },
  { type: "BANK", name: "Machhapuchchhre Bank", shortName: "", role: "Consortium Member", description: "", tag: "" },
  { type: "CONTRACTOR", name: "Tundi Construction Ltd.", shortName: "TRC", role: "", description: "Lead Main Civil Works Contractor • Headrace Tunnel & Powerhouse Cavern", tag: "Civil Contract: Active" },
  { type: "CONTRACTOR", name: "South Asian Infrastructure", shortName: "SAI", role: "", description: "Hydro-Mechanical & Penstock Piping Erection Specialists", tag: "HM Contract: Active" },
  { type: "CONTRACTOR", name: "TSC Power Systems", shortName: "TSC", role: "", description: "Electro-Mechanical Equipment & 132 kV Switchyard Integration", tag: "EM Contract: Active" },
] as const;

export const NEWS_CATEGORIES = [
  { name: "Regulatory", slug: "regulatory" },
  { name: "Governance", slug: "governance" },
  { name: "Environment & CSR", slug: "environment-csr" },
];

export const NEWS = [
  {
    category: "regulatory",
    title: "Headrace Tunnel Excavation Crosses 4.0 km Milestone at Adit-1 Face",
    slug: "headrace-tunnel-excavation-crosses-4-km-milestone",
    excerpt: "UMKHL engineering team reports breakthrough progress through high-strength metamorphic rock formations with zero reportable safety lost-time incidents.",
    date: "2024-08-25T10:00:00+05:45",
  },
  {
    category: "governance",
    title: "Annual General Meeting (AGM) Notice for Shareholders & Institutional Investors",
    slug: "annual-general-meeting-notice",
    excerpt: "Board of Directors convenes the annual general body meeting to review audited balance sheets, physical progress audits, and capital budget approvals.",
    date: "2024-07-24T10:00:00+05:45",
  },
  {
    category: "environment-csr",
    title: "Afforestation Campaign in Meringden & Maiwakhola Basin Successfully Planted",
    slug: "afforestation-campaign-meringden-maiwakhola",
    excerpt: "Over 25,000 native Himalayan saplings planted across riparian buffer corridors in compliance with Nepal Ministry of Forests EIA guidelines.",
    date: "2024-07-17T10:00:00+05:45",
  },
];

/** Team profiles from the "Our Team" design. Placeholder content: replace with real people via Admin → Team. */
export const TEAM = [
  {
    group: "BOARD" as const,
    name: "Er. Rajeshwar Shrestha",
    designation: "Executive Chairman & Principal Hydraulic Architect",
    badge: "Chair",
    photoUrl: "/images/team/rajeshwar.jpg",
    bio: "M.Sc. Hydraulic Structures (IIT Roorkee). Former Chief Engineer at Nepal Electricity Authority with 28+ years steering mega RoR hydro projects across Koshi and Gandaki basins. Leads UMKHL strategic risk management and concession lifecycle.",
  },
  {
    group: "BOARD" as const,
    name: "Dr. Aruna Karki",
    designation: "Independent Director & Environmental Governance",
    badge: "ESG",
    photoUrl: "/images/team/aruna.jpg",
    bio: "Ph.D. in Alpine Hydrology & Riparian Ecology. Policy advisor to the Ministry of Forests and Environment. Directs the Environmental Impact Assessment (EIA) compliance, fish-ladder hydraulics, and strict 10% statutory environmental flow protocol.",
  },
  {
    group: "MANAGEMENT" as const,
    name: "Sunita Baral, CFA",
    designation: "Managing Director & Chief Financial Officer",
    badge: "CFO",
    photoUrl: "/images/team/sunita.jpg",
    bio: "Chartered Financial Analyst and prominent infrastructure debt architect. Formerly Senior Energy Portfolio Director at Nabil Capital. Structured and concluded the NPR 6.75B banking consortium loan facility for the Mewa Khola hydro development.",
  },
  {
    group: "TECHNICAL" as const,
    name: "Er. Bikram Thapa",
    designation: "Project Director (Civil & Subterranean Works)",
    badge: "Resident",
    photoUrl: "/images/team/bikram.jpg",
    bio: "B.E. Civil (Pulchowk Campus), Fellow in Himalayan Subterranean Tunneling. Oversees 14+ km of active tunnel heading and desander excavation. Stationed full-time at the Taplejung Base Camp commanding civil execution crews.",
  },
];
