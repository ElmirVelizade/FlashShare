const fileList = document.getElementById("fileList");

const params = new URLSearchParams(window.location.search);
const isPhone = params.get("device") === "phone";

const deviceId = localStorage.getItem("flashshare_device");

// Telefonun bağlantısını aktiv saxlamaq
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
}

// Dosyalara saxlamaq
function saveToFiles(url, fileName) {
    const link = document.createElement("a");

    link.href = url;
    link.download = fileName;

    document.body.appendChild(link);
    link.click();
    link.remove();
}

// Fotoğraflara saxlamaq
async function saveToPhotos(url, fileName) {
    try {
        const response = await fetch(url);
        const blob = await response.blob();

        const file = new File(
            [blob],
            fileName,
            { type: blob.type }
        );

        if (
            navigator.share &&
            navigator.canShare &&
            navigator.canShare({ files: [file] })
        ) {
            await navigator.share({
                files: [file],
                title: fileName
            });
        } else {
            alert("Bu brauzer paylaşmağı dəstəkləmir.");
        }

    } catch (error) {
        if (error.name !== "AbortError") {
            alert("Xəta: " + error.message);
        }
    }
}

// Faylları göstərmək
async function loadFiles() {
    try {
        const response = await fetch("/files");
        const files = await response.json();

        fileList.innerHTML = "<h3>Paylaşılan fayllar</h3>";

        if (files.length === 0) {
            fileList.innerHTML += "<p>Hələ fayl yoxdur.</p>";
            return;
        }

        // Ən son göndərilən fayllar birinci göstərilir
        [...files].reverse().forEach(file => {

            const item = document.createElement("div");

            item.style.padding = "15px";
            item.style.margin = "12px 0";
            item.style.border = "1px solid #ddd";
            item.style.borderRadius = "12px";

            const name = document.createElement("div");

            name.textContent = file.name;
            name.style.fontWeight = "bold";
            name.style.marginBottom = "12px";

            item.appendChild(name);

            const isImage =
                /\.(jpg|jpeg|png|gif|webp|heic)$/i.test(file.name);

            if (isImage) {
                const preview = document.createElement("img");

                preview.src = file.preview;
                preview.style.maxWidth = "100%";
                preview.style.maxHeight = "250px";
                preview.style.display = "block";
                preview.style.marginBottom = "12px";
                preview.style.borderRadius = "10px";

                item.appendChild(preview);
            }

            const saveButton = document.createElement("button");

            saveButton.textContent = "💾 Yadda saxla";

            item.appendChild(saveButton);

            if (isPhone) {

                const options = document.createElement("div");

                options.style.display = "none";
                options.style.marginTop = "12px";
                options.style.gap = "10px";
                options.style.flexDirection = "column";

                const filesButton = document.createElement("button");

                filesButton.textContent = "📁 Dosyalara kaydet";

                filesButton.addEventListener("click", () => {
                    saveToFiles(file.url, file.name);
                    options.style.display = "none";
                });

                options.appendChild(filesButton);

                if (isImage) {
                    const photosButton = document.createElement("button");

                    photosButton.textContent = "📸 Fotoğraflara kaydet";

                    photosButton.addEventListener("click", () => {
                        saveToPhotos(file.preview, file.name);
                        options.style.display = "none";
                    });

                    options.appendChild(photosButton);
                }

                saveButton.addEventListener("click", () => {
                    options.style.display =
                        options.style.display === "none"
                            ? "flex"
                            : "none";
                });

                item.appendChild(options);

            } else {

                saveButton.textContent = "📁 Dosyalara kaydet";

                saveButton.addEventListener("click", () => {
                    saveToFiles(file.url, file.name);
                });
            }

            fileList.appendChild(item);
        });

    } catch (error) {
        fileList.textContent = "Faylları yükləmək mümkün olmadı.";
    }
}

loadFiles();