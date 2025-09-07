// Save the currently open Photoshop document as a PNG next to the original file
// Overwrites existing file if present

if (app.documents.length === 0) {
    alert("No document is open.");
} else {
    var doc = app.activeDocument;

    // Ensure the document has been saved so we know where to put the PNG
    var destFolder;
    try {
        destFolder = doc.path; // throws if the document has never been saved
    } catch (err) {
        alert("Please save the document first so the PNG can be written next to it.");
        // Exit early
        // eslint-disable-next-line no-undef
        exit();
    }

    var baseName = decodeURI(doc.name).replace(/\.[^\.]+$/, "");
    var destFile = new File(destFolder + "/" + baseName + ".png");

    var pngOpts = new PNGSaveOptions();
    pngOpts.interlaced = false;

    try {
        doc.saveAs(destFile, pngOpts, true, Extension.LOWERCASE);
    } catch (saveErr) {
        alert("Failed to save PNG:\n" + saveErr);
    }
}


