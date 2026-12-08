// ============================================================================
// PUSAT DATA KONTEN & ASET PORTOFOLIO (1:1 DARI WEBSITE REFERENSI)
// Seluruh teks, foto, logo, proyek, sertifikat, penghargaan, galeri 3D,
// sosial media, dan komentar awal ada di file ini agar mudah Anda ubah sendiri.
// ============================================================================

export interface TimelineItem {
  id: string;
  organization: string;
  role: string;
  period: string;
  location: string;
  type: string;
  logoUrl?: string;
  initials: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  imageUrl: string;
  techStack: string[];
  liveUrl: string;
  repoUrl: string;
}

export interface MediaCardItem {
  id: string;
  title: string;
  issuer: string;
  year: string;
  imageUrl: string;
}

export interface Gallery3DCardItem {
  id: string;
  caption: string;
  imageUrl: string;
  x: number;
  y: number;
  rotateZ: number;
  initialZ: number;
}

export interface SocialLinkItem {
  id: string;
  title: string;
  handle: string;
  url: string;
  iconUrl: string;
  iconClass: string;
  darkBox?: boolean;
}

export interface GuestbookComment {
  id: string;
  name: string;
  content: string;
  profile_image_url: string | null;
  is_pinned?: boolean;
  created_at: string;
  displayDate?: string;
}

// ============================================================================
// 1. HERO / HOME LAYERS (#Home)
// ============================================================================
export const HERO_LAYERS = {
  // Layer 1 (z-0): Langit & Bulan (pure GPU WebP texture — bebas CPU re-rasterization SVG)
  skyAndMoonImage: "/assets/hero/sky-moon.webp",

  // Layer 2 (z-10): Gunung Bersalju
  mountainImage: "/assets/hero/mountain.webp",

  // Layer 4A (z-30 bawah): Bukit / Tebing Pijakan (sudah dipisahkan dari orang!)
  groundRidgeImage: "/assets/hero/ground-ridge.webp",

  // Layer 4B (z-30 atas): FOTO ORANG DI TENGAH — Cukup ganti file ini untuk mengganti orangnya!
  personImage: "/assets/hero/aku-home.webp",

  // Posisi & ukuran foto orang pada kanvas hero (ubah objectFit ke "contain" jika memakai foto cutout baru)
  personPlacement: {
    leftPercent: 33.8,
    topPercent: 10.4,
    widthPercent: 34.2,
    heightPercent: 51.0,
    objectFit: "contain" as "contain" | "cover" | "fill",
  },

  // Layer 6 (z-40): Bingkai Pepohonan Hutan (pure GPU WebP — zoom 4.4x murni di VRAM GPU)
  forestFrameImage: "/assets/hero/forest-frame.webp",
};

// ============================================================================
// 2. PROFILE & ABOUT ME (#About)
// ============================================================================
export const PROFILE_DATA = {
  name: "Syahrul Mubarok",
  nameLine1: "Syahrul",
  nameLine2: "Mubarok",
  brandName: "Arul™",
  heroTopLine: "WELCOME TO MY",
  heroBottomLine: "PORTOFOLIO",
  greeting: "Hi, I'm",
  bio: "Sebagai mahasiswa Fakultas Teknologi Informasi Institut Widya Pratama, Aku berfokus pada pengembangan teknologi yang tidak hanya fungsional, tetapi juga menghadirkan pengalaman digital yang menarik dan berdampak.",
  cvUrl:
    "",
  // Foto profil utama & foto reveal kedua saat kursor diarahkan (efek senter)
  profileImageUrl: "/aku.png",
  profileRevealImageUrl: "/aku-spiderman.webp",
  // Foto aktivitas di bagian bawah kartu Find Me (#Contact)
  eventActivityImageUrl: "/photo-2.jpg",
};

