class VideoStorage {
  constructor() {
    this.dbName = 'VideoStreamDB';
    this.dbVersion = 1;
    this.storeName = 'videos';
    this.db = null;
    this.supported = typeof indexedDB !== 'undefined';
  }

  async init() {
    if (!this.supported) {
      throw new Error('IndexedDB is not supported in this browser');
    }
    
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(this.storeName)) {
          db.createObjectStore(this.storeName);
        }
      };
    });
  }

  async storeVideo(videoId, videoBlob) {
    if (!this.supported) {
      throw new Error('IndexedDB is not supported. Videos cannot be stored.');
    }
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const request = store.put(videoBlob, videoId);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async getVideo(videoId) {
    if (!this.supported) {
      return null;
    }
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([this.storeName], 'readonly');
      const store = transaction.objectStore(this.storeName);
      const request = store.get(videoId);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const blob = request.result;
        if (blob) {
          resolve(URL.createObjectURL(blob));
        } else {
          resolve(null);
        }
      };
    });
  }

  async deleteVideo(videoId) {
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const request = store.delete(videoId);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }
}

class AppData {
  constructor() {
    this.videoStorage = new VideoStorage();
    this.initStorage();
    this.videoStorage.init().catch(err => {
      console.error('Failed to initialize IndexedDB:', err);
    });
  }

  initStorage() {
    if (!localStorage.getItem('users')) {
      localStorage.setItem('users', JSON.stringify([]));
    }
    if (!localStorage.getItem('videos')) {
      localStorage.setItem('videos', JSON.stringify([]));
    }
    if (!localStorage.getItem('bookmarks')) {
      localStorage.setItem('bookmarks', JSON.stringify([]));
    }
    if (!localStorage.getItem('annotations')) {
      localStorage.setItem('annotations', JSON.stringify([]));
    }
    if (!localStorage.getItem('currentUser')) {
      localStorage.setItem('currentUser', JSON.stringify(null));
    }
  }

  getUsers() {
    return JSON.parse(localStorage.getItem('users') || '[]');
  }

