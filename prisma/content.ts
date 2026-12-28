/* Home page content taken from the approved home page design (Nov 2026).
 * Figures, partner names, milestones and news items come from that design and should be
 * verified by UMKHL before launch. Everything here is editable in the admin panel. */

export const ABOUT_V2 = `**United Mewa Khola Hydropower Limited (UMKHL)** is developing the **50 MW Mewa Khola Hydroelectric Project (MeKHP)**, a run-of-river scheme engineered using a design discharge of 30.48 m³/s and a gross head of 206.60 m.

The project is geographically situated in the rugged Taplejung district of Koshi Province (formerly Mechi zone, Eastern Development Region) of Nepal. This strategic mountain district borders the Tibet Autonomous Region of China to the north, India's Sikkim state to the east, Sankhuwasabha in the west, and Panchthar and Tehrathum districts in the south.`;

export const HOME_STATS = [
  { label: "Annual Energy", value: "285.4", unit: "GWh", icon: "zap", description: "Contracted annual generation injected into the Nepal Electricity Authority Integrated Grid." },
  { label: "Headrace Tunnel", value: "4,793", unit: "m", icon: "route", description: "Inverted-D tunnel, 5 m wide and 5 m high, supported with shotcrete and concrete lining according to rock class." },
  { label: "Turbine Type", value: "3 × Francis", unit: "", icon: "sliders", description: "Vertical-axis Francis turbines running at 600 rpm, each rated 17.2 MW on 10 m³/s of water." },
  { label: "Transmission", value: "8", unit: "km", icon: "plug", description: "About 8 km of single-circuit 132 kV line from the powerhouse switchyard to NEA's Dhungesanghu substation." },
];

export const KEY_FEATURES = [
  { title: "50 MW from three units", icon: "zap", description: "Three vertical-axis Francis turbines of 17.2 MW each, working under a 206.6 m gross head (193.25 m net)." },
  { title: "132 kV to the grid", icon: "cable", description: "About 8 km of single-circuit 132 kV line to NEA's Dhungesanghu substation." },
  { title: "Run-of-river", icon: "droplets", description: "A 6 m weir diverts up to 30.48 m³/s. At least 1.07 m³/s always stays in the river as compensation flow." },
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
  { type: "CONTRACTOR", name: "South Asian Infrastructure Pvt. Ltd.", shortName: "SAI", role: "", description: "Lot 1 • Headrace tunnel and surge shaft", tag: "Civil works, 900 days from April 2021" },
  { type: "CONTRACTOR", name: "Ramechhap Sherpa Construction Pvt. Ltd.", shortName: "RSC", role: "", description: "Lot 2 • Headworks", tag: "Civil works, 720 days from February 2022" },
  { type: "CONTRACTOR", name: "Himalayan Construction", shortName: "HC", role: "", description: "Lot 3 • Penstock and powerhouse", tag: "Civil works, 660 days from February 2022" },
  { type: "CONTRACTOR", name: "Troyer SpA, Italy & Troyer Hydro Pvt. Ltd., India", shortName: "Troyer", role: "", description: "Lot 4 • Electromechanical works", tag: "607 days from August 2022" },
  { type: "CONTRACTOR", name: "Dawn Hydromechanical Works Pvt. Ltd.", shortName: "Dawn", role: "", description: "Lot 5 • Hydromechanical works", tag: "447 days from January 2023" },
  { type: "CONTRACTOR", name: "Pabitra Engineering Concern Pvt. Ltd.", shortName: "PEC", role: "", description: "Lot 6 • Transmission line", tag: "390 days from February 2023" },
  { type: "CONTRACTOR", name: "Underground Space Engineering Pvt. Ltd.", shortName: "USE", role: "", description: "The Engineer • Construction and management supervision consultant for all six lots", tag: "" },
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
    photoUrl: "https://f0ezsjw4wzaawgxf.public.blob.vercel-storage.com/images/team/rajeshwar.jpg",
    bio: "M.Sc. Hydraulic Structures (IIT Roorkee). Former Chief Engineer at Nepal Electricity Authority with 28+ years steering mega RoR hydro projects across Koshi and Gandaki basins. Leads UMKHL strategic risk management and concession lifecycle.",
  },
  {
    group: "BOARD" as const,
    name: "Dr. Aruna Karki",
    designation: "Independent Director & Environmental Governance",
    badge: "ESG",
    photoUrl: "https://f0ezsjw4wzaawgxf.public.blob.vercel-storage.com/images/team/aruna.jpg",
    bio: "Ph.D. in Alpine Hydrology & Riparian Ecology. Policy advisor to the Ministry of Forests and Environment. Directs the Environmental Impact Assessment (EIA) compliance, fish-ladder hydraulics, and strict 10% statutory environmental flow protocol.",
  },
  {
    group: "MANAGEMENT" as const,
    name: "Sunita Baral, CFA",
    designation: "Managing Director & Chief Financial Officer",
    badge: "CFO",
    photoUrl: "https://f0ezsjw4wzaawgxf.public.blob.vercel-storage.com/images/team/sunita.jpg",
    bio: "Chartered Financial Analyst and prominent infrastructure debt architect. Formerly Senior Energy Portfolio Director at Nabil Capital. Structured and concluded the NPR 6.75B banking consortium loan facility for the Mewa Khola hydro development.",
  },
  {
    group: "TECHNICAL" as const,
    name: "Er. Bikram Thapa",
    designation: "Project Director (Civil & Subterranean Works)",
    badge: "Resident",
    photoUrl: "https://f0ezsjw4wzaawgxf.public.blob.vercel-storage.com/images/team/bikram.jpg",
    bio: "B.E. Civil (Pulchowk Campus), Fellow in Himalayan Subterranean Tunneling. Oversees 14+ km of active tunnel heading and desander excavation. Stationed full-time at the Taplejung Base Camp commanding civil execution crews.",
  },
];
