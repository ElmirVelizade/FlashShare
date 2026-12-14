const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;

const uploadFolder = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadFolder)) {
    fs.mkdirSync(uploadFolder);
}

app.use(express.json());
app.use(express.static(__dirname));

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadFolder);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

const upload = multer({ storage });

// Qoşulmuş cihazlar
let devices = {};

// Cihaz qoşulması
app.post("/connect", (req, res) => {
    const deviceId = req.body.id;

    if (!deviceId) {
        return res.status(400).json({ message: "Cihaz ID yoxdur." });
    }

    devices[deviceId] = {
        name: req.body.name || "Naməlum cihaz",
        lastSeen: Date.now()
    };

    res.json({ success: true });
});

// Cihaz əlaqəsini yoxlamaq
app.get("/status", (req, res) => {
    const now = Date.now();

    Object.keys(devices).forEach(id => {
        if (now - devices[id].lastSeen > 15000) {
            delete devices[id];
        }
    });

    res.json({
        connected: Object.keys(devices).length > 0,
        devices: Object.values(devices)
    });
});

// Fayl göndərmək
app.post("/upload", upload.single("file"), (req, res) => {
    if (!req.file) {
        return res.status(400).json({
            message: "Fayl seçilməyib."
        });
    }

    res.json({
        success: true,
        message: "Fayl uğurla göndərildi!"
    });
});

// Faylların siyahısı
app.get("/files", (req, res) => {
    const files = fs.readdirSync(uploadFolder).map(name => ({
        name,
        url: "/download/" + encodeURIComponent(name),
        preview: "/preview/" + encodeURIComponent(name)
    }));

    res.json(files);
});

// Şəkillərə baxmaq
app.get("/preview/:name", (req, res) => {
    const name = path.basename(req.params.name);
    const filePath = path.join(uploadFolder, name);

    if (!fs.existsSync(filePath)) {
        return res.status(404).send("Fayl tapılmadı.");
    }

    const ext = path.extname(name).toLowerCase();

    const mimeTypes = {
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".png": "image/png",
        ".gif": "image/gif",
        ".webp": "image/webp",
        ".heic": "image/heic"
    };

    if (!mimeTypes[ext]) {
        return res.status(415).send("Şəkil formatı dəstəklənmir.");
    }

    res.setHeader("Content-Type", mimeTypes[ext]);
    res.setHeader("Content-Disposition", "inline");

    res.sendFile(filePath);
});

// Faylı yükləmək
app.get("/download/:name", (req, res) => {
    const name = path.basename(req.params.name);
    const filePath = path.join(uploadFolder, name);

    if (!fs.existsSync(filePath)) {
        return res.status(404).send("Fayl tapılmadı.");
    }

    res.download(filePath);
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`FlashShare işləyir: http://localhost:${PORT}`);
});