  createUser(userData) {
    const users = this.getUsers();
    if (users.find(u => u.email === userData.email)) {
      return { success: false, error: 'Email already exists' };
    }
    
    const newUser = {
      id: Date.now().toString(),
      name: userData.name,
      surname: userData.surname,
      email: userData.email,
      password: userData.password,
      role: userData.email === 'admin@admin.com' ? 'admin' : 'user',
      createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    return { success: true, user: newUser };
  }

  loginUser(email, password) {
    const users = this.getUsers();
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
      const { password, ...userWithoutPassword } = user;
      localStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));
      return { success: true, user: userWithoutPassword };
    }
    
    return { success: false, error: 'Invalid email or password' };
  }

  logoutUser() {
    localStorage.setItem('currentUser', JSON.stringify(null));
  }

  getCurrentUser() {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
  }

  isLoggedIn() {
    return this.getCurrentUser() !== null;
  }

  isAdmin() {
    const user = this.getCurrentUser();
    return user && user.role === 'admin';
  }

  getVideos() {
    return JSON.parse(localStorage.getItem('videos') || '[]');
  }

  async getVideosWithUrls() {
    const videos = this.getVideos();
    const videosWithUrls = await Promise.all(
      videos.map(async (video) => {
        try {
          const blobUrl = await this.videoStorage.getVideo(video.id);
          return { ...video, videoUrl: blobUrl || '' };
        } catch (error) {
          console.error(`Error loading video ${video.id}:`, error);
          return { ...video, videoUrl: '' };
        }
      })
    );
    return videosWithUrls;
  }

  async createVideo(videoData) {
    const videos = this.getVideos();
    const user = this.getCurrentUser();
    
    if (!user) {
      return { success: false, error: 'Must be logged in to upload videos' };
    }

    const videoId = Date.now().toString();
    
    if (videoData.videoBlob) {
      try {
        await this.videoStorage.storeVideo(videoId, videoData.videoBlob);
      } catch (error) {
        return { success: false, error: 'Failed to store video: ' + error.message };
      }
    }

    const newVideo = {
      id: videoId,
      title: videoData.title,
      videoUrl: '', // Will be generated when loading from IndexedDB
      thumbnailUrl: videoData.thumbnailUrl || '',
      uploaderId: user.id,
      uploaderName: `${user.name} ${user.surname}`,
      views: 0,
      createdAt: new Date().toISOString()
    };

    videos.push(newVideo);
    localStorage.setItem('videos', JSON.stringify(videos));
    return { success: true, video: newVideo };
  }

  async getVideoById(id) {
    const videos = this.getVideos();
    const video = videos.find(v => v.id === id);
    
    if (video) {
      try {
        const blobUrl = await this.videoStorage.getVideo(id);
        if (blobUrl) {
          video.videoUrl = blobUrl;
        }
      } catch (error) {
        console.error('Error loading video from IndexedDB:', error);
      }
    }
    
    return video;
  }

  incrementVideoViews(videoId) {
    const videos = this.getVideos();
    const video = videos.find(v => v.id === videoId);
    if (video) {
      video.views++;
      localStorage.setItem('videos', JSON.stringify(videos));
    }
  }

  async deleteVideo(videoId) {
    const videos = this.getVideos();
    const user = this.getCurrentUser();
    
    if (!user) {
      return { success: false, error: 'Must be logged in to delete videos' };
    }

    const video = videos.find(v => v.id === videoId);
    if (!video) {
      return { success: false, error: 'Video not found' };
    }

    if (user.role !== 'admin' && video.uploaderId !== user.id) {
      return { success: false, error: 'Not authorized to delete this video' };
    }

    try {
      await this.videoStorage.deleteVideo(videoId);
    } catch (error) {
      console.error('Error deleting video from IndexedDB:', error);
    }

    const filtered = videos.filter(v => v.id !== videoId);
    localStorage.setItem('videos', JSON.stringify(filtered));

    const bookmarks = this.getBookmarks();
    const filteredBookmarks = bookmarks.filter(b => b.videoId !== videoId);
    localStorage.setItem('bookmarks', JSON.stringify(filteredBookmarks));

    const annotations = this.getAnnotations();
    const filteredAnnotations = annotations.filter(a => a.videoId !== videoId);
    localStorage.setItem('annotations', JSON.stringify(filteredAnnotations));

    return { success: true };
  }

  canDeleteVideo(videoId) {
    const user = this.getCurrentUser();
    if (!user) return false;

    const video = this.getVideos().find(v => v.id === videoId);
    if (!video) return false;

    return user.role === 'admin' || video.uploaderId === user.id;
  }

  getBookmarks() {
    return JSON.parse(localStorage.getItem('bookmarks') || '[]');
  }

  createBookmark(videoId) {
    const bookmarks = this.getBookmarks();
    const user = this.getCurrentUser();
    
    if (!user) {
      return { success: false, error: 'Must be logged in to create bookmarks' };
    }

    if (bookmarks.find(b => b.userId === user.id && b.videoId === videoId)) {
      return { success: false, error: 'Video already bookmarked' };
    }

    const video = this.getVideoById(videoId);
    if (!video) {
      return { success: false, error: 'Video not found' };
    }

    const newBookmark = {
      id: Date.now().toString(),
      userId: user.id,
      userName: `${user.name} ${user.surname}`,
      videoId: videoId,
      videoTitle: video.title,
      createdAt: new Date().toISOString()
    };

    bookmarks.push(newBookmark);
    localStorage.setItem('bookmarks', JSON.stringify(bookmarks));
    return { success: true, bookmark: newBookmark };
  }

  deleteBookmark(videoId) {
    const bookmarks = this.getBookmarks();
    const user = this.getCurrentUser();
    
    if (!user) {
      return { success: false, error: 'Must be logged in' };
    }

    const filtered = bookmarks.filter(b => !(b.userId === user.id && b.videoId === videoId));
    localStorage.setItem('bookmarks', JSON.stringify(filtered));
    return { success: true };
  }

  isBookmarked(videoId) {
    const bookmarks = this.getBookmarks();
    const user = this.getCurrentUser();
    if (!user) return false;
    return bookmarks.some(b => b.userId === user.id && b.videoId === videoId);
  }

  getUserBookmarks() {
    const bookmarks = this.getBookmarks();
    const user = this.getCurrentUser();
    if (!user) return [];
    return bookmarks.filter(b => b.userId === user.id);
  }

  getAnnotations() {
    return JSON.parse(localStorage.getItem('annotations') || '[]');
  }

  createAnnotation(videoId, text, timestamp) {
    const annotations = this.getAnnotations();
    const user = this.getCurrentUser();
    
    if (!user) {
      return { success: false, error: 'Must be logged in to create annotations' };
    }

    if (!text || text.trim() === '') {
      return { success: false, error: 'Annotation text cannot be empty' };
    }

    const video = this.getVideoById(videoId);
    if (!video) {
      return { success: false, error: 'Video not found' };
    }

    const newAnnotation = {
      id: Date.now().toString(),
      userId: user.id,
      userName: `${user.name} ${user.surname}`,
      videoId: videoId,
      videoTitle: video.title,
      text: text.trim(),
      timestamp: timestamp || 0,
      createdAt: new Date().toISOString()
    };

    annotations.push(newAnnotation);
    localStorage.setItem('annotations', JSON.stringify(annotations));
    return { success: true, annotation: newAnnotation };
  }

  getVideoAnnotations(videoId) {
    const annotations = this.getAnnotations();
    return annotations.filter(a => a.videoId === videoId).sort((a, b) => a.timestamp - b.timestamp);
  }

  deleteAnnotation(annotationId) {
    const annotations = this.getAnnotations();
    const user = this.getCurrentUser();
    
    if (!user) {
      return { success: false, error: 'Must be logged in' };
    }

    const annotation = annotations.find(a => a.id === annotationId);
    if (!annotation) {
      return { success: false, error: 'Annotation not found' };
    }

    if (user.role !== 'admin' && annotation.userId !== user.id) {
      return { success: false, error: 'Not authorized to delete this annotation' };
    }

    const filtered = annotations.filter(a => a.id !== annotationId);
    localStorage.setItem('annotations', JSON.stringify(filtered));
    return { success: true };
  }
}

const appData = new AppData();

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' });
}

function formatViews(views) {
  if (views >= 1000000) {
    return (views / 1000000).toFixed(1) + 'M';
  } else if (views >= 1000) {
    return (views / 1000).toFixed(1) + 'K';
  }
  return views.toString();
}

function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function navigateTo(page) {
  window.location.href = page;
}

function requireAuth() {
  if (!appData.isLoggedIn()) {
    navigateTo('auth.html');
    return false;
  }
  return true;
}

function requireAdmin() {
  if (!appData.isAdmin()) {
    alert('Admin access required');
    navigateTo('index.html');
    return false;
  }
  return true;
}
