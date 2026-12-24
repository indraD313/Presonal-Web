/* Semua konten web ada di sini. Tambah / ubah / hapus, lalu refresh. */

const LINKS = [
  { name: "VGen", url: "https://vgen.co/avar1s_" },
  { name: "YouTube", url: "https://www.youtube.com/@avarismv" },
  { name: "X", url: "https://x.com/avar1s_" },
  { name: "Instagram", url: "https://www.instagram.com/avar1s_/" },
];

/* id    = kode video YouTube; thumbnail lokal: assets/works/<id>.webp
           (kalau filenya tidak ada, otomatis pakai thumbnail dari YouTube)
   hero  = urutan tampil di jendela hero (1-6)
   focus = titik fokus gambar saat di-crop di jendela hero */
/* klip bergerak: taruh video pendek tanpa suara di assets/clips/<id>.mp4, lalu tambahkan clip: true
   di karyanya, misalnya { id: "w735Z0Wacrk", title: "Dying Wish", by: "Solukie", clip: true } */
const WORKS = [
  { id: "w735Z0Wacrk", title: "Dying Wish", by: "Solukie", clip: true },
  { id: "IDw4d1dIBt8", title: "See Sea", by: "Atlan & Léo", hero: 2, focus: "34% 40%", clip: true },
  { id: "Z54zp43-0U0", title: "月夜のワルツ", by: "Rin Nekozaki", hero: 4, focus: "46% 40%", clip: true },
  { id: "rS0XVcMZgIA", title: "Empty Hour", by: "Kofeynaya Nocturne", clip: true },
  { id: "eOPbXE4a11k", title: "メリクリ", by: "Maudy Sukaiga", hero: 5, focus: "50% 40%", clip: true },
  { id: "QG-5BqhkshU", title: "One Last Sunrise", by: "Kofeynaya Nocturne", hero: 3, focus: "84% 40%", clip: true },
  { id: "EhFlqGC_4Bw", title: "Daidaidaidaidaikirai", by: "Saku Kurata & Thalita Sylvaine", clip: true },
  { id: "hYA0lrBWSAE", title: "Beyond the Way", by: "MAHA5", clip: true },
  { id: "P0du8LVP0E4", title: "「ひとりで生きられそう」って", by: "DanGo!", hero: 1, focus: "50% 30%", clip: true },
  { id: "SOYVnvJXcq4", title: "Rawr Rawr", by: "LittleDinoYanYan", hero: 6, focus: "48% 40%", clip: true },
  { id: "k9MvehQMVBQ", title: "Escape Bunny Moon Shot", by: "Amanda Calamity", clip: true },
  { id: "zHF3WXdTMp0", title: "I'm Glad You're Evil Too", by: "Kibawoo", clip: true },
];

/* tampilan Commissions: "baru" | "lama" (model sebelumnya, tetap disimpan) */
const COMMISSIONS = "baru";

/* status: "Open" | "Waitlist" | "Closed" */
const V = "https://vgen.co/avar1s_/service/";
const SERVICES = [
  {
    name: "Music Video",
    status: "Waitlist",
    items: [
      {
        name: "Tier 1", price: "$45",
        specs: [
          ["Style", "Motion graphics, text animation, simple effects"],
          ["Length", "2 min, then $10/min"],
          ["Delivery", "4 weeks, rush +50%"],
          ["Extra", "Free thumbnail"],
        ],
        img: "assets/works/eOPbXE4a11k.webp", watch: "eOPbXE4a11k",
        url: V + "music-video-tier-1/29f904d9-a829-46c6-b175-4ba70c615182",
      },
      {
        name: "Tier 2", price: "$65",
        specs: [
          ["Style", "Motion graphics, text animation, simple effects"],
          ["Length", "2 min, then $15/min"],
          ["Delivery", "4 weeks, rush +50%"],
          ["Extra", "Free thumbnail"],
        ],
        img: "assets/works/k9MvehQMVBQ.webp", watch: "k9MvehQMVBQ",
        url: V + "music-video-tier-2/33b034df-f85d-416a-b364-70f063592cc5",
      },
      {
        name: "Tier 3", price: "$105",
        specs: [
          ["Style", "Complex animation and text, more elements"],
          ["Length", "2 min, then $15/min"],
          ["Delivery", "4 weeks, rush +50%"],
          ["Extra", "High resolution, free thumbnail"],
        ],
        img: "assets/works/rS0XVcMZgIA.webp", watch: "rS0XVcMZgIA",
        url: V + "music-video-tier-3/6ceb2859-c164-49bc-a9c8-4020dfce1856",
      },
    ],
  },
  {
    name: "Debut PV",
    status: "Waitlist",
    items: [
      {
        name: "Tier 1", price: "$35",
        specs: [
          ["Style", "Simple text animation, movement and effects"],
          ["Delivery", "4–6 weeks"],
          ["File", "MP4"],
        ],
        img: "assets/services/9rkqUxIHr5s.webp", watch: "9rkqUxIHr5s",
        url: V + "debut-pv-tier-1/04efe5b4-2b80-431c-8b12-598232a7d4ba",
      },
      {
        name: "Tier 2", price: "$50",
        specs: [
          ["Style", "Complex animation, advanced text, more elements"],
          ["Delivery", "4–6 weeks"],
          ["File", "MP4"],
        ],
        img: "assets/services/zeacq110xtA.webp", watch: "zeacq110xtA",
        url: V + "debut-pv-tier-2/a25d3c44-c2c1-4ec3-9da5-3f6b8bbedbad",
      },
    ],
  },
];
