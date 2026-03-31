# Habit Tracker PWA

A production-ready Progressive Web App for tracking daily habits and building positive routines.

## Features

✅ **Offline Support** - Works completely offline thanks to Service Worker caching
✅ **Installable** - Can be installed as a native-like app on web, iOS, and Android
✅ **Local Storage** - All data is stored locally on your device
✅ **Responsive Design** - Works seamlessly on desktop, tablet, and mobile
✅ **Fast & Lightweight** - Minimal dependencies, optimized performance
✅ **Accessible** - WCAG compliant with keyboard navigation support

## Installation

### As a Web App (Recommended)

1. Open the app in your web browser
2. Look for the "Install" button (or app icon with a + symbol)
3. Click install and confirm
4. The app will be added to your home screen/app drawer

### Manual Setup

1. Clone or download all files to your server
2. Ensure all files are served over HTTPS (required for PWA)
3. Open `index.html` in your browser
4. The app will automatically register the Service Worker

## File Structure

```
habit-tracker/
├── index.html          # Main HTML structure
├── style.css           # Complete styling and responsive design
├── script.js           # Application logic and state management
├── sw.js               # Service Worker for offline support
├── manifest.json       # PWA manifest configuration
└── manifest.js         # (empty - can be deleted)
```

## Usage

### Adding Habits

1. Click **+ New Habits** button
2. Fill in the habit details:
   - **Habit Name**: What you want to track
   - **Frequency**: Daily, Weekly, or Monthly
   - **Category**: Health, Learning, Productivity, or Personal Development
3. Click **Add Habit** to save

### Adding Popular Habits

1. Click **Browse Popular Habits**
2. Select from preset popular habits
3. The habit is added with default daily frequency

### Tracking Todos

- Check the checkbox next to a todo item when completed
- The item will highlight with a green background

## Technical Details

### Service Worker

The app includes a Service Worker that:
- Caches essential assets on first load
- Serves cached content when offline
- Automatically updates cache when online
- Provides seamless offline experience

### Local Storage

All data is stored in browser's localStorage:
- **habits**: Array of habit objects with metadata
- **todos**: Array of todo items with completion status

### Browser Support

- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Partial support (iOS 11.3+, macOS 14+)
- Internet Explorer: Not supported

## Production Deployment

### HTTPS Requirement

PWAs require HTTPS. Before deploying:

1. Obtain an SSL certificate (Let's Encrypt is free)
2. Configure your server to serve over HTTPS
3. Update links in manifest.json if needed

### Server Configuration

Make sure your server:
- Serves `manifest.json` with `Content-Type: application/manifest+json`
- Serves `sw.js` with correct CORS headers
- Sets proper cache headers for assets
- Enables gzip compression

### Example Nginx Configuration

```nginx
server {
    listen 443 ssl http2;
    server_name yourdomain.com;
    
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    
    root /path/to/habit-tracker;
    
    # Cache manifest and SW
    location ~* \.(json|js)$ {
        add_header Cache-Control "public, max-age=3600";
    }
    
    # Cache static assets
    location ~* \.(css|png|jpg|svg)$ {
        add_header Cache-Control "public, max-age=604800";
    }
    
    # Always serve index.html for SPA
    location / {
        try_files $uri /index.html =404;
    }
}
```

## Customization

### Modify Colors

Edit the CSS variables in `style.css`:

```css
:root {
    --accent-orange: #FFB37C;  /* Change app accent color */
    --bg-color: #F8F9FA;       /* Change background */
    --card-bg: #FFFFFF;        /* Change card background */
}
```

### Add Custom Icons

Replace the SVG icons in `manifest.json` with your own images:

```json
{
    "src": "/path/to/icon-192.png",
    "sizes": "192x192",
    "type": "image/png"
}
```

### Integrate Real Data

Modify `script.js` to connect with a backend API:

```javascript
async saveHabitsToServer(habits) {
    const response = await fetch('/api/habits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(habits)
    });
    return response.json();
}
```

## Browser DevTools

### Testing Offline Mode

1. Open DevTools (F12)
2. Go to Application tab → Service Workers
3. Check "Offline" checkbox
4. App continues to work offline

### Testing Installation

1. Open DevTools → Application
2. Check Manifest tab for validation
3. Test installation on mobile devices

## Troubleshooting

### Service Worker Not Registering

- Make sure you're on HTTPS
- Check browser console for errors
- Clear Application cache and reload

### Data Not Persisting

- Check if localStorage is enabled
- Verify browser privacy settings
- Check storage quota hasn't been exceeded

### Installation Not Available

- Ensure HTTPS is enabled
- Verify manifest.json is valid
- Try on a mobile device (desktop experience varies)

## Performance Optimization

Current optimizations:

✅ Minimalist design reduces file sizes
✅ Service Worker caching reduces network requests
✅ One-page app model eliminates navigation overhead
✅ Grid layout provides fast rendering
✅ localStorage avoids database overhead

## Security

- No external dependencies (except Google Fonts)
- No API keys or sensitive data in code
- No third-party tracking
- All data stored locally
- CORS headers configured properly

## Future Enhancements

- [ ] Cloud sync for multiple devices
- [ ] Habit statistics and graphs
- [ ] Reminders and notifications
- [ ] Dark mode support
- [ ] Multi-language support
- [ ] Export data as CSV/PDF
- [ ] Social sharing features

## License

Free to use and modify for personal or commercial projects.

## Support

For issues or feature requests, contact support or submit a bug report.
