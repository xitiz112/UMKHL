--
-- PostgreSQL database dump
--

\restrict 60JNpCaFGvVFd0Rc9r7eBoxB2xz7dMt7D2DfsOMOIKRw2cukPVtTjdPJbTbUkZk

-- Dumped from database version 14.19 (Homebrew)
-- Dumped by pg_dump version 14.19 (Homebrew)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: Album; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."Album" (id, title, slug, description, "coverUrl", "dateLabel", "order", published, "createdAt") FROM stdin;
cmwhcvmlv000uyaghnzeikoj7	Construction site	construction-site	Headworks, tunnel and powerhouse construction on the Mewa Khola.	/images/site3.jpg		0	t	2026-11-15 04:50:00.883
\.


--
-- Data for Name: User; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."User" (id, name, email, "passwordHash", role, active, "createdAt", "updatedAt") FROM stdin;
cmwhcvml90000yaghyrc2iio6	Site Admin	admin@umkhl.com	$2b$12$S9nsN7xxW9AMxVVC7.qlXe2SMdhbe9o8kVtyckcHIi1pJqfrqIdJy	SUPER_ADMIN	t	2026-11-15 04:50:00.862	2026-11-15 04:50:00.862
\.


--
-- Data for Name: AuditLog; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."AuditLog" (id, "userId", action, entity, "entityId", "createdAt") FROM stdin;
cmwmc5d9i0002ya62txg3lsy7	cmwhcvml90000yaghyrc2iio6	created	Milestone	cmwmc5d9a0000ya621w9ui91h	2026-11-18 16:28:26.598
cmwmc5d9p0004ya62feht6dgl	cmwhcvml90000yaghyrc2iio6	updated	Milestone	cmwmc5d9a0000ya621w9ui91h	2026-11-18 16:28:26.605
cmwmc5d9q0006ya626ktqhqcz	cmwhcvml90000yaghyrc2iio6	deleted	Milestone	cmwmc5d9a0000ya621w9ui91h	2026-11-18 16:28:26.607
cmwmc5dan0009ya62faombewl	cmwhcvml90000yaghyrc2iio6	created	Stat	cmwmc5dam0007ya62xm9erwed	2026-11-18 16:28:26.639
cmwmc5dao000bya62we7nrv9t	cmwhcvml90000yaghyrc2iio6	deleted	Stat	cmwmc5dam0007ya62xm9erwed	2026-11-18 16:28:26.641
cmwmc5dar000eya627nx5estc	cmwhcvml90000yaghyrc2iio6	created	SalientFeature	cmwmc5daq000cya624jgm8vgz	2026-11-18 16:28:26.643
cmwmc5das000gya62q8qcmaj1	cmwhcvml90000yaghyrc2iio6	updated	SalientFeature	cmwmc5daq000cya624jgm8vgz	2026-11-18 16:28:26.644
cmwmc5dat000iya62ahc08zz8	cmwhcvml90000yaghyrc2iio6	deleted	SalientFeature	cmwmc5daq000cya624jgm8vgz	2026-11-18 16:28:26.645
cmwmc5dav000lya62n1lbjhp9	cmwhcvml90000yaghyrc2iio6	created	KeyFeature	cmwmc5dau000jya62x4gz4kvj	2026-11-18 16:28:26.647
cmwmc5daw000nya62s35m0blq	cmwhcvml90000yaghyrc2iio6	deleted	KeyFeature	cmwmc5dau000jya62x4gz4kvj	2026-11-18 16:28:26.648
cmwmc5daz000qya62bxukfjm4	cmwhcvml90000yaghyrc2iio6	created	TeamMember	cmwmc5day000oya62v9135sfs	2026-11-18 16:28:26.651
cmwmc5db0000sya62twaef1yc	cmwhcvml90000yaghyrc2iio6	updated	TeamMember	cmwmc5day000oya62v9135sfs	2026-11-18 16:28:26.653
cmwmc5db1000uya62nie6tdbw	cmwhcvml90000yaghyrc2iio6	deleted	TeamMember	cmwmc5day000oya62v9135sfs	2026-11-18 16:28:26.654
cmwmc5db4000xya62s1s0wmmj	cmwhcvml90000yaghyrc2iio6	created	Partner	cmwmc5db3000vya629qrsx3m9	2026-11-18 16:28:26.656
cmwmc5db5000zya62gok9u9is	cmwhcvml90000yaghyrc2iio6	deleted	Partner	cmwmc5db3000vya629qrsx3m9	2026-11-18 16:28:26.657
cmwmc5db80011ya62dnx1oef0	cmwhcvml90000yaghyrc2iio6	updated	Page	cmwhcvmle0001yaghqdq4w5wn	2026-11-18 16:28:26.66
cmwmc5dba0014ya625d1xlds6	cmwhcvml90000yaghyrc2iio6	created	Category	cmwmc5dba0012ya622z8mlyq4	2026-11-18 16:28:26.663
cmwmc5dbe0018ya6291gjrcgn	cmwhcvml90000yaghyrc2iio6	created	Post	cmwmc5dbd0016ya62ck0m2fmz	2026-11-18 16:28:26.667
cmwmc5dbf001aya62il4ksb7u	cmwhcvml90000yaghyrc2iio6	deleted	Category	cmwmc5dba0012ya622z8mlyq4	2026-11-18 16:28:26.668
cmwmc5dbh001cya62c74osg8l	cmwhcvml90000yaghyrc2iio6	deleted	Post	cmwmc5dbd0016ya62ck0m2fmz	2026-11-18 16:28:26.669
cmwmc5dbj001gya62rehteqpb	cmwhcvml90000yaghyrc2iio6	created	Post	cmwmc5dbi001eya62e9veblky	2026-11-18 16:28:26.671
cmwmc5dbl001kya62trhrljxl	cmwhcvml90000yaghyrc2iio6	created	Post	cmwmc5dbk001iya625rlci5xi	2026-11-18 16:28:26.673
cmwmc5dbn001oya62b1sop8y7	cmwhcvml90000yaghyrc2iio6	created	Post	cmwmc5dbm001mya62xfxxv0eh	2026-11-18 16:28:26.675
cmwmc5dbx001qya62j1xbpsmd	cmwhcvml90000yaghyrc2iio6	updated	Post	cmwmc5dbk001iya625rlci5xi	2026-11-18 16:28:26.685
cmwmc5dbx001sya62gbbzxoep	cmwhcvml90000yaghyrc2iio6	deleted	Post	cmwmc5dbi001eya62e9veblky	2026-11-18 16:28:26.686
cmwmc5dby001uya62k3f57xet	cmwhcvml90000yaghyrc2iio6	deleted	Post	cmwmc5dbk001iya625rlci5xi	2026-11-18 16:28:26.687
cmwmc5dbz001wya62yft8yzza	cmwhcvml90000yaghyrc2iio6	deleted	Post	cmwmc5dbm001mya62xfxxv0eh	2026-11-18 16:28:26.688
cmwmc5dc2001zya625x09vmsv	cmwhcvml90000yaghyrc2iio6	created	Album	cmwmc5dc1001xya62rnbjw9y3	2026-11-18 16:28:26.69
cmwmc5dc50023ya622lgj87hk	cmwhcvml90000yaghyrc2iio6	added media to	Album	cmwmc5dc1001xya62rnbjw9y3	2026-11-18 16:28:26.694
cmwmc5dc80025ya62340kd7s4	cmwhcvml90000yaghyrc2iio6	updated media in	Album	cmwmc5dc1001xya62rnbjw9y3	2026-11-18 16:28:26.697
cmwmc5dca0027ya62bufl8my0	cmwhcvml90000yaghyrc2iio6	deleted	Album	cmwmc5dc1001xya62rnbjw9y3	2026-11-18 16:28:26.698
cmwmc7ada0002yafrxm0499el	cmwhcvml90000yaghyrc2iio6	created	Milestone	cmwmc7ad30000yafr5s2a1ori	2026-11-18 16:29:56.159
cmwmc7adg0004yafrbyww92vg	cmwhcvml90000yaghyrc2iio6	updated	Milestone	cmwmc7ad30000yafr5s2a1ori	2026-11-18 16:29:56.164
cmwmc7adh0006yafrphvpthu5	cmwhcvml90000yaghyrc2iio6	deleted	Milestone	cmwmc7ad30000yafr5s2a1ori	2026-11-18 16:29:56.166
cmwmc7aec0009yafrpb1sth4l	cmwhcvml90000yaghyrc2iio6	created	Stat	cmwmc7aeb0007yafrstnvnwpk	2026-11-18 16:29:56.197
cmwmc7aee000byafr5yy0tabu	cmwhcvml90000yaghyrc2iio6	deleted	Stat	cmwmc7aeb0007yafrstnvnwpk	2026-11-18 16:29:56.198
cmwmc7aeh000eyafr09fpoumz	cmwhcvml90000yaghyrc2iio6	created	SalientFeature	cmwmc7aeg000cyafrhc7b7oxi	2026-11-18 16:29:56.201
cmwmc7aei000gyafrrl6zg4ji	cmwhcvml90000yaghyrc2iio6	updated	SalientFeature	cmwmc7aeg000cyafrhc7b7oxi	2026-11-18 16:29:56.203
cmwmc7aej000iyafrqdtss8ev	cmwhcvml90000yaghyrc2iio6	deleted	SalientFeature	cmwmc7aeg000cyafrhc7b7oxi	2026-11-18 16:29:56.204
cmwmc7ael000lyafrtc1634tx	cmwhcvml90000yaghyrc2iio6	created	KeyFeature	cmwmc7ael000jyafrakpvfa6z	2026-11-18 16:29:56.206
cmwmc7aem000nyafrac2101ee	cmwhcvml90000yaghyrc2iio6	deleted	KeyFeature	cmwmc7ael000jyafrakpvfa6z	2026-11-18 16:29:56.207
cmwmc7aep000qyafrybccfkc4	cmwhcvml90000yaghyrc2iio6	created	TeamMember	cmwmc7aeo000oyafr6zrvtouj	2026-11-18 16:29:56.209
cmwmc7aer000syafra3nyza21	cmwhcvml90000yaghyrc2iio6	updated	TeamMember	cmwmc7aeo000oyafr6zrvtouj	2026-11-18 16:29:56.211
cmwmc7aes000uyafrgu7ae5pc	cmwhcvml90000yaghyrc2iio6	deleted	TeamMember	cmwmc7aeo000oyafr6zrvtouj	2026-11-18 16:29:56.212
cmwmc7aeu000xyafrhxp62344	cmwhcvml90000yaghyrc2iio6	created	Partner	cmwmc7aet000vyafr1qu9t0gf	2026-11-18 16:29:56.214
cmwmc7aev000zyafr1sd900t0	cmwhcvml90000yaghyrc2iio6	deleted	Partner	cmwmc7aet000vyafr1qu9t0gf	2026-11-18 16:29:56.215
cmwmc7aez0011yafrrfhvz3dj	cmwhcvml90000yaghyrc2iio6	updated	Page	cmwhcvmle0001yaghqdq4w5wn	2026-11-18 16:29:56.219
cmwmc7af10014yafr3jx1fb7d	cmwhcvml90000yaghyrc2iio6	created	Category	cmwmc7af00012yafra9e3ji8q	2026-11-18 16:29:56.221
cmwmc7af40018yafr65bpr5kg	cmwhcvml90000yaghyrc2iio6	created	Post	cmwmc7af30016yafrhzn8har7	2026-11-18 16:29:56.225
cmwmc7af6001ayafrgyrmv6ay	cmwhcvml90000yaghyrc2iio6	deleted	Category	cmwmc7af00012yafra9e3ji8q	2026-11-18 16:29:56.226
cmwmc7af7001cyafrzq6u88c7	cmwhcvml90000yaghyrc2iio6	deleted	Post	cmwmc7af30016yafrhzn8har7	2026-11-18 16:29:56.228
cmwmc7afa001gyafr328k0l1w	cmwhcvml90000yaghyrc2iio6	created	Post	cmwmc7af9001eyafr2gpawwmt	2026-11-18 16:29:56.23
cmwmc7afc001kyafrf79qfq7w	cmwhcvml90000yaghyrc2iio6	created	Post	cmwmc7afb001iyafruz580wgk	2026-11-18 16:29:56.232
cmwmc7afe001oyafrd4adal21	cmwhcvml90000yaghyrc2iio6	created	Post	cmwmc7afd001myafrcmb1goey	2026-11-18 16:29:56.234
cmwmc7afn001qyafrh836re5f	cmwhcvml90000yaghyrc2iio6	updated	Post	cmwmc7afb001iyafruz580wgk	2026-11-18 16:29:56.244
cmwmc7afo001syafr8hx8g9l1	cmwhcvml90000yaghyrc2iio6	deleted	Post	cmwmc7af9001eyafr2gpawwmt	2026-11-18 16:29:56.245
cmwmc7afp001uyafrdeywlpj5	cmwhcvml90000yaghyrc2iio6	deleted	Post	cmwmc7afb001iyafruz580wgk	2026-11-18 16:29:56.246
cmwmc7afq001wyafr258ablsz	cmwhcvml90000yaghyrc2iio6	deleted	Post	cmwmc7afd001myafrcmb1goey	2026-11-18 16:29:56.246
cmwmc7aft001zyafrx170r4ya	cmwhcvml90000yaghyrc2iio6	created	Album	cmwmc7afs001xyafr8he0gbee	2026-11-18 16:29:56.249
cmwmc7afx0023yafrgjxlpvus	cmwhcvml90000yaghyrc2iio6	added media to	Album	cmwmc7afs001xyafr8he0gbee	2026-11-18 16:29:56.253
cmwmc7ag00025yafrsacqf4yj	cmwhcvml90000yaghyrc2iio6	updated media in	Album	cmwmc7afs001xyafr8he0gbee	2026-11-18 16:29:56.257
cmwmc7ag20027yafrooypcsdv	cmwhcvml90000yaghyrc2iio6	deleted	Album	cmwmc7afs001xyafr8he0gbee	2026-11-18 16:29:56.258
\.


