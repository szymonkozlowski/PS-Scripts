// #target photoshop
app.bringToFront();

// Suppress modal dialogs during batch processing
var previousDialogMode = app.displayDialogs;
app.displayDialogs = DialogModes.NO;

// Entry point
(function run() {
    try {
        var sourceFolder = Folder.selectDialog("Select the source folder containing image files");
        if (!sourceFolder) {
            alert("No folder selected.");
            return;
        }

        var defaultCsvName = "image_metadata.csv";
        var defaultCsvFile = new File(sourceFolder.fsName + "/" + defaultCsvName);
        var csvFile = defaultCsvFile.saveDlg("Save CSV as", "CSV:*.csv");
        if (!csvFile) {
            alert("No CSV destination selected.");
            return;
        }

        var imageFiles = getImageFilesRecursively(sourceFolder);
        if (imageFiles.length === 0) {
            alert("No supported image files found in the selected folder.");
            return;
        }

        // Open CSV for writing
        if (!csvFile.open("w")) {
            alert("Unable to open CSV file for writing: " + csvFile.fsName);
            return;
        }

        // CSV header
        writeCsvLine(csvFile, [
            "Filename",
            "Size",
            "Width",
            "Height",
            "Aspect Ratio",
            "PPI",
            "File Type",
            "Bit Depth",
            "Color Space"
        ]);

        var processedCount = 0;
        var errorCount = 0;

        for (var i = 0; i < imageFiles.length; i++) {
            var file = imageFiles[i];
            var metadata = {
                filename: file.name,
                size: formatBytesSafe(file),
                width: "N/A",
                height: "N/A",
                aspectRatio: "N/A",
                ppi: "N/A",
                fileType: mapExtensionToType(file),
                bitDepth: "N/A",
                colorSpace: "N/A"
            };

            try {
                var doc = app.open(file);

                // Pixels
                var widthPx = toPixels(doc.width);
                var heightPx = toPixels(doc.height);

                // Aspect ratio
                var aspect = computeAspectRatio(widthPx, heightPx);

                // PPI
                var ppiValue = doc.resolution; // single value in Photoshop

                // Bit depth
                var bitsPerPixel = computeBitsPerPixel(doc);

                // Color space / mode
                var colorSpaceDisplay = documentModeToString(doc.mode);

                metadata.width = String(widthPx);
                metadata.height = String(heightPx);
                metadata.aspectRatio = aspect;
                metadata.ppi = isFiniteNumber(ppiValue) ? String(Math.round(ppiValue)) : "N/A";
                metadata.bitDepth = bitsPerPixel !== null ? String(bitsPerPixel) : "N/A";
                metadata.colorSpace = colorSpaceDisplay;

                // Close without saving changes
                doc.close(SaveOptions.DONOTSAVECHANGES);
                processedCount++;
            } catch (e) {
                // Ensure any opened doc is closed without saving
                try { if (app.documents.length > 0) app.activeDocument.close(SaveOptions.DONOTSAVECHANGES); } catch (_) {}
                errorCount++;
            }

            // Write row
            writeCsvLine(csvFile, [
                metadata.filename,
                metadata.size,
                metadata.width,
                metadata.height,
                metadata.aspectRatio,
                metadata.ppi,
                metadata.fileType,
                metadata.bitDepth,
                metadata.colorSpace
            ]);
        }

        csvFile.close();

        alert(
            "Image metadata extraction complete.\n\n" +
            "Files found: " + imageFiles.length + "\n" +
            "Processed: " + processedCount + "\n" +
            "Errors: " + errorCount + "\n\n" +
            "CSV saved to: \n" + csvFile.fsName
        );
    } catch (err) {
        alert("Unexpected error: " + err);
    } finally {
        app.displayDialogs = previousDialogMode;
    }
})();

// Utilities
function writeCsvLine(csvFile, valuesArray) {
    // Avoid Array.map for ExtendScript compatibility
    var out = [];
    for (var i = 0; i < valuesArray.length; i++) {
        out.push(escapeCsv(valuesArray[i]));
    }
    csvFile.writeln(out.join(","));
}

function getImageFilesRecursively(folder) {
    var results = [];
    var entries = folder.getFiles();
    for (var i = 0; i < entries.length; i++) {
        var entry = entries[i];
        if (entry instanceof Folder) {
            results = results.concat(getImageFilesRecursively(entry));
        } else if (entry instanceof File) {
            if (isSupportedImageFile(entry)) {
                results.push(entry);
            }
        }
    }
    return results;
}

