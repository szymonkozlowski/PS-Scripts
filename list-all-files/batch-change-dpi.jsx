// Photoshop JSX Script to Batch Change DPI with User Selection

#target photoshop
app.bringToFront();

// Function to create and show the PPI selection dialog
function showPPIDialog() {
    var dialog = new Window("dialog", "Select PPI");
    dialog.orientation = "column";
    dialog.alignChildren = "fill";
    
    // Add some spacing
    dialog.add("statictext", undefined, "Select the desired PPI:");
    
    // Radio button group
    var radioGroup = dialog.add("group");
    radioGroup.orientation = "column";
    radioGroup.alignChildren = "left";
    
    var radio72 = radioGroup.add("radiobutton", undefined, "72 PPI");
    var radio150 = radioGroup.add("radiobutton", undefined, "150 PPI");
    var radio300 = radioGroup.add("radiobutton", undefined, "300 PPI (Default)");
    var radioCustom = radioGroup.add("radiobutton", undefined, "Custom PPI:");
    
    // Set 300 as default
    radio300.value = true;
    
    // Custom PPI input field
    var customGroup = dialog.add("group");
    customGroup.orientation = "row";
    customGroup.alignChildren = "left";
    customGroup.add("statictext", undefined, "Custom PPI:");
    var customPPI = customGroup.add("edittext", undefined, "300");
    customPPI.characters = 10;
    
    // Initially disable custom field
    customPPI.enabled = false;
    
    // Event handlers for radio buttons
    radio72.onClick = function() {
        customPPI.enabled = false;
    };
    
    radio150.onClick = function() {
        customPPI.enabled = false;
    };
    
    radio300.onClick = function() {
        customPPI.enabled = false;
    };
    
    radioCustom.onClick = function() {
        customPPI.enabled = true;
        customPPI.active = true;
    };
    
    // Buttons
    var buttonGroup = dialog.add("group");
    buttonGroup.orientation = "row";
    buttonGroup.alignChildren = "center";
    var okButton = buttonGroup.add("button", undefined, "OK");
    var cancelButton = buttonGroup.add("button", undefined, "Cancel");
    
    // Set default button
    okButton.active = true;
    
    // Show dialog and get result
    var result = dialog.show();
    
    if (result == 1) { // OK button clicked
        var selectedPPI;
        
        if (radio72.value) {
            selectedPPI = 72;
        } else if (radio150.value) {
            selectedPPI = 150;
        } else if (radio300.value) {
            selectedPPI = 300;
        } else if (radioCustom.value) {
            selectedPPI = parseInt(customPPI.text);
            if (isNaN(selectedPPI) || selectedPPI <= 0) {
                alert("Please enter a valid PPI value.");
                return null;
            }
        }
        
        return selectedPPI;
    }
    
    return null; // Cancel or dialog closed
}

// Recursively get all the image files (PSD, PNG, JPG) in the source folder and its subfolders
function getImageFiles(folder) {
    var files = folder.getFiles(function(file) {
        return file instanceof File && file.name.match(/\.(psd|png|jpg|jpeg)$/i);
    });

    var subfolders = folder.getFiles(function(file) {
        return file instanceof Folder;
    });

    for (var i = 0; i < subfolders.length; i++) {
        files = files.concat(getImageFiles(subfolders[i]));
    }

    return files;
}

// Main execution
// Set the source folder path
var srcFolder = Folder.selectDialog("Select the source folder containing image files (PSD, PNG, JPG):");

if (srcFolder != null) {
    // Show PPI selection dialog
    var targetPPI = showPPIDialog();
    
    if (targetPPI !== null) {
        // Get all image files in the folder and subfolders
        var srcFiles = getImageFiles(srcFolder);
        
        if (srcFiles.length > 0) {
            var processedCount = 0;
            var errorCount = 0;
            
            // Loop through the source files
            for (var i = 0; i < srcFiles.length; i++) {
                try {
                    // Open the current file
                    var doc = app.open(srcFiles[i]);
                    
                    // Change the resolution to selected PPI without resampling
                    doc.resizeImage(null, null, targetPPI, ResampleMethod.NONE);
                    
                    // Save the document
                    doc.save();
                    
                    // Close the document
                    doc.close();
                    
                    processedCount++;
                } catch (error) {
                    errorCount++;
                    alert("Error processing file: " + srcFiles[i].name + "\nError: " + error.message);
                }
            }
            
            // Show final results
            var message = "Batch processing complete!\n\n";
            message += "Files processed: " + processedCount + "\n";
            message += "Errors: " + errorCount + "\n";
            message += "Target PPI: " + targetPPI;
            
            alert(message);
        } else {
            alert("No image files (PSD, PNG, JPG) found in the selected folder.");
        }
    }
} else {
    alert("No folder selected.");
}