--
-- Data for Name: Category; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."Category" (id, name, slug) FROM stdin;
cmwhcvmlp000oyaghwn8kdhmd	News	news
cmwhcvmlq000pyaghphvwackv	Notice	notice
cmwhcvmlr000qyagh3rs2sqzs	Press Release	press-release
cmwhcvmlr000ryagh899g5eyl	CSR	csr
cmwhl0z34000lya5du3p9cou6	Regulatory	regulatory
cmwhl0z35000mya5d4svx4fa7	Governance	governance
cmwhl0z37000nya5dpqdv8zc2	Environment & CSR	environment-csr
\.


--
-- Data for Name: ContactMessage; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."ContactMessage" (id, name, email, phone, subject, message, "isRead", "isArchived", ip, "createdAt") FROM stdin;
\.


--
-- Data for Name: Document; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."Document" (id, title, category, "fileUrl", "fileSize", "mimeType", "publishedAt") FROM stdin;
\.


--
-- Data for Name: KeyFeature; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."KeyFeature" (id, title, description, icon, "order") FROM stdin;
cmwhl0z2y0004ya5dqcbyyv5y	50.0 MW Output	Twin 25 MW vertical Pelton turbines operating under 198.8 m gross head.	zap	0
cmwhl0z2y0005ya5dlpmrfo2u	132 kV Intertie	18.5 km double-circuit transmission direct to Dhungesanghu Substation.	cable	1
cmwhl0z2y0006ya5d53p864br	Run-of-River (RoR)	Eco-conscious diversion preserving aquatic lifecycle and riverbed ecology.	droplets	2
\.


