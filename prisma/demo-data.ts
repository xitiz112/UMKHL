/**
 * Demo data for testing the UI of every table.
 *
 *   npm run demo:seed    # removes old demo rows, then inserts a fresh set
 *   npm run demo:clean   # removes all demo rows
 *
 * Every demo row has an id starting with "demo_", so cleaning never touches real content.
 * Runs against the database in DATABASE_URL.
 */
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { PrismaClient, type Prisma } from "@prisma/client";

const prisma = new PrismaClient();
const DEMO = { startsWith: "demo_" };
const day = 86_400_000;
const ago = (days: number) => new Date(Date.now() - days * day);
const IMAGES = ["https://f0ezsjw4wzaawgxf.public.blob.vercel-storage.com/images/powerhouse-penstock.jpg", "https://f0ezsjw4wzaawgxf.public.blob.vercel-storage.com/images/switchyard-construction.jpg", "https://f0ezsjw4wzaawgxf.public.blob.vercel-storage.com/images/settling-basin.jpg", "https://f0ezsjw4wzaawgxf.public.blob.vercel-storage.com/images/headworks-aerial.jpg", "https://f0ezsjw4wzaawgxf.public.blob.vercel-storage.com/images/tunnel-inspection.jpg", "https://f0ezsjw4wzaawgxf.public.blob.vercel-storage.com/images/tailrace-outlet.jpg", "https://f0ezsjw4wzaawgxf.public.blob.vercel-storage.com/images/headworks-valley.jpg", "https://f0ezsjw4wzaawgxf.public.blob.vercel-storage.com/images/switchyard-dusk.jpg"];
const pick = <T,>(list: T[], i: number) => list[i % list.length];

async function clean() {
  // Children before parents (Media before Album, Post before Category/User).
  const counts = {
    auditLogs: (await prisma.auditLog.deleteMany({ where: { id: DEMO } })).count,
    contactMessages: (await prisma.contactMessage.deleteMany({ where: { id: DEMO } })).count,
    media: (await prisma.media.deleteMany({ where: { id: DEMO } })).count,
    albums: (await prisma.album.deleteMany({ where: { id: DEMO } })).count,
    documents: (await prisma.document.deleteMany({ where: { id: DEMO } })).count,
    posts: (await prisma.post.deleteMany({ where: { id: DEMO } })).count,
    categories: (await prisma.category.deleteMany({ where: { id: DEMO } })).count,
    teamMembers: (await prisma.teamMember.deleteMany({ where: { id: DEMO } })).count,
    partners: (await prisma.partner.deleteMany({ where: { id: DEMO } })).count,
    milestones: (await prisma.milestone.deleteMany({ where: { id: DEMO } })).count,
    salientFeatures: (await prisma.salientFeature.deleteMany({ where: { id: DEMO } })).count,
    keyFeatures: (await prisma.keyFeature.deleteMany({ where: { id: DEMO } })).count,
    stats: (await prisma.stat.deleteMany({ where: { id: DEMO } })).count,
    users: (await prisma.user.deleteMany({ where: { id: DEMO } })).count,
  };
  return counts;
}