function isSupportedImageFile(file) {
    var name = file.name.toLowerCase();
    return /\.(psd|psb|tif|tiff|jpg|jpeg|png|gif|bmp|webp)$/i.test(name);
}

function mapExtensionToType(file) {
    var ext = "";
    var m = /\.([^.]+)$/.exec(file.name);
    if (m && m[1]) ext = m[1].toLowerCase();
    switch (ext) {
        case "jpg":
        case "jpeg": return "JPEG";
        case "png": return "PNG";
        case "gif": return "GIF";
        case "bmp": return "BMP";
        case "tif":
        case "tiff": return "TIFF";
        case "psd": return "PSD";
        case "psb": return "PSB";
        case "webp": return "WEBP";
        default: return ext.toUpperCase() || "UNKNOWN";
    }
}

function toPixels(unitValue) {
    try { return Math.round(unitValue.as("px")); } catch (e) {}
    // Fallback: assume unitValue is already a number
    if (typeof unitValue === "number") return Math.round(unitValue);
    return NaN;
}

function computeAspectRatio(width, height) {
    if (!isFiniteNumber(width) || !isFiniteNumber(height) || height === 0) return "N/A";
    var ratio = width / height;
    return (Math.round(ratio * 100) / 100).toFixed(2);
}

function isFiniteNumber(n) {
    return typeof n === "number" && isFinite(n);
}

function computeBitsPerPixel(doc) {
    // Bits per channel
    var bpc;
    switch (doc.bitsPerChannel) {
        case BitsPerChannelType.ONE: bpc = 1; break; // for Bitmap
        case BitsPerChannelType.EIGHT: bpc = 8; break;
        case BitsPerChannelType.SIXTEEN: bpc = 16; break;
        case BitsPerChannelType.THIRTYTWO: bpc = 32; break;
        default: bpc = null;
    }

    if (doc.mode === DocumentMode.INDEXEDCOLOR) {
        // Indexed color images are 8-bit palette based
        return 8;
    }

    if (bpc === null) return null;

    var baseChannels = colorModeBaseChannels(doc.mode);
    if (baseChannels === null) return null;

    return bpc * baseChannels;
}

function colorModeBaseChannels(mode) {
    switch (mode) {
        case DocumentMode.BITMAP: return 1;
        case DocumentMode.GRAYSCALE: return 1;
        case DocumentMode.RGB: return 3;
        case DocumentMode.CMYK: return 4;
        case DocumentMode.LAB: return 3;
        case DocumentMode.MULTICHANNEL: return 3; // approximate; varies per file
        case DocumentMode.DUOTONE: return 1; // base is grayscale + inks; report as 1 channel base
        case DocumentMode.INDEXEDCOLOR: return 1; // palette-driven; handled earlier
        default: return null;
    }
}

function documentModeToString(mode) {
    switch (mode) {
        case DocumentMode.BITMAP: return "Bitmap";
        case DocumentMode.GRAYSCALE: return "Grayscale";
        case DocumentMode.RGB: return "RGB";
        case DocumentMode.CMYK: return "CMYK";
        case DocumentMode.LAB: return "Lab";
        case DocumentMode.MULTICHANNEL: return "Multichannel";
        case DocumentMode.DUOTONE: return "Duotone";
        case DocumentMode.INDEXEDCOLOR: return "Indexed";
        default: return "Unknown";
    }
}

function formatBytesSafe(file) {
    try {
        var bytes = file.length; // bytes
        if (!(typeof bytes === "number") || isNaN(bytes)) return "N/A";
        if (bytes >= 1073741824) return (bytes / 1073741824).toFixed(2) + " GB";
        if (bytes >= 1048576) return (bytes / 1048576).toFixed(2) + " MB";
        if (bytes >= 1024) return (bytes / 1024).toFixed(2) + " KB";
        return String(bytes) + " B";
    } catch (e) {
        return "N/A";
    }
}

function escapeCsv(value) {
    // Always quote and escape quotes inside
    var s = value === undefined || value === null ? "" : String(value);
    s = s.replace(/"/g, '""');
    return '"' + s + '"';
}