--
-- Data for Name: Media; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."Media" (id, "albumId", type, url, caption, "order") FROM stdin;
cmwhcvmlv000vyaghebnswra4	cmwhcvmlv000uyaghnzeikoj7	IMAGE	/images/site3.jpg	Desander and headworks beside the Mewa Khola	0
cmwhcvmlv000wyagh8eul6af5	cmwhcvmlv000uyaghnzeikoj7	IMAGE	/images/tunnel.jpg	Inside the headrace tunnel	1
cmwhcvmlv000xyaghfknmu3ni	cmwhcvmlv000uyaghnzeikoj7	IMAGE	/images/site4.jpg	Headworks structure under construction	2
cmwhcvmlv000yyaghsv71bts2	cmwhcvmlv000uyaghnzeikoj7	IMAGE	/images/river.jpg	The Mewa Khola at the headworks	3
cmwhcvmlv000zyagh94fut5fl	cmwhcvmlv000uyaghnzeikoj7	IMAGE	/images/site1.jpg	Powerhouse area works	4
cmwhcvmlv0010yagh6uxzyyna	cmwhcvmlv000uyaghnzeikoj7	IMAGE	/images/site2.jpg	Reinforcement and formwork	5
cmwhcvmlv0011yaghm93djrbx	cmwhcvmlv000uyaghnzeikoj7	IMAGE	/images/mountains.jpg	Forested hills above the project site	6
\.


