// Photoshop JSX Script to Change DPI with User Selection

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

// Check if there is an open document
if (app.documents.length > 0) {
    var doc = app.activeDocument;
    
    // Show PPI selection dialog
    var targetPPI = showPPIDialog();
    
    if (targetPPI !== null) {
        // Current resolution
        var currentResolution = doc.resolution;
        
        // Change the resolution to selected PPI without resampling
        doc.resizeImage(null, null, targetPPI, ResampleMethod.NONE);
        
        alert("Resolution changed to " + targetPPI + " PPI successfully!");
    }
} else {
    alert("Please open a document first.");
}
