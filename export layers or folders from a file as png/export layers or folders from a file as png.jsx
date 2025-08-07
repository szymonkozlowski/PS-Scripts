// Define the export options
var exportOptions = new PNGSaveOptions();

// Create the dialog box
var exportDialog = new Window("dialog", "Export Options");

// Create the export type radio buttons
var exportTypeGroup = exportDialog.add("group");
exportTypeGroup.alignment = "left";
exportTypeGroup.add("radiobutton", undefined, "Layers");
exportTypeGroup.add("radiobutton", undefined, "Folders");
exportTypeGroup.children[0].value = true;

// Create the OK and Cancel buttons
var buttonGroup = exportDialog.add("group");
buttonGroup.add("button", undefined, "OK");
buttonGroup.add("button", undefined, "Cancel");

// Show the dialog box and get the user's input
if (exportDialog.show() == 1) {
    // Get the user's input
    var exportType = exportTypeGroup.children[0].value ? "layer" : "folder";

    // Get all the layers in the active document
    var layers = app.activeDocument.layers;

    // Loop through all the layers
    for (var i = 0; i < layers.length; i++) {
        var layer = layers[i];
        if ((exportType == "layer" && layer.typename != "LayerSet") || (exportType == "folder" && layer.typename == "LayerSet")) {
            if(layer.parent.typename == "Document") {
                //Turn on visibility of the intended layer
                layer.visible = true;
                //Turn off visibility of all other layers
                for(var j = 0; j < layers.length; j++){
                    if(j !== i){
                        layers[j].visible = false;
                    }
                }
                var fileName = layer.name + ".png";
                var file = new File(app.activeDocument.path + "/" + fileName);
                app.activeDocument.saveAs(file, exportOptions, true, Extension.LOWERCASE);
                // Reset visibility for next iteration
                for(var j = 0; j < layers.length; j++){
                    layers[j].visible = true;
                }
            }
        }
    }
}