//v2.0
//psd to png and resize all images to fit.jsx
//This script will process PSD and PSB files to save them as PNGs, and ensure all PNG, JPG, JPEG, TIF, and TIFF files are resized to fit within a specified box size.
//In case of bugs or feature requests message me at s.kozlowski@brandnewgalaxy.com

//CHANGELOG
//2.0: Fixed bug which resulted in increased file size of images which already fit criteria
//     Enabled compression in PNG and JPG files, resulting in lower file size
//
//1.0: initial release


// Display a modal to select the size and show a description of the script
var dlg = new Window('dialog', 'Resize and Save Script');
dlg.orientation = 'column';
dlg.alignChildren = 'center';

// Description text
dlg.add('statictext', undefined, 'This script will process PSD and PSB files to save them as PNGs, and ensure all PNG, JPG, JPEG, TIF, and TIFF files are resized to fit within a specified box size.');

// Size input
dlg.add('statictext', undefined, 'Enter the maximum size for the images (in pixels):');
var sizeInput = dlg.add('edittext', undefined, '1500');
sizeInput.characters = 5;

// OK button
var okButton = dlg.add('button', undefined, 'OK', {name: 'ok'});

okButton.onClick = function() {
    dlg.close();
}

dlg.show();

// Retrieve the size input
var maxSize = parseInt(sizeInput.text, 10);

// Suppress all dialogs
app.displayDialogs = DialogModes.NO;

// Set the source folder path
var srcFolder = Folder.selectDialog("Select the source folder:");

// Recursively get all the PSD and PSB files in the source folder and its subfolders
function getPSDFiles(folder) {
    var files = folder.getFiles(function(file) {
        return file instanceof File && file.name.match(/\.(psd|psb)$/i);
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

// Function to get all image files (PNG, JPG, JPEG, TIF, TIFF) in the source folder and subfolders
function getImageFiles(folder) {
    var files = folder.getFiles(function(file) {
        return file instanceof File && file.name.match(/\.(png|jpg|jpeg|tif|tiff)$/i);
    });

    var subfolders = folder.getFiles(function(file) {
        return file instanceof Folder;
    });

    for (var i = 0; i < subfolders.length; i++) {
        files = files.concat(getImageFiles(subfolders[i]));
    }

    return files;
}

// Function to fit image within the specified box size
function fitImage(doc, maxSize) {
    var width = doc.width.as('px');
    var height = doc.height.as('px');

    if (width > maxSize || height > maxSize) {
        var scaleFactor = (width > height) ? maxSize / width : maxSize / height;
        doc.resizeImage(UnitValue(width * scaleFactor, "px"), UnitValue(height * scaleFactor, "px"), null, ResampleMethod.BICUBICSHARPER);
    }
}

// Process PSD and PSB files and save them as PNG
for (var i = 0; i < srcFiles.length; i++) {
    var doc = app.open(srcFiles[i]);

    // Fit the image within the specified box size before saving as PNG
    fitImage(doc, maxSize);

    var dstFolder = srcFiles[i].parent.fsName;
    if (!Folder(dstFolder).exists) {
        Folder(dstFolder).create();
    }

    var dstFile = dstFolder + "/" + srcFiles[i].name.replace(/\.(psd|psb)$/i, ".png");

    var pngSaveOptions = new PNGSaveOptions();
    pngSaveOptions.compression = 0;  // Set compression to 0 for faster saving
    doc.saveAs(new File(dstFile), pngSaveOptions, true, Extension.LOWERCASE);

    doc.close(SaveOptions.DONOTSAVECHANGES);
}

// Process other image files (PNG, JPG, JPEG, TIF, TIFF)
var imageFiles = getImageFiles(srcFolder);

for (var i = 0; i < imageFiles.length; i++) {
    var doc = app.open(imageFiles[i]);

    var width = doc.width.as('px');
    var height = doc.height.as('px');

    if (width > maxSize || height > maxSize) {

    // Fit the image within the specified box size
    fitImage(doc, maxSize);

    var extension = imageFiles[i].name.match(/\.(png|jpe?g|tiff?)$/i)[0].toUpperCase();
    switch (extension) {
        case '.PNG':
            var pngSaveOptions = new PNGSaveOptions();
            pngSaveOptions.compression = 6;  // Set compression to 0 for faster saving
            doc.saveAs(new File(imageFiles[i].fsName), pngSaveOptions, true, Extension.LOWERCASE);
            break;
        case '.JPG':
        case '.JPEG':
            var jpegSaveOptions = new JPEGSaveOptions();
            jpegSaveOptions.quality = 10;
            doc.saveAs(new File(imageFiles[i].fsName), jpegSaveOptions, true, Extension.LOWERCASE);
            break;
        case '.TIF':
        case '.TIFF':
            var tiffSaveOptions = new TiffSaveOptions();
            tiffSaveOptions.imageCompression = TIFFEncoding.TIFFLZW;
            doc.saveAs(new File(imageFiles[i].fsName), tiffSaveOptions, true, Extension.LOWERCASE);
            break;
    }


    }

    doc.close(SaveOptions.DONOTSAVECHANGES);
}

// Restore dialog mode to default
app.displayDialogs = DialogModes.ALL;

alert("All files have been processed!");
