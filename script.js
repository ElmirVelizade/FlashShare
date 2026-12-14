const connectBtn = document.getElementById("connectBtn");
const sendBtn = document.getElementById("sendBtn");
const receiveBtn = document.getElementById("receiveBtn");
const fileInput = document.getElementById("fileInput");
const fileInfo = document.getElementById("fileInfo");

const qrContainer = document.getElementById("qrContainer");
const qrCode = document.getElementById("qrcode");

const menuBtn = document.getElementById("menuBtn");
const dropdownMenu = document.getElementById("dropdownMenu");

const params = new URLSearchParams(window.location.search);
const isPhone = params.get("device") === "phone";

function getDeviceId() {
    let id = localStorage.getItem("flashshare_device");

    if (!id) {
        id = Math.random().toString(36).substring(2, 15);
        localStorage.setItem("flashshare_device", id);
    }

    return id;
}

const deviceId = getDeviceId();
const statusText = document.querySelector(".status");

// Menyu
menuBtn.addEventListener("click", () => {
    dropdownMenu.classList.toggle("active");
});

document.addEventListener("click", (event) => {
    if (
        !menuBtn.contains(event.target) &&
        !dropdownMenu.contains(event.target)
    ) {
        dropdownMenu.classList.remove("active");
    }
});

// Telefon bağlantısı
async function connectDevice() {
    if (!isPhone) return;

    try {
        await fetch("/connect", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                id: deviceId,
                name: "iPhone"
            })
        });
    } catch (error) {
        console.log(error);
    }
}

if (isPhone) {
    connectDevice();
    setInterval(connectDevice, 5000);

    statusText.innerHTML =
        '<span class="status-dot"></span> iPhone qoşulub';
}

// Kompüterdə bağlantı yoxlanışı
async function checkConnection() {
    if (isPhone) return;

    try {
        const response = await fetch("/status");
        const data = await response.json();

        statusText.innerHTML = data.connected
            ? '<span class="status-dot"></span> iPhone qoşuldu'
            : '<span class="status-dot"></span> Hazırdır';

    } catch (error) {
        statusText.textContent = "Əlaqə yoxdur";
    }
}

if (!isPhone) {
    checkConnection();
    setInterval(checkConnection, 3000);
}

// QR kod
connectBtn.addEventListener("click", () => {
    qrContainer.classList.add("active");
    qrCode.innerHTML = "";

    const address = window.location.origin + "/?device=phone";

    new QRCode(qrCode, {
        text: address,
        width: 180,
        height: 180
    });
});

// Fayl seçmək
sendBtn.addEventListener("click", () => {
    fileInput.click();
});

// Fayl göndərmək
fileInput.addEventListener("change", async () => {
    const file = fileInput.files[0];

    if (!file) return;

    fileInfo.textContent = "⏳ Göndərilir: " + file.name;

    const formData = new FormData();
    formData.append("file", file);

    try {
        const response = await fetch("/upload", {
            method: "POST",
            body: formData
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        fileInfo.textContent = "✅ Fayl uğurla göndərildi!";

        setTimeout(() => {
            location.href = "shared.html" + location.search;
        }, 2000);

    } catch (error) {
        fileInfo.textContent = "❌ " + error.message;
    }

    fileInput.value = "";
});

// Faylları qəbul etmək
receiveBtn.addEventListener("click", () => {
    location.href = "shared.html" + location.search;
});