// ============================================================================
// 3. EDUCATION & EXPERIENCE TIMELINES (#About)
// ============================================================================
export const EDUCATION_LIST: TimelineItem[] = [
  {
    id: "edu-1",
    organization: "Institut Widya Pratama",
    role: "Information Systems",
    period: "2025 – Present",
    location: "Faculty of Information Technology (SI)",
    type: "Undergraduate",
    logoUrl: "/iwima.jpg",
    initials: "UB",
  },
  {
    id: "edu-2",
    organization: "SMKN MUHAMMADIYAH BLIGO",
    role: "Teknik Komputer dan Jaringan",
    period: "2022 – 2025",
    location: "Vocational High School",
    type: "TKJ",
    logoUrl: "/bligo.png",
    initials: "SW",
  },
];

export const EXPERIENCE_LIST: TimelineItem[] = [
  // {
  //   id: "exp-1",
  //   organization: "Google Indonesia",
  //   role: "Google Student Ambassador",
  //   period: "2026",
  //   location: "Universitas Brawijaya",
  //   type: "Ambassador",
  //   logoUrl: "/uploads/exp-gsa.jpg",
  //   initials: "GI",
  // },
  // {
  //   id: "exp-2",
  //   organization:
  //     "Google Developer Groups (GDGs) on Campus Brawijaya University",
  //   role: "Member",
  //   period: "2025-2026",
  //   location: "Universitas Brawijaya",
  //   type: "Community",
  //   logoUrl: "/uploads/exp-gdgoc.png",
  //   initials: "GD",
  // },
  // {
  //   id: "exp-3",
  //   organization: "Hology 9.0",
  //   role: "Staff Technology | UI/UX Designer",
  //   period: "2026",
  //   location: "FILKOM UB",
  //   type: "Committee",
  //   logoUrl: "/uploads/exp-hology.png",
  //   initials: "H9",
  // },
  // {
  //   id: "exp-4",
  //   organization: "Faculty of Computer Science (FILKOM) UB",
  //   role: "Teaching Assistant : Basic Programming of Java",
  //   period: "2026",
  //   location: "FILKOM UB",
  //   type: "Academic",
  //   logoUrl: "/uploads/exp-filkom.jpg",
  //   initials: "FK",
  // },
  {
    id: "exp-1",
    organization: "Mixue Ice Cream & Tea",
    role: "Store Crew",
    period: "2025",
    location: "Pekalongan",
    type: "Full-Time",
    logoUrl: "/uploads/mixue.png",
    initials: "RI",
  },
  {
    id: "exp-2",
    organization: "Sekolah Islam AL Azhar Pekalongan",
    role: "Digital Content & IT Support",
    period: "2024",
    location: "Pekalongan",
    type: "Internship",
    logoUrl: "/uploads/alazhar.png",
    initials: "SB",
  },
  {
    id: "exp-3",
    organization: "CV Cahaya Media Informatika",
    role: "Back-End Developer",
    period: "2024",
    location: "Pekalongan",
    type: "Internship",
    logoUrl: "/uploads/cmi.png",
    initials: "CP",
  },
];

