# 📍 Location & Camera Tracker

Website yang dapat mengakses lokasi GPS dan kamera pengguna secara real-time ketika link diklik.

## 🚀 Fitur

- **Geolocation Tracking**: Mengakses dan melacak lokasi GPS pengguna secara real-time
- **Camera Access**: Mengakses kamera depan/belakang untuk mengambil foto otomatis
- **Data Collection**: Mengumpulkan data lokasi dan foto secara berkala
- **Data Export**: Download data yang dikumpulkan dalam format JSON
- **Real-time Display**: Menampilkan data lokasi dan preview kamera secara live
- **Responsive Design**: Tampilan yang responsif untuk desktop dan mobile

## 📋 Cara Penggunaan

1. **Buka Website**: Buka file `index.html` di browser
2. **Klik "Mulai Tracking"**: Website akan meminta izin akses lokasi dan kamera
3. **Izinkan Akses**: Klik "Allow" ketika browser meminta izin
4. **Data Terkumpul**: Website akan mulai mengumpulkan data lokasi dan foto
5. **Download Data**: Klik "Download Data" untuk menyimpan data yang dikumpulkan

## 🔧 Teknologi yang Digunakan

- **HTML5**: Struktur halaman web
- **CSS3**: Styling dan animasi
- **JavaScript ES6+**: Logika aplikasi
- **Geolocation API**: Akses lokasi GPS
- **MediaDevices API**: Akses kamera
- **Canvas API**: Capture foto dari video stream

## 📱 Persyaratan Browser

- Browser modern yang mendukung:
  - Geolocation API
  - MediaDevices API (getUserMedia)
  - Canvas API
  - ES6+ JavaScript

## 🔒 Keamanan & Privasi

- **Data Lokal**: Semua data disimpan di browser pengguna
- **Tidak Ada Server**: Tidak ada data yang dikirim ke server eksternal
- **Izin Pengguna**: Semua akses memerlukan izin eksplisit dari pengguna
- **HTTPS Required**: Untuk akses kamera, website harus dijalankan melalui HTTPS

## 📊 Data yang Dikumpulkan

### Data Lokasi
- Latitude dan Longitude
- Akurasi GPS
- Altitude (jika tersedia)
- Kecepatan (jika tersedia)
- Arah (jika tersedia)
- Timestamp

### Data Kamera
- Foto otomatis setiap 5 detik
- Resolusi maksimal 1280x720
- Format JPEG dengan kualitas 80%

## 🚀 Cara Menjalankan

1. **Local Development**:
   ```bash
   # Buka file index.html langsung di browser
   # Atau gunakan live server
   python -m http.server 8000
   # Kemudian buka http://localhost:8000
   ```

2. **Production**:
   - Upload semua file ke web server
   - Pastikan menggunakan HTTPS untuk akses kamera
   - Set proper permissions untuk file

## ⚠️ Catatan Penting

- **HTTPS Required**: Kamera hanya bisa diakses melalui HTTPS
- **Permission Required**: Pengguna harus mengizinkan akses lokasi dan kamera
- **Mobile Friendly**: Website responsif dan bekerja di mobile
- **Data Privacy**: Semua data tetap di browser pengguna

## 🐛 Troubleshooting

### Kamera Tidak Bisa Diakses
- Pastikan website dijalankan melalui HTTPS
- Periksa izin kamera di browser
- Coba refresh halaman

### Lokasi Tidak Akurat
- Pastikan GPS aktif di perangkat
- Periksa izin lokasi di browser
- Coba di area terbuka untuk akurasi lebih baik

### Data Tidak Tersimpan
- Periksa storage browser
- Pastikan tidak ada mode incognito
- Coba clear cache dan reload

## 📝 Lisensi

Project ini dibuat untuk keperluan edukasi dan demonstrasi. Gunakan dengan bertanggung jawab dan sesuai dengan peraturan privasi yang berlaku.