async function seed() {
  const removed = await clean();
  const oldTotal = Object.values(removed).reduce((a, b) => a + b, 0);
  if (oldTotal) console.log(`Removed ${oldTotal} old demo rows.`);

  /* ── Users: an inactive editor (random password, cannot log in) for the Users screen ── */
  await prisma.user.create({
    data: { id: "demo_user_editor", name: "Demo Editor", email: "editor.demo@example.com", role: "EDITOR", active: false, passwordHash: await bcrypt.hash(randomBytes(24).toString("hex"), 10) },
  });

  /* ── Project data ── */
  await prisma.stat.createMany({
    data: [
      { id: "demo_stat_1", label: "Households Powered", value: "85,000", unit: "homes", description: "Estimated households supplied from annual generation.", icon: "plug", order: 100 },
      { id: "demo_stat_2", label: "Local Employment", value: "640", unit: "jobs", description: "Peak construction workforce hired from Taplejung district.", icon: "mountain", order: 101 },
      { id: "demo_stat_3", label: "Carbon Offset", value: "142,000", unit: "tCO₂/yr", description: "Equivalent emissions avoided compared with diesel generation.", icon: "leaf", order: 102 },
    ],
  });

  await prisma.keyFeature.createMany({
    data: [
      { id: "demo_kf_1", title: "Desanding Basin", description: "Twin-chamber basin removes sediment above 0.2 mm before water enters the headrace tunnel.", icon: "droplets", order: 100 },
      { id: "demo_kf_2", title: "Surge Shaft", description: "Restricted-orifice surge shaft absorbs pressure transients during load rejection.", icon: "gauge", order: 101 },
    ],
  });

  const salient: [string, string, string, string, boolean][] = [
    ["Hydrology", "Catchment Area", "312", "km²", false],
    ["Hydrology", "Mean Annual Flow", "18.6", "m³/s", false],
    ["Hydrology", "Design Flood (1 in 1000 yr)", "1,240", "m³/s", false],
    ["Headworks", "Weir Type", "Concrete gravity, free overflow", "", false],
    ["Headworks", "Weir Crest Length", "42", "m", false],
    ["Waterways", "Headrace Tunnel Length", "4,820", "m", true],
    ["Waterways", "Penstock Diameter (internal)", "2.4", "m", false],
    ["Powerhouse", "Turbine Type", "Pelton, vertical axis", "", false],
    ["Powerhouse", "Number of Units", "3", "", false],
    ["Powerhouse", "Rated Speed", "600", "rpm", false],
  ];
  await prisma.salientFeature.createMany({
    data: salient.map(([group, parameter, value, unit, highlight], i) => ({ id: `demo_sf_${i + 1}`, group, parameter, value, unit, highlight, order: 100 + i })),
  });

  await prisma.milestone.createMany({
    data: [
      { id: "demo_ms_1", title: "Penstock Erection", dateLabel: "Q3 2025", gate: "Steel Works", gateDetail: "Pipe Installation", metric: "62% Laid", status: "IN_PROGRESS", description: "Erection of the surface penstock from the valve house to the powerhouse.", order: 100 },
      { id: "demo_ms_2", title: "Transmission Line Stringing", dateLabel: "Q1 2026", gate: "Grid Link", gateDetail: "132 kV Line", metric: "Pending", status: "UPCOMING", description: null, order: 101 },
    ],
  });

  /* ── Organisation ── */
  const team: { name: string; designation: string; group: "BOARD" | "MANAGEMENT" | "TECHNICAL"; badge: string | null; photo: string | null; bio: string | null }[] = [
    { name: "Mr. Hari Prasad Adhikari", designation: "Independent Director", group: "BOARD", badge: null, photo: null, bio: "Former banker with 25 years in project finance across South Asia." },
    { name: "Ms. Kamala Gurung", designation: "Director, Public Shareholders' Representative", group: "BOARD", badge: "Public", photo: null, bio: null },
    { name: "Er. Suman Rai", designation: "Chief Executive Officer", group: "MANAGEMENT", badge: "CEO", photo: null, bio: "Leads project delivery, stakeholder relations and the company's growth strategy. Previously managed two run-of-river projects in Koshi Province from feasibility to commissioning." },
    { name: "Ms. Pratima Shrestha", designation: "Company Secretary & Legal Officer", group: "MANAGEMENT", badge: null, photo: null, bio: null },
    { name: "Er. Dipesh Limbu", designation: "Tunnel Engineer", group: "TECHNICAL", badge: null, photo: null, bio: "Supervises drill-and-blast excavation at Adit-2." },
    { name: "Er. Anjali Tamang", designation: "Electro-Mechanical Engineer", group: "TECHNICAL", badge: null, photo: null, bio: null },
    { name: "Mr. Ram Bahadur Thapa", designation: "Site Safety Officer (inactive record)", group: "TECHNICAL", badge: null, photo: null, bio: "Hidden from the website, to test the active toggle." },
  ];
  await prisma.teamMember.createMany({
    data: team.map((m, i) => ({ id: `demo_team_${i + 1}`, name: m.name, designation: m.designation, group: m.group, badge: m.badge, photoUrl: m.photo, bio: m.bio, order: 100 + i, active: i !== team.length - 1 })),
  });

  await prisma.partner.createMany({
    data: [
      { id: "demo_partner_1", name: "Himalayan Development Bank", type: "BANK", role: "Consortium Member", description: "", tag: "", website: "https://example.com", order: 100, active: true },
      { id: "demo_partner_2", name: "Everest Infrastructure Finance Ltd.", type: "BANK", role: "Co-Arranger", description: "", tag: "", website: null, order: 101, active: true },
      { id: "demo_partner_3", name: "Koshi Electro-Mechanical Works Pvt. Ltd.", type: "CONTRACTOR", shortName: "KEM", role: "Transmission & Switchyard", description: "Design, supply and erection of the 132 kV switchyard and transmission line.", tag: "TL Contract: Mobilising", order: 102, active: true },
      { id: "demo_partner_4", name: "Archived Consulting Partner (inactive)", type: "CONTRACTOR", shortName: "ACP", role: "Feasibility Consultant", description: "Hidden from the website, to test the active toggle.", tag: "Contract: Closed", order: 103, active: false },
    ],
  });

  /* ── News ── */
  await prisma.category.create({ data: { id: "demo_cat_tenders", name: "Tenders", slug: "tenders" } });
  const cats = Object.fromEntries((await prisma.category.findMany()).map((c) => [c.slug, c.id]));
  const author = await prisma.user.findFirst({ where: { role: "SUPER_ADMIN", NOT: { id: DEMO } } });

  type DemoPost = { title: string; cat: string | null; status: "DRAFT" | "PUBLISHED" | "SCHEDULED"; days: number | null; cover: boolean; excerpt: string };
  const posts: DemoPost[] = [
    { title: "Adit-2 Excavation Reaches 1,200 m Ahead of Schedule", cat: "news", status: "PUBLISHED", days: 3, cover: true, excerpt: "Drill-and-blast crews at Adit-2 have completed 1,200 m of headrace excavation, two weeks ahead of the revised programme." },
    { title: "Notice of Book Closure for the 12th Annual General Meeting", cat: "notice", status: "PUBLISHED", days: 6, cover: false, excerpt: "The share register will remain closed for the purpose of the AGM. Shareholders on record by the closure date are eligible to attend." },
    { title: "UMKHL Signs Grid Connection Agreement with Nepal Electricity Authority for the 132 kV Dhungesaghu Substation Bay Extension", cat: "press-release", status: "PUBLISHED", days: 10, cover: true, excerpt: "A long headline to test how titles wrap on cards, in the article header and in search results across screen sizes." },
    { title: "Free Health Camp Serves 450 Residents in Meringden", cat: "csr", status: "PUBLISHED", days: 14, cover: true, excerpt: "In partnership with the district health office, the camp offered general check-ups, eye screening and free medicines." },
    { title: "Invitation for Bids: Supply of Hydro-Mechanical Gates", cat: "tenders", status: "PUBLISHED", days: 18, cover: false, excerpt: "Sealed bids are invited from eligible suppliers for the design, fabrication and supply of radial and vertical-lift gates." },
    { title: "Quarterly Environmental Monitoring Report Submitted to DoED", cat: "environment-csr", status: "PUBLISHED", days: 25, cover: true, excerpt: "Water quality, minimum environmental flow and dust levels remained within the limits set in the approved EIA." },
    { title: "Board Approves Revised Project Cost and Financing Plan", cat: "governance", status: "PUBLISHED", days: 33, cover: false, excerpt: "" },
    { title: "Monsoon Preparedness Drill Conducted at Headworks Site", cat: "news", status: "PUBLISHED", days: 41, cover: true, excerpt: "Crews rehearsed river diversion closure and evacuation procedures ahead of the monsoon season." },
    { title: "Public Hearing Held on Transmission Line Route", cat: "regulatory", status: "PUBLISHED", days: 52, cover: false, excerpt: "Residents of three wards raised questions about right-of-way compensation and tower locations." },
    { title: "Scholarship Programme Awards 30 Students from Project-Affected Families", cat: "csr", status: "PUBLISHED", days: 64, cover: true, excerpt: "The scholarships cover tuition and materials for students in grades 9 to 12 at local public schools." },
    { title: "Uncategorised Update: Site Office Phone Lines Restored", cat: null, status: "PUBLISHED", days: 70, cover: false, excerpt: "A post without a category, to test cards and filters that expect one." },
    { title: "Powerhouse Crane Commissioning", cat: "news", status: "PUBLISHED", days: 85, cover: true, excerpt: "The 80-tonne EOT crane passed its load test and is ready for turbine installation." },
    { title: "[Draft] Annual Report Highlights", cat: "news", status: "DRAFT", days: null, cover: false, excerpt: "A draft post: visible in the admin only." },
    { title: "[Scheduled] Turbine Runner Delivery Expected Next Month", cat: "news", status: "SCHEDULED", days: -20, cover: true, excerpt: "A scheduled post with a future date: hidden from the website until then." },
  ];
  const body = (p: DemoPost) =>
    `${p.excerpt || "This is demo content for testing the article layout."}\n\n## Background\n\nThe Mewa Khola Hydroelectric Project is a 50 MW run-of-river scheme in Taplejung district. This article is **demo content** used to test headings, lists, links and long paragraphs.\n\n- Item one with some detail\n- Item two with a [link to the project page](/project)\n- Item three\n\n### Next steps\n\nProgress will be reported in the next quarterly update. ${"Additional sentence to make this paragraph longer for layout testing. ".repeat(4)}`;
  const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
  const postRows: Prisma.PostCreateManyInput[] = posts.map((p, i) => ({
    id: `demo_post_${String(i + 1).padStart(2, "0")}`,
    title: p.title,
    slug: `demo-${slugify(p.title)}`,
    excerpt: p.excerpt,
    content: body(p),
    coverUrl: p.cover ? pick(IMAGES, i) : null,
    status: p.status,
    publishedAt: p.days === null ? null : ago(p.days),
    categoryId: p.cat ? (cats[p.cat] ?? null) : null,
    authorId: author?.id ?? null,
  }));
  await prisma.post.createMany({ data: postRows });

  /* ── Gallery ── */
  await prisma.album.createMany({
    data: [
      { id: "demo_album_1", title: "Headrace Tunnel Progress", slug: "demo-headrace-tunnel-progress", description: "Excavation and support works inside the headrace tunnel and adits.", coverUrl: "https://f0ezsjw4wzaawgxf.public.blob.vercel-storage.com/images/tunnel-inspection.jpg", dateLabel: "2025", order: 100, published: true },
      { id: "demo_album_2", title: "Community Programmes", slug: "demo-community-programmes", description: "Health camps, scholarships and plantation drives with local communities. Includes a video.", coverUrl: null, dateLabel: "2024–2025", order: 101, published: true },
      { id: "demo_album_3", title: "Empty Album", slug: "demo-empty-album", description: "An album with no items, to test empty states.", coverUrl: null, dateLabel: "", order: 102, published: true },
      { id: "demo_album_4", title: "Unpublished Album", slug: "demo-unpublished-album", description: "Hidden from the website, to test the published toggle.", coverUrl: null, dateLabel: "", order: 103, published: false },
    ],
  });
  const media: Prisma.MediaCreateManyInput[] = [
    ...["https://f0ezsjw4wzaawgxf.public.blob.vercel-storage.com/images/tunnel-inspection.jpg", "https://f0ezsjw4wzaawgxf.public.blob.vercel-storage.com/images/tailrace-outlet.jpg", "https://f0ezsjw4wzaawgxf.public.blob.vercel-storage.com/images/switchyard-construction.jpg", "https://f0ezsjw4wzaawgxf.public.blob.vercel-storage.com/images/headworks-aerial.jpg", "https://f0ezsjw4wzaawgxf.public.blob.vercel-storage.com/images/powerhouse-penstock.jpg"].map((url, i) => ({
      id: `demo_media_1_${i + 1}`, albumId: "demo_album_1", type: "IMAGE" as const, url, caption: i % 2 ? null : `Tunnel works, section ${i + 1}`, order: i,
    })),
    { id: "demo_media_2_1", albumId: "demo_album_2", type: "IMAGE", url: "https://f0ezsjw4wzaawgxf.public.blob.vercel-storage.com/images/switchyard-dusk.jpg", caption: "Plantation drive above Meringden", order: 0 },
    { id: "demo_media_2_2", albumId: "demo_album_2", type: "VIDEO", url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ", caption: "Sample video (demo)", order: 1 },
    { id: "demo_media_2_3", albumId: "demo_album_2", type: "IMAGE", url: "https://f0ezsjw4wzaawgxf.public.blob.vercel-storage.com/images/headworks-valley.jpg", caption: null, order: 2 },
    { id: "demo_media_4_1", albumId: "demo_album_4", type: "IMAGE", url: "https://f0ezsjw4wzaawgxf.public.blob.vercel-storage.com/images/settling-basin.jpg", caption: null, order: 0 },
  ];
  await prisma.media.createMany({ data: media });

  /* ── Downloads ── */
  const docs: [string, string, "report" | "notice", number][] = [
    ["Annual Report 2024/25", "Annual Reports", "report", 12],
    ["Annual Report 2023/24", "Annual Reports", "report", 380],
    ["Notice of 12th Annual General Meeting", "Notices", "notice", 6],
    ["Right Share Issue Prospectus", "Prospectus", "report", 140],
    ["Environmental Monitoring Report Q1 2025", "Environment", "report", 25],
    ["Invitation for Bids: Hydro-Mechanical Gates", "Tenders", "notice", 18],
  ];
  await prisma.document.createMany({
    data: docs.map(([title, category, kind, days], i) => ({
      id: `demo_doc_${i + 1}`, title, category, fileUrl: `/demo/sample-${kind}.pdf`, fileSize: kind === "report" ? 708 : 698, mimeType: "application/pdf", publishedAt: ago(days),
    })),
  });

  /* ── Contact inbox ── */
  const messages: [string, string, string | null, string, string, boolean, boolean, number][] = [
    ["Bishnu Karki", "bishnu.karki@example.com", "+977 9841000001", "Kathmandu Head Office inquiry", "I would like to know when the IPO for local residents will open and how to apply.", false, false, 0.2],
    ["Sarah Thompson", "sarah.t@example.org", null, "Taplejung Site Office inquiry", "I am a researcher studying run-of-river projects in eastern Nepal. Would it be possible to arrange a site visit in March?", false, false, 1],
    ["Nabin Shrestha", "nabin@example.net", "+977 9852000002", "Kathmandu Head Office inquiry", "Please share the vendor registration process for supplying construction materials.", true, false, 3],
    ["Gita Rai", "gita.rai@example.com", "+977 9800000003", "Taplejung Site Office inquiry", "Our ward office would like to discuss road maintenance near the headworks access road. ".repeat(3), true, false, 5],
    ["Long Name Testing Person With Several Middle Names", "very.long.email.address.for.layout.testing@example.com", null, "Kathmandu Head Office inquiry", "A message with a very long name and email address to test table layouts.", false, false, 8],
    ["Old Inquiry", "old@example.com", null, "Kathmandu Head Office inquiry", "This message is archived, to test the archive view.", true, true, 40],
  ];
  await prisma.contactMessage.createMany({
    data: messages.map(([name, email, phone, subject, message, isRead, isArchived, days], i) => ({
      id: `demo_msg_${i + 1}`, name, email, phone, subject, message, isRead, isArchived, ip: "203.0.113." + (10 + i), createdAt: ago(days),
    })),
  });

  /* ── Audit log (dashboard "recent activity") ── */
  const actions: [string, string, string][] = [
    ["created", "Post", "demo_post_01"], ["updated", "Milestone", "demo_ms_1"], ["uploaded", "Document", "demo_doc_1"],
    ["added media to", "Album", "demo_album_1"], ["updated", "Partner", "demo_partner_3"], ["deleted", "Stat", "demo_deleted"],
  ];
  await prisma.auditLog.createMany({
    data: actions.map(([action, entity, entityId], i) => ({ id: `demo_audit_${i + 1}`, userId: author?.id ?? null, action, entity, entityId, createdAt: ago(i * 0.5) })),
  });

  const summary = {
    users: 1, stats: 3, keyFeatures: 2, salientFeatures: salient.length, milestones: 2, teamMembers: team.length, partners: 4,
    categories: 1, posts: posts.length, albums: 4, media: media.length, documents: docs.length, contactMessages: messages.length, auditLogs: actions.length,
  };
  console.log("Inserted demo rows:", summary);
}

const mode = process.argv[2];
(mode === "clean" ? clean().then((c) => console.log("Removed demo rows:", c)) : mode === "seed" ? seed() : Promise.reject(new Error("Usage: tsx prisma/demo-data.ts seed|clean")))
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
