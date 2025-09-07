# PS Scripts

A collection of Adobe Creative Suite automation scripts for Photoshop and Illustrator workflows. These scripts help automate repetitive tasks and improve productivity in design workflows.

## 📁 Scripts Overview

### 🎨 Photoshop Scripts

#### `change-dpi-to-300/`
- **Files**: 
  - `change-dpi.jsx` - Interactive DPI changer with user selection
  - `batch-change-dpi.jsx` - Batch version for multiple files
- **Purpose**: Changes document resolution to desired DPI without altering pixel dimensions
- **Features**: 
  - Interactive dialog with preset options (72, 150, 300 PPI) and custom input
  - Batch processing capability
  - Maintains original image quality
- **Use Case**: Preparing images for print or digital specifications while maintaining original quality
- **How to Use**: Run the script on an open Photoshop document or use batch version for multiple files

#### `export layers or folders from a file as png/`
- **File**: `export layers or folders from a file as png.jsx`
- **Purpose**: Exports individual layers or folders as separate PNG files with size of the whole canvas, not trimmed.
- **Use Case**: Batch exporting design when they are on a single artboard in folders or smart objects.

#### `export-all-smart-objects-v1-2/`
- **File**: `export-all-smart-objects-v1-2.jsx`
- **Purpose**: Exports all smart objects from a Photoshop document
- **Use Case**: Extracting smart object content for reuse or modification

#### `list-all-files/`
- **File**: `list-all-files.jsx`
- **Purpose**: Recursively scans a folder and exports image metadata to a CSV
- **Features**:
  - Recurses through subfolders
  - Supports PSD, PSB, TIFF, JPEG, PNG, GIF, BMP, WEBP
  - Captures filename, file size, width, height, aspect ratio, PPI, file type, bit depth, color space
  - Skips unsupported files and continues on errors
- **Use Case**: Auditing large image libraries, preparing inventories, QA checks, or migration planning
- **How to Use**: Run in Photoshop, choose a source folder and a destination CSV file when prompted

#### `save all psds from a folder as png/`
- **File**: `save all psds from a folder as png.jsx`
- **Purpose**: Converts all PSD files in a folder to PNG format
- **Use Case**: Batch conversion of Photoshop files for web or sharing

#### `save open file as png/`
- **File**: `save open file as png.jsx`
- **Purpose**: Saves the currently active document as a PNG next to the original file
- **Notes**:
  - Overwrites existing file if present
  - Requires the document to be saved (has a file path)
  - PNG is saved non-interlaced

#### `save open file as jpg/`
- **File**: `save open file as jpg.jsx`
- **Purpose**: Saves the currently active document as a high-quality JPEG next to the original file
- **Notes**:
  - Overwrites existing file if present
  - Requires the document to be saved (has a file path)
  - Uses quality 12, Baseline (Standard), embeds color profile
  - Temporarily converts to 8-bit RGB if needed for JPEG, then attempts to restore original mode/bit depth

### 🖼️ Illustrator Scripts

#### `batch-embed-all-links-illustrator/`
- **Files**: 
  - `step1 PS psd to png and resize all images to fit-v2.jsx` - Step 1: Convert PSD/PSB to PNG and resize images
  - `step2 AI batch-embed-all-links-illustrator-v2.jsx` - Step 2: Update Illustrator links to use PNG files
- **Purpose**: Two-step process to convert PSD links to PNG in Illustrator documents
- **Process**:
  1. **Step 1**: Converts PSD/PSB files to PNG format and resizes images to fit specified dimensions
  2. **Step 2**: Updates Illustrator documents to use the new PNG files instead of PSD links
- **Features**: 
  - Interactive size selection dialog
  - Recursively processes all AI files in selected folder
  - Converts PSD/PSB links to PNG format
  - Handles nested subfolders
  - Image compression for smaller file sizes
- **Use Case**: Preparing Illustrator files for sharing by converting linked PSD files to optimized PNG format

## 🚀 How to Use

### For Photoshop Scripts:
1. Open Photoshop
2. Go to `File > Scripts > Browse...`
3. Navigate to the desired script folder
4. Select the `.jsx` file
5. Follow any prompts or instructions

### For Illustrator Scripts:
1. Open Illustrator
2. Go to `File > Scripts > Other Script...`
3. Navigate to the desired script folder
4. Select the `.jsx` file
5. Follow any prompts or instructions

## 📋 Requirements

- Adobe Photoshop (for Photoshop scripts)
- Adobe Illustrator (for Illustrator scripts)
- Compatible with recent versions of Adobe Creative Suite

## 🔧 Script Details

Each script is designed to handle specific automation tasks:

- **DPI Conversion**: Maintains image quality while adjusting resolution
- **Layer Export**: Streamlines the process of exporting multiple design elements
- **Smart Object Export**: Extracts reusable components from complex documents
- **Batch Conversion**: Processes multiple files automatically
- **Link Embedding**: Prepares files for sharing by embedding external assets

## 📝 Notes

- Always backup your files before running automation scripts
- Some scripts may require specific document setups or conditions
- Test scripts on sample files before using on important projects
- Scripts are written in ExtendScript (JSX) format

## 🤝 Contributing

Feel free to modify these scripts for your specific needs. Each script is self-contained and can be customized for different workflows.

## 📄 License

These scripts are provided as-is for personal and professional use. Modify and distribute as needed for your projects.

---

*Created for streamlining Adobe Creative Suite workflows and improving productivity in design processes.*
