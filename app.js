// ======================
// INISIALISASI PETA
// ======================
const map = L.map('map').setView([-7.923, 114.212], 13);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

let marker;
const alarmAudio = document.getElementById('alarmAudio');


// ======================
// SUARA BERDASARKAN KONDISI
// ======================
const suaraKondisi = {
    "Pencurian": "pencurian.mp3",
    "Banjir": "banjir.mp3",
    "Longsor": "longsor.mp3",
    "Kebakaran": "kebakaran.mp3",
    "Kecelakaan": "kecelakaan.mp3",
    "Lainnya": "lainnya.mp3"
};


// ======================
// EVENT KIRIM LAPORAN
// ======================
document.getElementById('laporForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const now = new Date();

    const tanggal = now.toLocaleDateString("id-ID");
    const jam = now.toLocaleTimeString("id-ID");

    const nama = document.getElementById('nama').value;
    const rt = document.getElementById('rt').value;
    const rw = document.getElementById('rw').value;
    const dusun = document.getElementById('dusun').value;
    const desa = document.getElementById('desa').value;
    const kondisi = document.getElementById('kondisi').value;
    const keterangan = document.getElementById('keterangan').value;

    if (!navigator.geolocation) {
        alert("Browser tidak mendukung GPS");
        return;
    }

    navigator.geolocation.getCurrentPosition(function(position) {

        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        // Hapus marker lama
        if (marker) {
            map.removeLayer(marker);
        }

        // Marker baru
        marker = L.marker([lat, lon]).addTo(map)
            .bindPopup(`
                <b>${kondisi}</b><br>
<b>Nama Pelapor:</b> ${nama}<br>
<b>RT/RW:</b> ${rt}/${rw}<br>
<b>Dusun:</b> ${dusun}<br>
<b>Desa:</b> ${desa}<br>
<b>Tanggal:</b> ${tanggal}<br>
<b>Jam:</b> ${jam}<br>
<b>Keterangan:</b> ${keterangan}
            `).openPopup();

        map.setView([lat, lon], 16);


        // ======================
        // MAIN AUDIO SESUAI KONDISI
   if (suaraKondisi[kondisi]) {

    // Buat objek audio
    const alarmAudio = new Audio(suaraKondisi[kondisi]);
    alarmAudio.loop = true;

    // Buat audio context
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

    // Resume jika suspended (penting!)
    if (audioCtx.state === 'suspended') {
        audioCtx.resume().then(() => {
            playAudio(alarmAudio, audioCtx);
        });
    } else {
        playAudio(alarmAudio, audioCtx);
    }

    function playAudio(audio, ctx) {
        const source = ctx.createMediaElementSource(audio);
        const gainNode = ctx.createGain();
        gainNode.gain.value = 3; // 3x volume asli

        source.connect(gainNode).connect(ctx.destination);
        audio.play().catch(err => console.log("Audio gagal diputar:", err));

        // Stop otomatis setelah 90 detik
        setTimeout(() => {
            audio.pause();
            audio.currentTime = 0;
        }, 90000);
    }
}


        // Reset form
        document.getElementById('laporForm').reset();

        alert(
            "✅ Laporan berhasil dikirim!\n\n" +
            "Tanggal : " + tanggal + "\n" +
            "Jam     : " + jam
        );

    }, function() {
        alert("❌ Gagal mendapatkan lokasi. Aktifkan GPS.");
    });

});