--
-- Data for Name: Milestone; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."Milestone" (id, title, "dateLabel", status, description, "order", gate, "gateDetail", metric) FROM stdin;
cmwhl0z300007ya5dyft601ct	LiDAR & Feasibility	Q2 2021	COMPLETED	Discharge modeling & 3D terrain scan cleared by DoED.	0	Feasibility Gate	DPR Clearance	100% Valid
cmwhl0z300008ya5dv7j8n5sm	NEA PPA Execution	Q4 2022	COMPLETED	Power Purchase Agreement signed at posted tariff band.	1	Statutory PPA	30-Year Agreement	Take-or-Pay
cmwhl0z300009ya5d35ft9grx	Financial Closure	Q1 2023	COMPLETED	Consortium financing lead: Citizens Bank & Nepal SBI.	2	Debt Syndicate	Disbursement Active	70:30 D/E
cmwhl0z30000aya5d3bvhbwbo	River Diversion	Q4 2023	COMPLETED	Mewa Khola flow channeled via concrete conduit.	3	River Diversion	Dry Pit Achieved	Bypass Live
cmwhl0z30000bya5dpn9xuaxf	Tunnel Breakthrough	Target: Q3 2025	IN_PROGRESS	Final 770 m rock heading daylighting Adit-1 to Adit-2.	4	Adits 3 & 2 Convergence	Dual Shield Rig	770 m Left
cmwhl0z30000cya5dcvn886o3	Synchronized COD	Target: Q4 2025	UPCOMING	50 MW full wet commissioning onto 132 kV national grid.	5	Commissioning Gate	National Grid Sync	Commercial Op
\.