// ============================================================================
// 4. PROJECTS, CERTIFICATES, & AWARDS (#Portofolio-Gallery & 3D Glass Folders)
// ============================================================================
export const PROJECTS_LIST: ProjectItem[] = [
  {
    id: "proj-1",
    slug: "data dummy",
    title: "data dummy",
    description:
      "lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, quod.",
    imageUrl: "/uploads/.jpg",
    techStack: ["React", "Tailwind CSS", "UI/UX Design", "Framer Motion"],
    liveUrl: "",
    repoUrl: "",
  },
  // {
  //   id: "proj-2",
  //   slug: "rujukcepat-website",
  //   title: "RujukCepat Website",
  //   description:
  //     "RujukCepat merupakan sebuah ekosistem digital terintegrasi yang menghubungkan masyarakat, rumah sakit, dan apotek dalam satu sistem terpadu untuk mempercepat akses informasi dan proses rujukan medis.",
  //   imageUrl: "/uploads/proj-rujukcepat.png",
  //   techStack: ["Next.js", "TypeScript", "Tailwind CSS", "Maps Integration"],
  //   liveUrl:
  //     "https://ekawahyu-portofolio.vercel.app/project/rujukcepat-website",
  //   repoUrl: "https://github.com/ekawahyu-project",
  // },
  // {
  //   id: "proj-3",
  //   slug: "risetin",
  //   title: "RisetIn",
  //   description:
  //     "RisetIn adalah platform digital berbasis AI yang mempercepat proses hilirisasi penelitian dengan menghubungkan mahasiswa, industri, dan pemerintah melalui Research Marketplace, AI Matchmaking, dan ruang kolaborasi dalam satu ekosistem.",
  //   imageUrl: "/uploads/proj-risetin.png",
  //   techStack: ["React", "AI Matchmaking", "Tailwind CSS", "UI/UX"],
  //   liveUrl: "https://ekawahyu-portofolio.vercel.app/project/risetin",
  //   repoUrl: "https://github.com/ekawahyu-project",
  // },
  // {
  //   id: "proj-4",
  //   slug: "luma-apps",
  //   title: "Luma APPS",
  //   description:
  //     "Aplikasi personal assistant yang membantu mahasiswa mengelola kehidupan kampus secara menyeluruh melalui integrasi pengelolaan keuangan, akademik, aktivitas organisasi, dan kesehatan mental dalam satu platform.",
  //   imageUrl: "/uploads/proj-luma.png",
  //   techStack: ["Mobile UI/UX", "Figma", "Product Design"],
  //   liveUrl: "https://ekawahyu-portofolio.vercel.app/project/luma-apps",
  //   repoUrl: "https://github.com/ekawahyu-project",
  // },
  // {
  //   id: "proj-5",
  //   slug: "oceancart",
  //   title: "OceanCart",
  //   description:
  //     "OceanCart adalah marketplace Hasil Laut Berbasis Mobile yang Menghubungkan Nelayan dan Pembeli secara Langsung dengan Edukasi Konsumsi Laut Berkelanjutan",
  //   imageUrl: "/uploads/proj-oceancart.png",
  //   techStack: ["Mobile App", "UI/UX Design", "E-Commerce"],
  //   liveUrl: "https://ekawahyu-portofolio.vercel.app/project/oceancart",
  //   repoUrl: "https://github.com/ekawahyu-project",
  // },
  // {
  //   id: "proj-6",
  //   slug: "meetra",
  //   title: "MEETRA",
  //   description:
  //     "Aplikasi LMS (Learning Management System) Berbasis Voice Recognition yang Menghadirkan Pembelajaran Inklusif, Interaktif, dan Terintegrasi",
  //   imageUrl: "/uploads/proj-meetra.png",
  //   techStack: ["Voice Recognition", "EdTech", "UI/UX Design"],
  //   liveUrl: "https://ekawahyu-portofolio.vercel.app/project/meetra",
  //   repoUrl: "https://github.com/ekawahyu-project",
  // },
];

export const CERTIFICATES_LIST: MediaCardItem[] = [
  {
    id: "cert-1",
    title: "Internship Certificate — IT & Social Media",
    issuer: "Sekolah Islam AL Azhar Pekalongan",
    year: "2024",
    imageUrl: "/uploads/sertif-alazhar.jpg",
  },
  {
    id: "cert-2",
    title: "Internship Certificate — Back-End Developer",
    issuer: "CV Cahaya Media Informatika",
    year: "2024",
    imageUrl: "/uploads/sertif-cmi.jpg",
  },
  // {
  //   id: "cert-3",
  //   title: "Certificate of Completion",
  //   issuer: "Developer Program",
  //   year: "2025",
  //   imageUrl: "/uploads/cert-13-061803.png",
  // },
  // {
  //   id: "cert-4",
  //   title: "Certificate of Competency",
  //   issuer: "IT Certification",
  //   year: "2025",
  //   imageUrl: "/uploads/cert-12-061646.png",
  // },
  // {
  //   id: "cert-5",
  //   title: "Certificate of Participation",
  //   issuer: "Tech Event",
  //   year: "2025",
  //   imageUrl: "/uploads/cert-11-061435.png",
  // },
  // {
  //   id: "cert-6",
  //   title: "Certificate of Recognition",
  //   issuer: "Academic & Community",
  //   year: "2025",
  //   imageUrl: "/uploads/cert-10-061109.png",
  // },
];

