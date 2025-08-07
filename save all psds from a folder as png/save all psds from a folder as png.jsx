// Set the source folder path
var srcFolder = Folder.selectDialog("Select the source folder:");

// Recursively get all the PSD files in the source folder and its subfolders
function getPSDFiles(folder) {
    var files = folder.getFiles(function(file) {
        return file instanceof File && file.name.match(/\.psd$/i);
    });

    var subfolders = folder.getFiles(function(file) {
        return file instanceof Folder;
    });

    for (var i = 0; i < subfolders.length; i++) {
        files = files.concat(getPSDFiles(subfolders[i]));
    }

    return files;
}

var srcFiles = getPSDFiles(srcFolder);


// Loop through the source files
for (var i = 0; i < srcFiles.length; i++) {
    // Open the current file
    var doc = app.open(srcFiles[i]);

    // Set the destination folder path
    var dstFolder = srcFiles[i].parent.parent.fsName + "/png";

    // Create the destination folder if it does not exist
    if (!Folder(dstFolder).exists) {
        Folder(dstFolder).create();
    }

    // Set the destination file path
    var dstFile = dstFolder + "/" + srcFiles[i].name;

    // Save the document as a PNG
    doc.saveAs(new File(dstFile), new PNGSaveOptions(), true, Extension.LOWERCASE);

    // Close the document
    doc.close();
}

alert("All files have been processed!");