--
-- Data for Name: Page; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."Page" (id, slug, title, content, "seoTitle", "seoDescription", "updatedAt") FROM stdin;
cmwhcvmli0002yaghmckp4i6f	vision	Vision	To be a trusted developer of clean, renewable hydropower that strengthens Nepal's energy security and benefits local communities.	\N	\N	2026-11-15 04:50:00.871
cmwhcvmlj0003yaghan8y3p73	mission	Mission	To build and operate the Mewa Khola Hydroelectric Project safely, responsibly and efficiently, delivering reliable clean energy to the national grid and lasting value to shareholders and the people of Taplejung.	\N	\N	2026-11-15 04:50:00.872
cmwhcvmlk0004yagh9y57awcp	project	Project Overview	The Mewa Khola Hydroelectric Project is a **run-of-river** scheme on the Mewa Khola in Taplejung district, eastern Nepal. Water is diverted at the headworks, conveyed through a headrace tunnel and dropped through a gross head of **198.78 m** to the powerhouse, generating up to **50 MW** with a design discharge of **33.0 m³/s**.\n\nPower is evacuated to the national grid through a **132 kV transmission line**.	\N	\N	2026-11-15 04:50:00.872
cmwhcvmll0005yagh81buw4h8	privacy-policy	Privacy Policy	This website is operated by UMKHL Pvt. Ltd.\n\n## Information we collect\nWhen you use our contact form we collect the details you provide (name, email, phone number and message). We use them only to respond to your enquiry.\n\n## Cookies\nThis website uses only cookies that are strictly necessary for it to function.\n\n## Your rights\nYou can ask us to access, correct or delete your personal data by emailing contact@umkhl.com.\n\n_Please review this policy with your legal advisor before publishing._	\N	\N	2026-11-15 04:50:00.873
cmwhcvmll0006yaghef6u51c1	terms	Terms of Use	By using this website you agree to these terms.\n\n## Content\nInformation on this website is provided for general information about UMKHL Pvt. Ltd. and the Mewa Khola Hydroelectric Project. While we aim to keep it accurate and up to date, we make no warranties about its completeness or accuracy.\n\n## Intellectual property\nAll content, including text, photographs and logos, is the property of UMKHL Pvt. Ltd. unless stated otherwise.\n\n_Please review these terms with your legal advisor before publishing._	\N	\N	2026-11-15 04:50:00.874
cmwhcvmle0001yaghqdq4w5wn	about	About Us	**United Mewa Khola Hydropower Limited (UMKHL)** is developing the **50 MW Mewa Khola Hydroelectric Project (MeKHP)**, a run-of-river scheme engineered using a design discharge of 33.0 m³/sec and gross head of 198.78 m.\n\nThe project is geographically situated in the rugged Taplejung district of Koshi Province (formerly Mechi zone, Eastern Development Region) of Nepal. This strategic mountain district borders the Tibet Autonomous Region of China to the north, India's Sikkim state to the east, Sankhuwasabha in the west, and Panchthar and Tehrathum districts in the south.	\N	\N	2026-11-18 16:29:56.218
\.


