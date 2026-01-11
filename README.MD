# ✈️ Digital Sky Board - Smart Flight Information Display System

![Project Status](https://img.shields.io/badge/Status-Active-success)
![Backend](https://img.shields.io/badge/Backend-Laravel_11-red)
![Frontend](https://img.shields.io/badge/Frontend-Next.js_15-black)
![Database](https://img.shields.io/badge/Database-MySQL_8-blue)
![Infrastructure](https://img.shields.io/badge/Infrastructure-Docker-2496ED)

Sebuah sistem informasi penerbangan digital yang modern dan real-time untuk menampilkan jadwal keberangkatan pesawat di bandara. Dibangun dengan arsitektur **Microservices** menggunakan Docker untuk deployment yang mudah dan scalable.

---

## 📖 Ringkasan Proyek (Project Overview)

Digital Sky Board adalah aplikasi display informasi penerbangan yang elegan dan profesional, dirancang untuk digunakan di terminal bandara. Sistem ini menampilkan informasi keberangkatan pesawat secara real-time dengan tampilan yang menarik dan mudah dibaca.

**Tujuan Utama:**
1. **Real-Time Display**: Menampilkan jadwal penerbangan yang selalu up-to-date.
2. **User Experience**: Tampilan modern dengan animasi halus dan mudah dipahami.
3. **Admin Management**: Panel admin untuk mengelola data penerbangan dengan mudah.

---

## ✨ Fitur Unggulan (Key Features)

### 🖥️ Tampilan Publik (Public Display)
* **Flight Board Real-time**: Menampilkan jadwal keberangkatan dengan update otomatis setiap 30 detik.
* **Status Penerbangan**: On Time, Delayed, Boarding, Gate Closed, Departed, Cancelled dengan indikator warna.
* **Airline Logo**: Menampilkan logo maskapai untuk identifikasi cepat.
* **Running Text**: Informasi penting berjalan di bagian bawah layar.
* **Current Time**: Jam real-time dengan timezone WIB.
* **Dark/Light Theme**: Tampilan premium dengan gradient dan glassmorphism.
* **Filter Status**: Filter penerbangan berdasarkan status.
* **Responsive Design**: Optimal di TV, Monitor, dan Tablet.
* **🔊 Audio Announcement**: Pengumuman suara otomatis untuk penerbangan boarding.
* **📢 Promo Slider**: Banner promosi otomatis dengan 10 gambar promo bahasa Indonesia.
* **🎨 Premium Loading Screen**: Animasi loading branded Digital SkyBoard.
* **🖥️ Fullscreen Mode**: Mode layar penuh untuk tampilan di TV bandara.

### 🛡️ Panel Admin (Management System)
* **Dashboard Statistik**: Overview jumlah penerbangan dan status real-time dengan charts.
* **Live Data Mode**: Real-time update dengan WebSocket-like polling.
* **Manajemen Penerbangan (CRUD)**:
    * ✅ Tambah, Edit, Hapus data penerbangan.
    * ✅ Quick Status Update dengan dropdown.
    * ✅ Modal form dengan validasi.
    * ✅ SweetAlert2 konfirmasi untuk semua aksi.
* **Manajemen Maskapai**: Kelola data maskapai penerbangan dengan logo.
* **Manajemen Assets**: Upload dan kelola gambar (logo, promo, backgrounds).
* **Pengaturan Sistem**: Konfigurasi nama bandara, running text, dan lainnya.
* **Sistem Keamanan**: Login terproteksi dengan token (Laravel Sanctum).
* **API RESTful**: Endpoint yang terdokumentasi dengan baik.
* **Auto-Generate Flights**: Command artisan untuk generate data penerbangan harian otomatis.
* **Logout Confirmation**: Alert konfirmasi saat logout dengan redirect ke public display.

### 📢 Fitur Promo Slider
* **10 Banner Promo** (Bahasa Indonesia):
  * 🎫 Diskon Tiket 30%
  * 🧳 Bagasi Gratis 20KG
  * 🍽️ Makan Gratis Di Pesawat
  * 📶 WiFi Gratis Di Bandara
  * 🅿️ Parkir Murah Bandara
  * 🛋️ Lounge Eksekutif Premium
  * 🚗 Rental Mobil Murah
  * 🏨 Hotel Transit Bandara
  * 🛡️ Asuransi Perjalanan
  * 🛍️ Belanja Bebas Pajak
* **Auto-rotate** setiap 5 detik
* **Navigation dots** untuk navigasi manual
* **Promo counter** (1/10, 2/10, dst)

### 🔊 Fitur Audio Announcement
* Pengumuman suara otomatis saat penerbangan status **"Boarding"**
* Welcome announcement saat audio diaktifkan
* Toggle audio on/off di header
* Menggunakan Web Speech Synthesis API

---

## 🏗️ Arsitektur Sistem (System Architecture)

Sistem ini dibangun menggunakan **Microservices Architecture** yang dijalankan di atas **Docker Container**.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         GATEWAY (Port 80/443)                           │
│                    Nginx Reverse Proxy + SSL                            │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │
│  │     DB      │  │     API     │  │     UI      │  │   ASSETS    │    │
│  │  Container  │  │  Container  │  │  Container  │  │  Container  │    │
│  │             │  │             │  │             │  │             │    │
│  │  ┌───────┐  │  │  ┌───────┐  │  │  ┌───────┐  │  │  ┌───────┐  │    │
│  │  │MySQL 8│  │  │  │ Nginx │  │  │  │Next.js│  │  │  │ Nginx │  │    │
│  │  └───────┘  │  │  │  API  │  │  │  │  15   │  │  │  │Static │  │    │
│  │             │  │  └───┬───┘  │  │  └───────┘  │  │  └───────┘  │    │
│  │  ┌───────┐  │  │  ┌───▼───┐  │  │             │  │             │    │
│  │  │phpMy  │◄─┼──┼──│Laravel│  │  │  FlightUI  │  │   Images    │    │
│  │  │Admin  │  │  │  │  11   │  │  │  AdminUI   │  │   Promos    │    │
│  │  └───────┘  │  │  └───────┘  │  │             │  │   Logos     │    │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘    │
│     Port 3307        Port 9001       Port 3001        Port 8081        │
│     Port 8080                                                          │
│                                                                         │
│  Docker Network: skyboard-net                                           │
└─────────────────────────────────────────────────────────────────────────┘
```

### 📦 Detail Container Docker

| Nama Container | Image Base | Port | Fungsi Utama |
| :--- | :--- | :--- | :--- |
| **`database-skyboard`** | `mysql:8.0` | Internal | **Database Server**. Menyimpan data penerbangan, maskapai, dan user. |
| **`api-skyboard`** | `php:8.2-fpm` | Internal | **PHP Processor**. Mengeksekusi logika bisnis Laravel dengan Supervisor. |
| **`ui-skyboard`** | `node:18-alpine` | Internal | **Frontend UI**. Menjalankan aplikasi Next.js 15. |
| **`assets-skyboard`** | `nginx:alpine` | Internal | **Static Files**. Melayani gambar, logo, dan promo. |
| **`gateway-skyboard`** | `nginx:alpine` | `80, 443` | **Gateway**. Reverse proxy ke semua service dengan SSL. |
| **`phpmyadmin-skyboard`** | `phpmyadmin` | `8080:80` | **DB Manager**. Interface visual untuk manajemen database. |

---

## 🛠️ Teknologi yang Digunakan (Tech Stack)

| Kategori | Teknologi | Deskripsi |
| :--- | :--- | :--- |
| **Frontend** | **Next.js 15 (App Router)** | Framework React modern untuk performa tinggi. |
| | **TailwindCSS** | Styling modern dan responsif. |
| | **SweetAlert2** | Alert dan konfirmasi dialog yang cantik. |
| | **Axios** | HTTP client untuk komunikasi dengan API. |
| | **Web Speech API** | Text-to-speech untuk audio announcement. |
| **Backend** | **Laravel 11** | Framework PHP yang robust dan aman. |
| | **Laravel Sanctum** | Sistem autentikasi token. |
| | **Supervisor** | Process manager untuk scheduler dan startup scripts. |
| **Database** | **MySQL 8** | Database relasional yang handal. |
| | **phpMyAdmin** | Tool visual untuk manajemen database. |
| **DevOps** | **Docker & Compose** | Kontainerisasi aplikasi. |
| | **Nginx** | Web server performa tinggi. |
| | **mkcert** | SSL certificate untuk development. |

---

## 🚀 Panduan Instalasi (Installation Guide)

### Prasyarat (Prerequisites)
* [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Wajib aktif)
* [Git](https://git-scm.com/)
* [mkcert](https://github.com/FiloSottile/mkcert) (Untuk SSL Certificate)

### Langkah 1: Clone Repository
```bash
git clone https://github.com/username/digital-sky-board.git
cd digital-sky-board
```

### Langkah 2: Setup SSL Certificate (Opsional untuk HTTPS)
```bash
mkcert -install
mkcert -key-file gateway-skyboard/ssl/skyboard.key -cert-file gateway-skyboard/ssl/skyboard.crt skyboard.local localhost
```

*Tambahkan ke file hosts:*
```
127.0.0.1 skyboard.local
```

### Langkah 3: Jalankan Semua Container dengan Docker Compose
```bash
docker-compose up -d --build
```
*Semua container akan berjalan otomatis.*

### Langkah 4: Setup Laravel
```bash
docker exec -it api-skyboard bash
# Di dalam container:
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate:fresh --seed
exit
```

### Langkah 5: Generate Data Penerbangan (Opsional)
```bash
docker exec api-skyboard php artisan flights:generate-daily --count=25
```

---

## 📖 Cara Penggunaan (User Guide)

### Akses Aplikasi

| URL | Deskripsi |
|-----|-----------|
| `https://skyboard.local` | 📺 **Flight Display Board** - Tampilan utama |
| `https://skyboard.local/login` | 🔐 **Admin Login** |
| `https://skyboard.local/admin` | 👨‍💼 **Admin Dashboard** |
| `https://skyboard.local/admin/airlines` | ✈️ **Manajemen Maskapai** |
| `https://skyboard.local/admin/assets` | 🖼️ **Manajemen Assets/Promo** |
| `https://skyboard.local/admin/settings` | ⚙️ **Pengaturan Sistem** |
| `https://skyboard.local/api` | ⚙️ **API Endpoint** |
| `http://localhost:8080` | 🗄️ **phpMyAdmin** |

*Semua akses melalui Gateway (Nginx Reverse Proxy) dengan HTTPS*

### Login Admin
* **Email:** `admin@skyboard.com`
* **Password:** `password123`

### Fitur Public Display
1. **Toggle Audio**: Klik ikon 🔊 di header untuk mengaktifkan pengumuman suara.
2. **Fullscreen Mode**: Klik ikon ⛶ untuk mode layar penuh.
3. **Filter Status**: Gunakan tab (Semua, Tepat Waktu, Boarding, dll) untuk filter penerbangan.
4. **Promo Slider**: Scroll ke atas untuk melihat banner promo yang berganti otomatis.

### Mengelola Promo
1. Buka **Admin > Assets**
2. Pilih kategori **"promos"**
3. Upload gambar promo (Format: JPG, PNG, WEBP)
4. Gambar akan otomatis tampil di promo slider public display

---

## 🔌 API Reference

| Method | Endpoint | Deskripsi | Auth |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/login` | Autentikasi admin | ❌ |
| `POST` | `/api/logout` | Logout | ✅ |
| `GET` | `/api/me` | Info user login | ✅ |
| `GET` | `/api/flights` | Daftar penerbangan | ❌ |
| `GET` | `/api/flights/stats` | Statistik penerbangan | ❌ |
| `POST` | `/api/flights` | Tambah penerbangan | ✅ |
| `PUT` | `/api/flights/{id}` | Update penerbangan | ✅ |
| `PATCH` | `/api/flights/{id}/status` | Update status | ✅ |
| `DELETE` | `/api/flights/{id}` | Hapus penerbangan | ✅ |
| `GET` | `/api/airlines` | Daftar maskapai | ❌ |
| `POST` | `/api/airlines` | Tambah maskapai | ✅ |
| `PUT` | `/api/airlines/{id}` | Update maskapai | ✅ |
| `DELETE` | `/api/airlines/{id}` | Hapus maskapai | ✅ |
| `GET` | `/api/settings/airport-info` | Info bandara | ❌ |
| `GET` | `/api/settings/running-text` | Running text | ❌ |
| `GET` | `/api/settings` | Semua pengaturan | ✅ |
| `PUT` | `/api/settings` | Update pengaturan | ✅ |
| `GET` | `/api/promos` | Daftar gambar promo | ❌ |
| `GET` | `/api/assets` | Daftar assets | ✅ |
| `POST` | `/api/assets` | Upload asset | ✅ |
| `DELETE` | `/api/assets/{category}/{filename}` | Hapus asset | ✅ |

---

## 📁 Struktur Folder

```
Digital-Skyboard/
├── 📄 README.MD                  # Dokumentasi proyek
├── 📄 .gitignore                 # File yang diabaikan Git
├── 📄 docker-compose.yml         # ⚡ Single compose file untuk semua container
│
├── 📂 api-skyboard/              # ⚙️ API Container (Laravel 11)
│   ├── nginx/                    # Nginx config untuk API
│   │   └── default.conf
│   ├── php/                      # PHP-FPM Dockerfile
│   │   └── Dockerfile
│   ├── supervisor/               # Supervisor config (scheduler, startup)
│   │   └── supervisord.conf
│   └── skyboard-api/             # Laravel 11 Application
│       ├── app/
│       │   ├── Console/Commands/ # Artisan commands (GenerateDailyFlights)
│       │   ├── Http/Controllers/
│       │   └── Models/
│       ├── config/
│       ├── database/
│       ├── routes/
│       │   ├── api.php           # API routes
│       │   └── console.php       # Scheduler
│       └── ...
│
├── 📂 assets-skyboard/           # 📁 Assets Container (Static Files)
│   └── images/
│       ├── airlines/             # Logo maskapai
│       ├── promos/               # Gambar promo (10 banner Indonesia)
│       └── backgrounds/          # Background images
│
├── 📂 database-skyboard/         # 🗄️ Database Container (MySQL)
│   └── init.sql                  # Initial database schema & seed
│
├── 📂 gateway-skyboard/          # 🌐 Gateway Container (Nginx Proxy)
│   ├── nginx.conf                # Reverse proxy configuration
│   └── ssl/                      # SSL certificates
│       ├── skyboard.crt
│       └── skyboard.key
│
└── 📂 ui-skyboard/               # 🖥️ UI Container (Next.js 15)
    ├── Dockerfile                # Next.js container config
    ├── app/                      # Next.js App Router
    │   ├── page.tsx              # Public display (promo slider, flights, audio)
    │   ├── login/page.tsx        # Login page
    │   ├── admin/
    │   │   ├── page.tsx          # Admin dashboard
    │   │   ├── airlines/page.tsx # Manajemen maskapai
    │   │   ├── assets/page.tsx   # Manajemen assets/promo
    │   │   └── settings/page.tsx # Pengaturan sistem
    │   └── globals.css           # Global styles + animations
    ├── lib/                      # API helpers
    ├── types/                    # TypeScript types
    └── ...
```

---

## ⚙️ Artisan Commands

| Command | Deskripsi |
|---------|-----------|
| `php artisan flights:generate-daily --count=25` | Generate data penerbangan harian otomatis |
| `php artisan migrate:fresh --seed` | Reset database dengan data sample |
| `php artisan schedule:run` | Jalankan scheduler (otomatis via Supervisor) |

---

## ❓ Troubleshooting

**Q: Container tidak bisa connect ke MySQL?**
A: Tunggu 20-30 detik setelah menjalankan database container untuk MySQL siap menerima koneksi.

**Q: API error "Network not found"?**
A: Jalankan `docker network create skyboard-net` terlebih dahulu.

**Q: Frontend tidak bisa fetch data dari API?**
A: Pastikan API container sudah running dan migration sudah dijalankan.

**Q: Gambar logo tidak muncul?**
A: Pastikan folder `/assets-skyboard/images/airlines/` berisi file logo.

**Q: Audio announcement tidak berbunyi?**
A: Klik ikon speaker 🔊 di header untuk mengaktifkan audio. Browser memerlukan interaksi user sebelum memutar audio.

**Q: Promo slider tidak muncul?**
A: Pastikan ada gambar di folder `/assets-skyboard/images/promos/`. Upload via Admin > Assets > Promos.

---

## 📝 Data Penerbangan Sample

Seeder sudah menyediakan data penerbangan dari berbagai maskapai:

| Maskapai | Kode | Rute Sample |
|----------|------|-------------|
| Garuda Indonesia | GA | CGK → SUB, DPS, SIN |
| Lion Air | JT | CGK → KNO, UPG, BPN |
| Citilink | QG | CGK → SRG, MDC, LOP |
| Batik Air | ID | CGK → DPS, JOG, SIN |
| Singapore Airlines | SQ | CGK → SIN |
| Emirates | EK | CGK → DXB |
| Qatar Airways | QR | CGK → DOH |

---

## 🎨 Screenshots

### Public Display
- ✈️ Flight board dengan informasi penerbangan real-time
- 📢 Promo slider dengan 10 banner promosi
- 🔊 Audio announcement untuk boarding
- 🌙 Dark theme premium dengan glassmorphism

### Admin Dashboard
- 📊 Statistik penerbangan dengan charts
- ⚡ Live data mode dengan real-time updates
- 🛫 Manajemen penerbangan lengkap (CRUD)
- 🎨 Premium loading screen branded

---

## 📜 Changelog

### v2.0.0 (2026-01-12)
- ✨ Tambah promo slider dengan 10 banner (Bahasa Indonesia)
- ✨ Tambah audio announcement untuk boarding flights
- ✨ Tambah welcome announcement
- ✨ Tambah premium loading screen di semua halaman
- ✨ Tambah logout confirmation dialog
- ✨ Tambah auto-generate flights command
- ✨ Tambah Supervisor untuk scheduler dan startup
- 🔧 Fix logout redirect ke public display
- 🔧 Fix promo image display (full width)
- 🎨 Improve UI/UX dengan SweetAlert2

### v1.0.0 (2026)
- 🎉 Initial release
- Flight display board
- Admin dashboard
- Manajemen penerbangan
- Manajemen maskapai
- Running text
- Docker microservices architecture

---

<p align="center">
  Made with ❤️ for UAS Web Software Tools
</p>
<p align="center">
  Digital Sky Board © 2026
</p>
