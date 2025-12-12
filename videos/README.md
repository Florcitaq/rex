# Video Files

This directory contains your video files and the `manifest.json` that tells the app which videos to load.

## Adding Videos

### Automated Method (Recommended)

1. **Drop your video files** into this `videos/` folder
2. **Run the generator** from the project root:
   ```bash
   node generate_manifest.js
   ```

The script automatically detects all video files and updates `manifest.json`.

### Manual Method

Edit `manifest.json` directly:

```json
[
  "video1.mp4",
  "video2.mp4",
  "funny_cat.mp4",
  "dance_trend.mp4"
]
```

## Supported Formats

The generator script detects these formats:
- **MP4** (.mp4) - recommended for all browsers
- **WebM** (.webm) - good compression
- **OGG** (.ogg) - Firefox optimized
- **MOV** (.mov) - Safari support
- **AVI** (.avi) - legacy support
- **MKV** (.mkv) - container format

## Video Requirements

- **Format**: MP4, WebM, OGG, MOV, AVI, or MKV
- **Resolution**: 1080x1920 (9:16 aspect ratio) recommended for mobile
- **File size**: Keep under 50MB per video for optimal loading
- **Naming**: Any filename works - the manifest system is flexible