--
-- Data for Name: Partner; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."Partner" (id, name, type, "shortName", role, description, tag, "logoUrl", website, "order", active) FROM stdin;
cmwhl0z32000dya5dn13l1dum	Citizens Bank	BANK		Lead Arranger			\N	\N	0	t
cmwhl0z32000eya5dx9q2l1m8	Nepal SBI Bank	BANK		Consortium Member			\N	\N	1	t
cmwhl0z32000fya5ddnix11qk	Sanima Bank	BANK		Consortium Member			\N	\N	2	t
cmwhl0z32000gya5dp333zh4n	Himalayan Bank	BANK		Consortium Member			\N	\N	3	t
cmwhl0z32000hya5djj3gxwp0	Machhapuchchhre Bank	BANK		Consortium Member			\N	\N	4	t
cmwhl0z32000iya5duwpkvh0t	Tundi Construction Ltd.	CONTRACTOR	TRC		Lead Main Civil Works Contractor • Headrace Tunnel & Powerhouse Cavern	Civil Contract: Active	\N	\N	5	t
cmwhl0z32000jya5d8av9xsyu	South Asian Infrastructure	CONTRACTOR	SAI		Hydro-Mechanical & Penstock Piping Erection Specialists	HM Contract: Active	\N	\N	6	t
cmwhl0z32000kya5d5q02zmru	TSC Power Systems	CONTRACTOR	TSC		Electro-Mechanical Equipment & 132 kV Switchyard Integration	EM Contract: Active	\N	\N	7	t
\.