export const AWARDS_LIST: MediaCardItem[] = [
  {
    id: "award-1",
    title: "data dummy",
    issuer: "data dummy",
    year: "data dummy",
    imageUrl: "/uploads/.jpeg",
  },
  // {
  //   id: "award-2",
  //   title: "UI/UX Competition Award",
  //   issuer: "Raion / FILKOM UB",
  //   year: "2026",
  //   imageUrl: "/uploads/cert-8-rauiux.jpg",
  // },
  // {
  //   id: "award-3",
  //   title: "Finalist Award",
  //   issuer: "National Competition",
  //   year: "2025",
  //   imageUrl: "/uploads/cert-7-finalis.jpg",
  // },
  // {
  //   id: "award-4",
  //   title: "Bronze Medal Achievement",
  //   issuer: "Innovation Competition",
  //   year: "2025",
  //   imageUrl: "/uploads/cert-6-bronze.jpg",
  // },
  // {
  //   id: "award-5",
  //   title: "Favorite Poster Award",
  //   issuer: "Exhibition & Competition",
  //   year: "2025",
  //   imageUrl: "/uploads/cert-5-favposter.jpg",
  // },
];

// ============================================================================
// 5. 3D PERSPECTIVE FLY-THROUGH GALLERY (#Gallery — 9 Foto Asli)
// ============================================================================
export const GALLERY_3D_CARDS: Gallery3DCardItem[] = [
  {
    id: "gal-9",
    caption: "Gallery photo 9",
    imageUrl: "/uploads/photo-9.jpg",
    x: 156.24,
    y: 0,
    rotateZ: 3,
    initialZ: -805,
  },
  {
    id: "gal-8",
    caption: "Gallery photo 8",
    imageUrl: "/uploads/photo-8.jpg",
    x: -148.1,
    y: 165.05,
    rotateZ: -5,
    initialZ: -945,
  },
  {
    id: "gal-7",
    caption: "Gallery photo 7",
    imageUrl: "/uploads/photo-7.jpg",
    x: 21.4,
    y: -180.79,
    rotateZ: 7,
    initialZ: -1081,
  },
  {
    id: "gal-6",
    caption: "Gallery photo 6",
    imageUrl: "/uploads/photo-6.jpg",
    x: 95.11,
    y: 193.82,
    rotateZ: -9,
    initialZ: -1215,
  },
  {
    id: "gal-5",
    caption: "Gallery photo 5",
    imageUrl: "/uploads/photo-5.jpg",
    x: -197.83,
    y: -31.51,
    rotateZ: 11,
    initialZ: -1345,
  },
  {
    id: "gal-4",
    caption: "Gallery photo 4",
    imageUrl: "/uploads/photo-4.jpg",
    x: 207.07,
    y: -131.26,
    rotateZ: -3,
    initialZ: -1475,
  },
  {
    id: "gal-3",
    caption: "Gallery photo 3",
    imageUrl: "/uploads/photo-3.jpg",
    x: -40.44,
    y: 175.3,
    rotateZ: 5,
    initialZ: -1605,
  },
  {
    id: "gal-2",
    caption: "Gallery photo 2",
    imageUrl: "/uploads/photo-2.jpg",
    x: -92.76,
    y: -216.7,
    rotateZ: -7,
    initialZ: -1735,
  },
  {
    id: "gal-1",
    caption: "Gallery photo 1",
    imageUrl: "/uploads/photo-1.jpg",
    x: 230.71,
    y: 62.07,
    rotateZ: 9,
    initialZ: -1865,
  },
];

// ============================================================================
// 6. SOCIAL MEDIA & GUESTBOOK COMMENTS (#Contact)
// ============================================================================
export const SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: "linkedin",
    title: "Let's Connect",
    handle: "on LinkedIn",
    url: "https://www.linkedin.com/in/syahrul-mubarok-5b9766357?utm_source=share_via&utm_content=profile",
    iconUrl: "/linkedin-logo-linkedin-icon-transparent-free-png.webp",
    iconClass:
      "w-full h-full object-contain transition-transform duration-300 scale-[1.7] group-hover:scale-[1.85]",
  },
  {
    id: "instagram",
    title: "Instagram",
    handle: "@hi.arul9",
    url: "https://www.instagram.com/hi.arul9",
    iconUrl: "/Instagram_icon.webp",
    iconClass:
      "w-full h-full object-contain transition-transform duration-300 group-hover:scale-105",
  },
  {
    id: "github",
    title: "GitHub",
    handle: "@rullzyc",
    url: "https://github.com/rullzyc",
    iconUrl: "/github.png",
    iconClass:
      "w-full h-full object-contain transition-transform duration-300 group-hover:scale-105",
  },
  {
    id: "tiktok",
    title: "TikTok",
    handle: "@hiyasha_",
    url: "https://tiktok.com/@hiyasha_",
    iconUrl: "/tiktok.svg",
    iconClass:
      "w-full h-full object-contain transition-transform duration-300 group-hover:scale-105",
    darkBox: true,
  },
];

