// Save the currently open Photoshop document as a JPEG next to the original file
// Overwrites existing file if present

if (app.documents.length === 0) {
    alert("No document is open.");
} else {
    var doc = app.activeDocument;

    // Ensure the document has been saved so we know where to put the JPEG
    var destFolder;
    try {
        destFolder = doc.path; // throws if the document has never been saved
    } catch (err) {
        alert("Please save the document first so the JPEG can be written next to it.");
        // Exit early
        // eslint-disable-next-line no-undef
        exit();
    }

    // JPEG requires 8-bit/channel; convert if necessary
    var originalMode = doc.mode;
    var originalBits = doc.bitsPerChannel;
    var revertedMode = false;
    var revertedBits = false;

    // Convert to 8 bits/channel if needed
    if (doc.bitsPerChannel !== BitsPerChannelType.EIGHT) {
        doc.bitsPerChannel = BitsPerChannelType.EIGHT;
        revertedBits = true;
    }

    // Convert to RGB if needed
    if (doc.mode !== DocumentMode.RGB) {
        doc.changeMode(ChangeMode.RGB);
        revertedMode = true;
    }

    var baseName = decodeURI(doc.name).replace(/\.[^\.]+$/, "");
    var destFile = new File(destFolder + "/" + baseName + ".jpg");

    var jpgOpts = new JPEGSaveOptions();
    jpgOpts.quality = 12; // maximum quality
    jpgOpts.embedColorProfile = true;
    jpgOpts.formatOptions = FormatOptions.STANDARDBASELINE; // Baseline (Standard)
    jpgOpts.matte = MatteType.NONE;

    try {
        doc.saveAs(destFile, jpgOpts, true, Extension.LOWERCASE);
    } catch (saveErr) {
        alert("Failed to save JPEG:\n" + saveErr);
    } finally {
        // Attempt to restore original mode and bit depth if we changed them
        try {
            if (revertedMode && doc.mode !== originalMode) {
                switch (originalMode) {
                    case DocumentMode.CMYK: doc.changeMode(ChangeMode.CMYK); break;
                    case DocumentMode.GRAYSCALE: doc.changeMode(ChangeMode.GRAYSCALE); break;
                    case DocumentMode.LAB: doc.changeMode(ChangeMode.LAB); break;
                    case DocumentMode.BITMAP: doc.changeMode(ChangeMode.BITMAP); break;
                    case DocumentMode.INDEXEDCOLOR: doc.changeMode(ChangeMode.INDEXEDCOLOR); break;
                    case DocumentMode.DUOTONE: doc.changeMode(ChangeMode.DUOTONE); break;
                    default: /* leave as RGB if unknown */ break;
                }
            }
        } catch (e1) { /* ignore restore errors */ }

        try {
            if (revertedBits && doc.bitsPerChannel !== originalBits) {
                doc.bitsPerChannel = originalBits;
            }
        } catch (e2) { /* ignore restore errors */ }
    }
}


