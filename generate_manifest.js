const fs = require('fs');
const path = require('path');

const videoDir = path.join(__dirname, 'videos');

// Filter for common video file extensions
const videoExtensions = ['.mp4', '.webm', '.ogg', '.mov', '.avi', '.mkv'];
const files = fs.readdirSync(videoDir)
    .filter(file => {
        const ext = path.extname(file).toLowerCase();
        return videoExtensions.includes(ext);
    })
    .sort(); // Sort alphabetically for consistent ordering

// Write the manifest
const manifestPath = path.join(videoDir, 'manifest.json');
fs.writeFileSync(manifestPath, JSON.stringify(files, null, 2));

console.log(`✅ Manifest updated with ${files.length} videos:`);
files.forEach(file => console.log(`   - ${file}`));
console.log(`\n📄 Saved to: ${manifestPath}`);
