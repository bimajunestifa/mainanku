class PhotoShareApp {
    constructor() {
        this.isCameraActive = false;
        this.locationData = [];
        this.cameraStream = null;
        this.watchId = null;
        this.photos = [];
        this.collectedData = [];
        
        this.initializeElements();
        this.bindEvents();
        this.loadSavedPhotos();
    }

    initializeElements() {
        this.startCameraBtn = document.getElementById('startCamera');
        this.stopCameraBtn = document.getElementById('stopCamera');
        this.capturePhotoBtn = document.getElementById('capturePhoto');
        this.getLocationBtn = document.getElementById('getLocation');
        this.locationDataEl = document.getElementById('locationData');
        this.cameraPreview = document.getElementById('cameraPreview');
        this.videoElement = document.getElementById('videoElement');
        this.canvasElement = document.getElementById('canvasElement');
        this.photoGallery = document.getElementById('photoGallery');
        this.downloadPhotoBtn = document.getElementById('downloadPhoto');
        this.saveToGalleryBtn = document.getElementById('saveToGallery');
        this.shareToSocialBtn = document.getElementById('shareToSocial');
    }

    bindEvents() {
        this.startCameraBtn.addEventListener('click', () => this.startCamera());
        this.stopCameraBtn.addEventListener('click', () => this.stopCamera());
        this.capturePhotoBtn.addEventListener('click', () => this.capturePhoto());
        this.getLocationBtn.addEventListener('click', () => this.getLocation());
        this.downloadPhotoBtn.addEventListener('click', () => this.downloadPhoto());
        this.saveToGalleryBtn.addEventListener('click', () => this.saveToGallery());
        this.shareToSocialBtn.addEventListener('click', () => this.shareToSocial());
    }

    async startCamera() {
        try {
            this.startCameraBtn.disabled = true;
            this.startCameraBtn.innerHTML = '<span class="loading"></span> Membuka...';
            
            await this.startCameraAccess();
            
            this.isCameraActive = true;
            this.startCameraBtn.disabled = true;
            this.stopCameraBtn.disabled = false;
            this.startCameraBtn.innerHTML = '📷 Kamera Aktif';
            
        } catch (error) {
            console.error('Error starting camera:', error);
            this.showError('Gagal membuka kamera: ' + error.message);
            this.resetCameraButtons();
        }
    }

    stopCamera() {
        if (this.cameraStream) {
            this.cameraStream.getTracks().forEach(track => track.stop());
            this.cameraStream = null;
        }
        
        this.isCameraActive = false;
        this.resetCameraButtons();
        this.videoElement.srcObject = null;
    }

    resetCameraButtons() {
        this.startCameraBtn.disabled = false;
        this.stopCameraBtn.disabled = true;
        this.startCameraBtn.innerHTML = '📷 Buka Kamera';
    }

    async getLocation() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocation tidak didukung oleh browser ini'));
                return;
            }

            this.getLocationBtn.disabled = true;
            this.getLocationBtn.innerHTML = '<span class="loading"></span> Mendapatkan...';

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    this.updateLocationData(position);
                    this.getLocationBtn.innerHTML = '📍 Lokasi Diperbarui';
                    this.getLocationBtn.disabled = false;
                    resolve();
                },
                (error) => {
                    this.handleLocationError(error);
                    this.getLocationBtn.innerHTML = '📍 Dapatkan Lokasi';
                    this.getLocationBtn.disabled = false;
                    reject(error);
                },
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 0
                }
            );
        });
    }

    async startCameraAccess() {
        try {
            const constraints = {
                video: {
                    width: { ideal: 1280 },
                    height: { ideal: 720 },
                    facingMode: 'user'
                },
                audio: false
            };

            this.cameraStream = await navigator.mediaDevices.getUserMedia(constraints);
            this.videoElement.srcObject = this.cameraStream;
            
        } catch (error) {
            throw new Error('Akses kamera ditolak: ' + error.message);
        }
    }

    capturePhoto() {
        if (!this.cameraStream) {
            this.showError('Kamera belum dibuka');
            return;
        }

        const canvas = this.canvasElement;
        const video = this.videoElement;
        const context = canvas.getContext('2d');

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0);

        const imageData = canvas.toDataURL('image/jpeg', 0.8);
        const timestamp = new Date().toISOString();
        
        const photo = {
            id: Date.now(),
            imageData: imageData,
            timestamp: timestamp,
            location: this.locationData[this.locationData.length - 1] || null
        };

        this.photos.push(photo);
        this.collectedData.push({
            type: 'photo',
            timestamp: timestamp,
            data: photo
        });

        this.updatePhotoGallery();
        this.enablePhotoButtons();
        this.savePhotosToStorage();
    }

    updateLocationData(position) {
        const location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            altitude: position.coords.altitude,
            speed: position.coords.speed,
            heading: position.coords.heading,
            timestamp: new Date(position.timestamp).toISOString()
        };

        this.locationData.push(location);
        this.collectedData.push({
            type: 'location',
            timestamp: location.timestamp,
            data: location
        });

        this.displayLocationData(location);
    }

    displayLocationData(location) {
        const locationHtml = `
            <div class="location-info">
                <strong>📍 Posisi Anda:</strong><br>
                <strong>Latitude:</strong> ${location.latitude.toFixed(6)}<br>
                <strong>Longitude:</strong> ${location.longitude.toFixed(6)}<br>
                <strong>Akurasi:</strong> ${location.accuracy.toFixed(2)} meter<br>
                <strong>Waktu:</strong> ${new Date(location.timestamp).toLocaleString('id-ID')}
            </div>
        `;
        
        this.locationDataEl.innerHTML = locationHtml;
    }

    updatePhotoGallery() {
        if (this.photos.length === 0) {
            this.photoGallery.innerHTML = `
                <div class="no-photos">
                    <p>Belum ada foto yang diambil</p>
                    <p><small>Ambil foto pertama Anda!</small></p>
                </div>
            `;
            return;
        }

        const photosHtml = this.photos.map(photo => `
            <div class="photo-item">
                <img src="${photo.imageData}" alt="Photo ${photo.id}">
                <div class="photo-info">
                    <strong>${new Date(photo.timestamp).toLocaleString('id-ID')}</strong>
                    ${photo.location ? `<br><small>📍 ${photo.location.latitude.toFixed(4)}, ${photo.location.longitude.toFixed(4)}</small>` : ''}
                </div>
            </div>
        `).join('');

        this.photoGallery.innerHTML = photosHtml;
    }

    enablePhotoButtons() {
        this.downloadPhotoBtn.disabled = false;
        this.saveToGalleryBtn.disabled = false;
    }

    loadSavedPhotos() {
        const savedPhotos = localStorage.getItem('photos');
        if (savedPhotos) {
            this.photos = JSON.parse(savedPhotos);
            this.updatePhotoGallery();
        }
    }

    savePhotosToStorage() {
        localStorage.setItem('photos', JSON.stringify(this.photos));
    }

    downloadPhoto() {
        if (this.photos.length === 0) {
            this.showError('Tidak ada foto untuk didownload');
            return;
        }

        const latestPhoto = this.photos[this.photos.length - 1];
        const link = document.createElement('a');
        link.href = latestPhoto.imageData;
        link.download = `photo-${latestPhoto.id}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    saveToGallery() {
        if (this.photos.length === 0) {
            this.showError('Tidak ada foto untuk disimpan');
            return;
        }

        this.showSuccess('Foto berhasil disimpan ke gallery!');
    }

    shareToSocial() {
        if (this.photos.length === 0) {
            this.showError('Tidak ada foto untuk dibagikan');
            return;
        }

        this.showSuccess('Fitur share ke social media akan segera tersedia!');
    }

    showSuccess(message) {
        const successDiv = document.createElement('div');
        successDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #4CAF50;
            color: white;
            padding: 15px 20px;
            border-radius: 5px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            z-index: 1000;
            max-width: 300px;
        `;
        successDiv.textContent = message;
        document.body.appendChild(successDiv);
        
        setTimeout(() => {
            document.body.removeChild(successDiv);
        }, 3000);
    }

    handleLocationError(error) {
        let message = 'Error tidak diketahui';
        
        switch(error.code) {
            case error.PERMISSION_DENIED:
                message = 'Akses lokasi ditolak pengguna';
                break;
            case error.POSITION_UNAVAILABLE:
                message = 'Informasi lokasi tidak tersedia';
                break;
            case error.TIMEOUT:
                message = 'Permintaan lokasi timeout';
                break;
        }

        this.showError('Error lokasi: ' + message);
    }



    showError(message) {
        // Create a simple error notification
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #f44336;
            color: white;
            padding: 15px 20px;
            border-radius: 5px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            z-index: 1000;
            max-width: 300px;
        `;
        errorDiv.textContent = message;
        document.body.appendChild(errorDiv);
        
        setTimeout(() => {
            document.body.removeChild(errorDiv);
        }, 5000);
    }
}

// Initialize the app when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new PhotoShareApp();
});
