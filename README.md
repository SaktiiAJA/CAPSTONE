# Procurement System — Estimasi Pengadaan Laptop

Aplikasi Procurement System adalah sistem informasi yang dirancang untuk membantu proses pengadaan laptop dengan estimasi harga yang akurat dan transparan. Estimasi harga dihitung berdasarkan komponen perangkat, data historis, serta nilai tukar (kurs).

Sistem ini ditujukan untuk mendukung proses perencanaan pengadaan agar lebih terstruktur, terukur, dan mudah diaudit.

---

## Fitur Utama

* Autentikasi pengguna (Admin & User)
* Dashboard statistik

  * Produk
  * Komponen
  * Pengadaan
  * Kurs
* Manajemen vendor
* Manajemen produk laptop
* Manajemen komponen
* Estimasi harga otomatis berbasis komponen
* Riwayat pengadaan
* Audit trail / log aktivitas

---

## Teknologi yang Digunakan

### Backend

* Node.js
* Express.js
* CORS
* Dotenv

### Database

* Firebase (Authentication & Firestore)

### Frontend

* HTML
* CSS
* JavaScript

### External API

* API Kurs JISDOR (USD)

---

## Instalasi & Konfigurasi

### 1. Clone Repository

```bash
git clone https://github.com/SaktiiAJA/CAPSTONE.git
```

---

### 2. Setup Frontend

```bash
cd frontend
npm install
npm start
```

Frontend akan berjalan secara default di:

```
http://localhost:3000
```

---

### 3. Setup Backend

```bash
cd backend
npm install
npm start
```

Backend akan berjalan secara default di:

```
http://localhost:5000
```

Pastikan file **.env** sudah dikonfigurasi dengan benar (Firebase config, port, dll).

---

## Live Demo

🔗 **Demo URL:**

```
https://drive.google.com/file/d/1tne7wUzWfMJC0wrZJ2LWvFJ2XDBgJOB_/view?pli=1
```

---

## Catatan

* Sistem menggunakan kurs JISDOR untuk estimasi harga berbasis USD.
* Data historis digunakan sebagai referensi estimasi pengadaan.
* Audit trail membantu pelacakan aktivitas pengguna untuk kebutuhan monitoring.

---