export const INITIAL_COMMENTS: GuestbookComment[] = [
  // {
  //   id: "c-1",
  //   name: "Jawa",
  //   content: "D4wggg",
  //   profile_image_url: null,
  //   created_at: "2026-12-08T01:00:00.000Z",
  //   displayDate: "9h ago",
  // },
  // {
  //   id: "c-2",
  //   name: "anonim",
  //   content: "gacor",
  //   profile_image_url: null,
  //   created_at: "2026-12-07T13:00:00.000Z",
  //   displayDate: "21h ago",
  // },
  // {
  //   id: "c-3",
  //   name: "sapa aja",
  //   content: "keren bang tutornya dong",
  //   profile_image_url: null,
  //   created_at: "2026-12-07T11:00:00.000Z",
  //   displayDate: "23h ago",
  // },
  // {
  //   id: "c-4",
  //   name: "dzaki",
  //   content: "izin jadiin referensi bang",
  //   profile_image_url: null,
  //   created_at: "2026-12-06T10:00:00.000Z",
  //   displayDate: "2d ago",
  // },
  // {
  //   id: "c-5",
  //   name: "daus",
  //   content: "keren dan mantap",
  //   profile_image_url: null,
  //   created_at: "2026-12-05T10:00:00.000Z",
  //   displayDate: "3d ago",
  // },
  // {
  //   id: "c-6",
  //   name: "hayy",
  //   content: "kreeeenn banggg",
  //   profile_image_url: null,
  //   created_at: "2026-12-04T10:00:00.000Z",
  //   displayDate: "4d ago",
  // },
  // {
  //   id: "c-7",
  //   name: "hai",
  //   content: "keren banget bg, izin ya bang untuk jadiin referensi portoku",
  //   profile_image_url: null,
  //   created_at: "2026-12-03T10:00:00.000Z",
  //   displayDate: "5d ago",
  // },
  // {
  //   id: "c-8",
  //   name: "pp",
  //   content: "info tutor bg",
  //   profile_image_url: null,
  //   created_at: "2026-12-03T08:00:00.000Z",
  //   displayDate: "5d ago",
  // },
  // {
  //   id: "c-9",
  //   name: "disah",
  //   content: "kece bang tutor",
  //   profile_image_url: null,
  //   created_at: "2026-11-30T10:00:00.000Z",
  //   displayDate: "Nov 30, 2026",
  // },
  // {
  //   id: "c-10",
  //   name: "oy",
  //   content: "kerenggg bangeyyyy bang aku nge fans salam dari peserta gdg",
  //   profile_image_url: null,
  //   created_at: "2026-11-29T12:00:00.000Z",
  //   displayDate: "Nov 29, 2026",
  // },
  // {
  //   id: "c-11",
  //   name: "kuceng mimut",
  //   content:
  //     "kerennn bangetttt bangett kaaa, ko bisa ada orang sekeren inii",
  //   profile_image_url: null,
  //   created_at: "2026-11-29T09:00:00.000Z",
  //   displayDate: "Nov 29, 2026",
  // },
  // {
  //   id: "c-12",
  //   name: "Walid",
  //   content:
  //     'Gokil, Keren banget sumpah. webnya mudah di pahamin,enak di liat. gua ga bisa berkata kata "kek Wah keren banget ini portofolio"',
  //   profile_image_url: null,
  //   created_at: "2026-11-10T09:00:00.000Z",
  //   displayDate: "Nov 10, 2026",
  // },
];
