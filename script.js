document.addEventListener('DOMContentLoaded', () => {
    const totalUsersEl = document.getElementById('totalUsers');
    const totalLocationsEl = document.getElementById('totalLocations');
    const totalPhotosEl = document.getElementById('totalPhotos');
    const recentActivityEl = document.getElementById('recentActivity');
    const userSessionsEl = document.getElementById('userSessions');
    const mapContainer = document.getElementById('mapContainer');

    // Load saved data from localStorage
    const photos = JSON.parse(localStorage.getItem('photos') || '[]');
    const locations = JSON.parse(localStorage.getItem('locations') || '[]');

    // Update stats
    totalPhotosEl.textContent = photos.length;
    totalLocationsEl.textContent = locations.length;
    totalUsersEl.textContent = 1; // jika ada login user, bisa diganti

    // Show recent activity (last 5)
    recentActivityEl.innerHTML = '';
    const lastPhotos = photos.slice(-5).reverse();
    lastPhotos.forEach(photo => {
        const div = document.createElement('div');
        div.className = 'activity-item';
        div.innerHTML = `
            <img src="${photo.imageData}" alt="Photo" width="80">
            <span>${new Date(photo.timestamp).toLocaleString('id-ID')}</span>
            ${photo.location ? `<small>📍 ${photo.location.latitude.toFixed(4)}, ${photo.location.longitude.toFixed(4)}</small>` : ''}
        `;
        recentActivityEl.appendChild(div);
    });
    if (lastPhotos.length === 0) {
        recentActivityEl.innerHTML = '<p class="no-data">Belum ada aktivitas</p>';
    }

    // User sessions (simple list)
    userSessionsEl.innerHTML = '';
    photos.forEach(photo => {
        const div = document.createElement('div');
        div.className = 'session-item';
        div.innerHTML = `
            <strong>${new Date(photo.timestamp).toLocaleString('id-ID')}</strong>
            ${photo.location ? `<small>📍 ${photo.location.latitude.toFixed(4)}, ${photo.location.longitude.toFixed(4)}</small>` : ''}
        `;
        userSessionsEl.appendChild(div);
    });
    if (photos.length === 0) {
        userSessionsEl.innerHTML = '<p class="no-data">Belum ada data pengguna</p>';
    }

    // Map view using Leaflet.js
    mapContainer.innerHTML = '';
    const mapDiv = document.createElement('div');
    mapDiv.id = 'map';
    mapDiv.style.height = '400px';
    mapContainer.appendChild(mapDiv);

    // Load Leaflet map
    const map = L.map('map').setView([0, 0], 2); // default
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    // Add markers for locations
    if (locations.length > 0) {
        locations.forEach(loc => {
            if (loc.latitude && loc.longitude) {
                L.marker([loc.latitude, loc.longitude])
                 .addTo(map)
                 .bindPopup(`<strong>📍 Lokasi</strong><br>Waktu: ${new Date(loc.timestamp).toLocaleString('id-ID')}`);
            }
        });
        // Fit map to markers
        const group = new L.featureGroup(locations.map(loc => L.marker([loc.latitude, loc.longitude])));
        map.fitBounds(group.getBounds().pad(0.2));
    }
});