--
-- Data for Name: Post; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."Post" (id, title, slug, excerpt, content, "coverUrl", status, "publishedAt", "seoTitle", "seoDescription", "categoryId", "authorId", "createdAt", "updatedAt") FROM stdin;
cmwhcvmlt000tyagh3afaz4lr	Welcome to the new UMKHL website	welcome-to-the-new-umkhl-website	Our redesigned website brings together project information, news, notices and documents about the Mewa Khola Hydroelectric Project.	We're pleased to launch the new UMKHL website.\n\nHere you'll find an overview of the **50 MW Mewa Khola Hydroelectric Project**, its salient features, photos from the project site, and the latest news and notices.\n\nFor enquiries, please use our [contact page](/contact).	/images/river.jpg	PUBLISHED	2026-11-15 04:50:00.881	\N	\N	cmwhcvmlp000oyaghwn8kdhmd	\N	2026-11-15 04:50:00.882	2026-11-15 04:50:00.882
cmwhl0z3b000pya5dovl7cn4v	Headrace Tunnel Excavation Crosses 4.0 km Milestone at Adit-1 Face	headrace-tunnel-excavation-crosses-4-km-milestone	UMKHL engineering team reports breakthrough progress through high-strength metamorphic rock formations with zero reportable safety lost-time incidents.	UMKHL engineering team reports breakthrough progress through high-strength metamorphic rock formations with zero reportable safety lost-time incidents.	\N	PUBLISHED	2024-08-25 04:15:00	\N	\N	cmwhl0z34000lya5du3p9cou6	\N	2026-11-15 08:38:07.271	2026-11-15 08:38:07.271
cmwhl0z3d000rya5dysb2wm63	Annual General Meeting (AGM) Notice for Shareholders & Institutional Investors	annual-general-meeting-notice	Board of Directors convenes the annual general body meeting to review audited balance sheets, physical progress audits, and capital budget approvals.	Board of Directors convenes the annual general body meeting to review audited balance sheets, physical progress audits, and capital budget approvals.	\N	PUBLISHED	2024-07-24 04:15:00	\N	\N	cmwhl0z35000mya5d4svx4fa7	\N	2026-11-15 08:38:07.274	2026-11-15 08:38:07.274
cmwhl0z3f000tya5dhtfqng30	Afforestation Campaign in Meringden & Maiwakhola Basin Successfully Planted	afforestation-campaign-meringden-maiwakhola	Over 25,000 native Himalayan saplings planted across riparian buffer corridors in compliance with Nepal Ministry of Forests EIA guidelines.	Over 25,000 native Himalayan saplings planted across riparian buffer corridors in compliance with Nepal Ministry of Forests EIA guidelines.	\N	PUBLISHED	2024-07-17 04:15:00	\N	\N	cmwhl0z37000nya5dpqdv8zc2	\N	2026-11-15 08:38:07.275	2026-11-15 08:38:07.275
\.


--
-- Data for Name: SalientFeature; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."SalientFeature" (id, "group", parameter, value, unit, highlight, "order") FROM stdin;
cmwhcvmlo000byaghmenx2abd	General	Project name	Mewa Khola Hydroelectric Project (MeKHP)		f	0
cmwhcvmlo000cyaghwot0xmlt	General	Project type	Run-of-river (RoR)		t	1
cmwhcvmlo000dyagh4upmhruf	General	River	Mewa Khola		f	2
cmwhcvmlo000eyaghr84fs0q8	Location	District	Taplejung		t	3
cmwhcvmlo000fyagh0l68ys91	Location	Province	Koshi Province (formerly Province 1)		f	4
cmwhcvmlo000gyaghc1p5vbn1	Hydrology	Design discharge	33.0	m³/s	f	5
cmwhcvmlo000hyaghj2psu4oz	Generation	Installed capacity	50	MW	t	6
cmwhcvmlo000iyagh4yoni5go	Generation	Gross head	198.78	m	f	7
cmwhcvmlo000jyaghk9b4q2yu	Transmission	Transmission line voltage	132	kV	t	8
\.


