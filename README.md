# TikTok Clone

A GitHub Pages app that mimics TikTok's video scrolling functionality. Features full-screen video playback with smooth scroll navigation between videos.

## Features

- 🎥 Full-screen video playback (fits without cropping)
- 📱 Mobile-first responsive design
- 🖱️ Scroll navigation (mouse wheel + touch gestures)
- ⌨️ Keyboard navigation (arrow keys, spacebar)
- 🎮 Play/pause controls
- 📊 Progress bar
- 🔄 Auto-loop videos
- 🔊 Sound enabled automatically (user interaction may be required for autoplay)
- ⚡ Smooth transitions

## Demo

[View Live Demo](https://yourusername.github.io/repository-name/)

## How to Use

### Navigation
- **Scroll up/down** or **swipe up/down** to navigate between videos
- **Click anywhere** on video to play/pause
- **Arrow keys** (↑/↓) to navigate, **Spacebar** to play/pause
- **Continuous loop**: Navigation wraps around from last video back to first video

### Controls
- Videos always attempt to start playing automatically
- If browser blocks autoplay, tap the play button to start playback
- Click or tap anywhere on video to play/pause
- Progress bar shows current video progress
- Videos auto-loop when they finish

## Setup and Deployment

### 1. Clone or Download
```bash
git clone https://github.com/yourusername/tiktok-clone.git
cd tiktok-clone
```

### 2. Add Your Videos

**Automated Manifest System (Recommended)**

1. **Drop video files** into the `videos/` folder
2. **Run the generator script**:
   ```bash
   node generate_manifest.js
   ```
3. **The script automatically creates** `videos/manifest.json`

**Manual Option:**

Edit `videos/manifest.json` directly:

```json
[
  "video1.mp4",
  "video2.mp4",
  "funny_cat.mp4",
  "dance_trend.mp4"
]
```

**External URLs Option:**

Modify `app.js` in the `loadVideoManifest()` method:

```javascript
// Replace the fetch with:
return [
    { src: 'https://your-cdn.com/video1.mp4', title: 'My Video 1', index: 0, loaded: false, failed: false },
    { src: 'https://your-cdn.com/video2.mp4', title: 'My Video 2', index: 1, loaded: false, failed: false },
    // ... add more videos
];
```

### 3. Deploy to GitHub Pages

1. Push your code to a GitHub repository
2. Go to repository Settings → Pages
3. Select "Deploy from a branch"
4. Choose "main" branch and "/ (root)" folder
5. Click Save

Your site will be available at: `https://yourusername.github.io/repository-name/`

## Video Requirements

- **Format**: MP4, WebM, OGG, MOV, AVI, MKV (MP4 recommended)
- **Resolution**: 1080x1920 (9:16 aspect ratio) works best for mobile
- **Duration**: Any length (videos auto-loop)
- **File size**: Keep under 50MB per video for optimal loading
- **Organization**: Videos listed in `videos/manifest.json`
- **Automation**: Use `node generate_manifest.js` to auto-update manifest

## Browser Support

- ✅ Chrome 66+
- ✅ Firefox 60+
- ✅ Safari 12+
- ✅ Edge 79+
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## Development

### Local Testing

Open `index.html` directly in your browser or use a local server:

```bash
# Using Python
python -m http.server 8000

# Using Node.js
npx http-server

# Then visit http://localhost:8000
```

### File Structure

```
tiktok-clone/
├── index.html          # Main HTML file
├── styles.css          # TikTok-like styling
├── app.js             # Core functionality
├── videos/            # Video files directory
│   ├── video1.mp4
│   ├── video2.mp4
│   └── README.md
└── README.md          # This file
```

## Customization

### Changing Video Sources

Edit the `videos` array in `app.js`:

```javascript
this.videos = [
    { src: 'path/to/video1.mp4', title: 'Custom Title 1' },
    { src: 'path/to/video2.mp4', title: 'Custom Title 2' },
    // Add as many as you want
];
```

### Styling Modifications

The app uses CSS custom properties. Main styles are in `styles.css`:

- `--primary-color`: Main accent color
- `--background-color`: App background
- `--text-color`: Text color

### Adding More Features

The codebase is modular. You can extend functionality by:

- Adding user profiles in `app.js`
- Implementing likes/comments UI
- Adding video upload functionality
- Integrating with a backend API

## Performance Tips

1. **Compress videos** before uploading
2. **Use appropriate resolutions** (1080p for desktop, 720p for mobile)
3. **Enable video preloading** (already implemented)
4. **Host videos on a CDN** for faster loading
5. **Limit video count** to 10-20 for optimal performance

## Troubleshooting

### Videos not loading
- Check file paths in `app.js`
- Ensure videos are in MP4 format
- Verify CORS headers if using external URLs
- Check browser console for errors

### Navigation not working
- Test on different browsers
- Check for JavaScript errors in console
- Ensure videos are properly loaded

### Mobile issues
- Videos may not autoplay on mobile (normal behavior)
- Touch events require user interaction first
- Test on actual mobile devices

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Credits

Inspired by TikTok's user interface and user experience.
