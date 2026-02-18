# VideoStream - Video Platform

A full-featured video platform built with vanilla JavaScript and localStorage for data persistence. Ready to be connected to a backend API.

## Features

- ✅ User Authentication (Login/Signup)
- ✅ Video Upload (for logged-in users)
- ✅ Video Viewing
- ✅ Bookmarks (for logged-in users)
- ✅ Annotations (for logged-in users)
- ✅ Admin Dashboard (view all videos, bookmarks, annotations)

## Getting Started

1. Open `index.html` in a web browser
2. Create an account or log in
3. Upload videos, bookmark them, and add annotations!

## Default Admin Account

To create an admin account, sign up with email: `admin@admin.com`
This will automatically grant admin privileges.

## Project Structure

- `index.html` - Home page with video listings
- `auth.html` - Login/Signup page
- `upload.html` - Video upload page (requires login)
- `video.html` - Video viewing page with annotations
- `admin.html` - Admin dashboard (admin only)
- `app.js` - Core data management system (localStorage-based API)
- `index.css`, `auth.css`, `upload.css`, `video.css`, `admin.css` - Styling files

## Backend Integration

The application is structured to easily connect to a backend API. The `app.js` file contains an `AppData` class that simulates API calls using localStorage.

### To connect to a real backend:

1. Replace methods in `AppData` class with actual API calls
2. Example transformation:

```javascript
// Current (localStorage):
createVideo(videoData) {
  const videos = this.getVideos();
  // ... localStorage logic
}

// Backend version:
async createVideo(videoData) {
  const response = await fetch('/api/videos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(videoData)
  });
  return await response.json();
}
```

### API Endpoints Needed:

- `POST /api/users` - Create user
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/videos` - Get all videos
- `POST /api/videos` - Upload video
- `GET /api/videos/:id` - Get video by ID
- `POST /api/bookmarks` - Create bookmark
- `DELETE /api/bookmarks/:videoId` - Delete bookmark
- `GET /api/bookmarks` - Get bookmarks
- `POST /api/annotations` - Create annotation
- `GET /api/annotations/:videoId` - Get video annotations
- `DELETE /api/annotations/:id` - Delete annotation

## Notes

- **Videos are stored in IndexedDB** - This allows videos to persist across browser sessions and be played without a backend! Videos are stored as blobs in the browser's IndexedDB database.
- **Video Storage**: IndexedDB can store large video files. Videos will persist until the user clears their browser data.