--
-- Data for Name: SiteSetting; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."SiteSetting" (key, value, "updatedAt") FROM stdin;
\.


--
-- Data for Name: Stat; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."Stat" (id, label, value, unit, icon, "order", description) FROM stdin;
cmwhcvmln0007yagh4dn46qtv	Installed capacity	50	MW	zap	10	
cmwhl0z2r0000ya5dxcrs81fm	Annual Energy	285.4	GWh	zap	0	Contracted annual generation injected into the Nepal Electricity Authority Integrated Grid.
cmwhcvmln0008yagh3s5dusy0	Gross head	198.78	m	mountain	11	
cmwhl0z2u0001ya5dvjff47i8	Headrace Tunnel	4,820	m	route	1	Modified horseshoe low-pressure rock tunnel driven through high-strength gneiss strata.
cmwhcvmln0009yagh4ws8l4sz	Design discharge	33.0	m³/s	droplets	12	
cmwhl0z2v0002ya5dwf3ox0zc	Turbine Type	2 × Pelton		sliders	2	Vertical axis 6-nozzle high-efficiency impulse runners manufactured to withstand sand abrasion.
cmwhcvmln000ayaghysw0qd4k	Transmission line	132	kV	cable	13	
cmwhl0z2w0003ya5dywe2tker	Transmission	18.5	km	plug	3	Double-circuit 132 kV transmission corridor linking the powerhouse to Dhungesanghu Hub.
\.


--
-- Data for Name: TeamMember; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."TeamMember" (id, name, designation, "group", "photoUrl", bio, "order", active, badge) FROM stdin;
cmwhzt5do0000yafefxtdwdse	Er. Rajeshwar Shrestha	Executive Chairman & Principal Hydraulic Architect	BOARD	/images/team/rajeshwar.jpg	M.Sc. Hydraulic Structures (IIT Roorkee). Former Chief Engineer at Nepal Electricity Authority with 28+ years steering mega RoR hydro projects across Koshi and Gandaki basins. Leads UMKHL strategic risk management and concession lifecycle.	0	t	Chair
cmwhzt5do0001yafewk9rbfoi	Dr. Aruna Karki	Independent Director & Environmental Governance	BOARD	/images/team/aruna.jpg	Ph.D. in Alpine Hydrology & Riparian Ecology. Policy advisor to the Ministry of Forests and Environment. Directs the Environmental Impact Assessment (EIA) compliance, fish-ladder hydraulics, and strict 10% statutory environmental flow protocol.	1	t	ESG
cmwhzt5do0002yafexok4pspz	Sunita Baral, CFA	Managing Director & Chief Financial Officer	MANAGEMENT	/images/team/sunita.jpg	Chartered Financial Analyst and prominent infrastructure debt architect. Formerly Senior Energy Portfolio Director at Nabil Capital. Structured and concluded the NPR 6.75B banking consortium loan facility for the Mewa Khola hydro development.	2	t	CFO
cmwhzt5do0003yafe90awvstt	Er. Bikram Thapa	Project Director (Civil & Subterranean Works)	TECHNICAL	/images/team/bikram.jpg	B.E. Civil (Pulchowk Campus), Fellow in Himalayan Subterranean Tunneling. Oversees 14+ km of active tunnel heading and desander excavation. Stationed full-time at the Taplejung Base Camp commanding civil execution crews.	3	t	Resident
\.


--
-- PostgreSQL database dump complete
--

\unrestrict 60JNpCaFGvVFd0Rc9r7eBoxB2xz7dMt7D2DfsOMOIKRw2cukPVtTjdPJbTbUkZk

