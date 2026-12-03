/* Proyek pilihan dari GitHub.
   Untuk menambah proyek: salin satu blok, ganti isinya.
   media.type: "video" (butuh video + poster), "image" (butuh src), atau "code" (tanpa gambar). */
window.PROJECTS = [
  {
    repo: "reservation-system_Dhiyata-Hotel",
    cat: "web",
    name: "Dhiyata Hotel",
    sub: { id: "Sistem reservasi hotel", en: "Hotel reservation system" },
    desc: {
      id: "Aplikasi web reservasi hotel dengan tiga peran: admin, petugas, dan tamu. Tamu bisa memesan kamar online, petugas mengelola check-in lewat QR dan check-out, admin mengatur kamar, fasilitas, pengguna, serta mencetak laporan reservasi ke PDF.",
      en: "A hotel reservation web app with three roles: admin, front-desk staff, and guest. Guests book rooms online, staff handle QR check-in and check-out, and admins manage rooms, facilities, and users and export reservation reports to PDF."
    },
    stack: ["Laravel 12", "PHP", "Bootstrap 5", "Chart.js", "DomPDF"],
    media: { type: "video", src: "assets/video/hotel.mp4", poster: "assets/img/projects/hotel.webp",
             note: { id: "Rekaman demo", en: "Demo recording" } }
  },
  {
    repo: "FloodWatch---ESP32",
    cat: "iot",
    name: "FloodWatch",
    sub: { id: "Pendeteksi banjir berbasis ESP32", en: "ESP32 flood detector" },
    desc: {
      id: "Sensor ultrasonik di ESP32 mengukur ketinggian air dan mengirim statusnya lewat MQTT ke dashboard web secara real-time. Ada empat level peringatan (aman, waspada, siaga, bahaya) dengan LED dan buzzer, dan buzzer bisa dimatikan dari dashboard.",
      en: "An ultrasonic sensor on an ESP32 measures the water level and publishes its status over MQTT to a real-time web dashboard. Four alert levels (safe, watch, alert, danger) drive LEDs and a buzzer, and the buzzer can be muted from the dashboard."
    },
    stack: ["ESP32", "Arduino C++", "MQTT", "JavaScript", "Chart.js"],
    media: { type: "video", src: "assets/video/floodwatch.mp4", poster: "assets/img/projects/floodwatch.webp",
             note: { id: "Demo dengan data simulasi", en: "Demo with simulated data" } }
  },
  {
    repo: "UAS_PBO2_TIFK23A_Kelompok3",
    cat: "web",
    name: "TRSystem",
    sub: { id: "Sistem laporan perawatan perangkat", en: "Technical report system" },
    desc: {
      id: "Aplikasi web untuk mencatat dan merekap pekerjaan perawatan perangkat oleh teknisi. Admin mengelola akun teknisi, data hardware, dan standar waktu pengerjaan, lalu memvalidasi rekap. Login berbasis peran dengan password terenkripsi BCrypt.",
      en: "A web app for logging and reviewing device maintenance work by technicians. Admins manage technician accounts, hardware records, and standard job times, then validate the reports. Role-based login with BCrypt-hashed passwords."
    },
    role: { id: "Ketua kelompok", en: "Team lead" },
    context: { id: "UAS Pemrograman Berorientasi Objek 2", en: "Object-Oriented Programming 2 final project" },
    stack: ["Spring Boot", "Thymeleaf", "Spring Security", "MySQL", "Java"],
    media: { type: "code", tree: [
      "trsystem/",
      "├── controller/",
      "│   ├── AdminController.java",
      "│   ├── TeknisiController.java",
      "│   └── AuthController.java",
      "├── model/",
      "│   ├── Hardware.java",
      "│   ├── RekapPerawatan.java",
      "│   └── StandarWaktu.java",
      "├── config/SecurityConfig.java",
      "└── templates/",
      "    ├── admin/  (dashboard, hardware, rekap, user)",
      "    └── teknisi/  (dashboard, hardware, rekap)"
    ] }
  },
  {
    repo: "UAS_Sistem-Mikroprosessor_Perdi-Ruhiyat",
    cat: "iot",
    name: "Quantum Alert System",
    sub: { id: "Monitoring dan kontrol perangkat ESP32", en: "ESP32 device monitoring and control" },
    desc: {
      id: "ESP32 terhubung ke WiFi dan broker MQTT lewat koneksi TLS. Mode dan level bisa diubah dari tombol fisik atau dari dashboard web, dengan notifikasi LED dan buzzer. Pengaturan terakhir tersimpan di memori non-volatile.",
      en: "An ESP32 connects to WiFi and an MQTT broker over TLS. Modes and levels can be changed from physical buttons or a web dashboard, with LED and buzzer alerts. The last settings are kept in non-volatile memory."
    },
    context: { id: "UAS Sistem Mikroprosesor", en: "Microprocessor Systems final project" },
    stack: ["ESP32", "Arduino C++", "MQTT over TLS", "HTML/JS"],
    media: { type: "image", src: "assets/img/projects/quantum.webp" }
  },
  {
    repo: "SiAkad_Perdi-Ruhiyat",
    cat: "web",
    name: "SiAkad",
    sub: { id: "Sistem informasi akademik", en: "Academic information system" },
    desc: {
      id: "Aplikasi web untuk mengelola data jurusan, mahasiswa, dan mata kuliah, lengkap dengan login, pencarian, dan ekspor data mahasiswa ke cetak, Excel, dan CSV. Data jurusan dan mahasiswa juga tersedia lewat API.",
      en: "A web app for managing departments, students, and courses, with login, search, and student data export to print, Excel, and CSV. Department and student data are also available through an API."
    },
    stack: ["Laravel 12", "PHP", "Bootstrap 5", "REST API"],
    media: { type: "image", src: "assets/img/projects/siakad.webp" }
  },
  {
    repo: "Final-Proyek_PBO1_TIFK23A_Kelompok-5",
    cat: "desktop",
    name: { id: "Sistem Akademik KHS", en: "Academic KHS System" },
    sub: { id: "Aplikasi desktop nilai mahasiswa", en: "Desktop app for student grades" },
    desc: {
      id: "Aplikasi desktop dengan dua peran: admin mengelola data mahasiswa, nilai, dan pengguna, sedangkan mahasiswa melihat nilainya sendiri. Dibangun dengan empat pilar OOP dan laporan cetak lewat JasperReports.",
      en: "A desktop app with two roles: admins manage student records, grades, and users, while students view their own grades. Built around the four pillars of OOP, with printable reports through JasperReports."
    },
    role: { id: "Anggota tim", en: "Team member" },
    context: { id: "Final proyek Pemrograman Berorientasi Objek 1", en: "Object-Oriented Programming 1 final project" },
    stack: ["Java", "JavaFX", "MySQL", "JasperReports"],
    media: { type: "image", src: "assets/img/projects/khs.webp" }
  }
];
