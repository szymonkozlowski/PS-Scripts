// Set the source folder path
var srcFolder = Folder.selectDialog("Select the source folder:");

// Recursively get all the AI files in the source folder and its subfolders
function getAIFiles(folder) {
    var files = folder.getFiles(function(file) {
        return file instanceof File && file.name.match(/\.ai$/i);
    });

    var subfolders = folder.getFiles(function(file) {
        return file instanceof Folder;
    });

    for (var i = 0; i < subfolders.length; i++) {
        files = files.concat(getAIFiles(subfolders[i]));
    }

    return files;
}

var srcFiles = getAIFiles(srcFolder);

// Function to change the file extension of placed items from .psd to .png
function changeFileExtensionToPNG() {
    var doc = app.activeDocument; // Get the active document

    for (var e = doc.placedItems.length - 1; e >= 0; e--) {
        var placedItem = doc.placedItems[e];

        // Only process items that are not hidden
        if (!placedItem.hidden) {
            var currentPath = placedItem.file.fullName; // Get the full path of the current linked file

            // Replace the file extension from .psd to .png using substring checking
            var lowerPath = currentPath.toLowerCase();
            if (lowerPath.substring(lowerPath.length - 4) === ".psd" || lowerPath.substring(lowerPath.length - 4) === ".psb") {
                var newPath = currentPath.substring(0, currentPath.length - 4) + ".png";

                // Create a new File object with the new path
                var newFile = new File(newPath);

                // Check if the new PNG file exists
                if (newFile.exists) {
                    try {
                        // Relink to the new PNG file
                        placedItem.file = newFile;
                    } catch (error) {
                        alert("Failed to relink " + placedItem.file.name + " to .png\nError: " + error.message);
                    }
                } else {
                    alert("File does not exist: " + newPath);
                }
            }
        }

        app.redraw(); // Redraw the document to reflect changes
    }
}




// Loop through the source files
for (var i = 0; i < srcFiles.length; i++) {
    // Open the current file
    var doc = app.open(srcFiles[i]);

    // Run the function to change file extensions
    changeFileExtensionToPNG();


    // Save the document
    doc.save();

    // Close the document
    doc.close();
}

alert("All files have been processed!");


