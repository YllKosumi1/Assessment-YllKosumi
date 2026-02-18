let currentVideo = null;
let currentVideoId = null;

function getVideoIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('id');
}

async function loadVideo() {
  const videoId = getVideoIdFromUrl();
  if (!videoId) {
    alert('Video ID not found');
    window.location.href = 'index.html';
    return;
  }

  currentVideoId = videoId;
  document.getElementById('videoTitle').textContent = 'Loading...';
  document.getElementById('videoDescription').textContent = 'Please wait...';

  currentVideo = await appData.getVideoById(videoId);
  if (!currentVideo) {
    alert('Video not found');
    window.location.href = 'index.html';
    return;
  }

  const videoPlayer = document.getElementById('videoPlayer');
  if (!currentVideo.videoUrl) {
    alert('Video file not found. It may have been deleted.');
    window.location.href = 'index.html';
    return;
  }
  videoPlayer.src = currentVideo.videoUrl;

  document.getElementById('videoTitle').textContent = currentVideo.title;
  document.getElementById('videoDescription').textContent = currentVideo.title;
  document.getElementById('videoUploader').textContent = currentVideo.uploaderName;
  document.getElementById('videoViews').textContent = formatViews(currentVideo.views);
  document.getElementById('videoDate').textContent = formatDate(currentVideo.createdAt);

  appData.incrementVideoViews(videoId);
  updateBookmarkState();
  updateDeleteButton();
  loadAnnotations();
}

function updateDeleteButton() {
  const canDelete = appData.canDeleteVideo(currentVideoId);
  const deleteBtn = document.getElementById('deleteBtn');
  deleteBtn.style.display = canDelete ? 'inline-flex' : 'none';
}

async function deleteVideo() {
  if (!confirm('Are you sure you want to delete this video? This action cannot be undone.')) return;

  try {
    const result = await appData.deleteVideo(currentVideoId);
    if (result.success) {
      alert('Video deleted successfully');
      window.location.href = 'index.html';
    } else {
      alert(result.error);
    }
  } catch (error) {
    alert('Error deleting video: ' + error.message);
  }
}

function updateBookmarkState() {
  const isBookmarked = appData.isBookmarked(currentVideoId);
  const btn = document.getElementById('bookmarkBtn');
  const text = document.getElementById('bookmarkText');
  if (isBookmarked) {
    btn.classList.add('active-bookmark');
    text.textContent = 'Bookmarked';
  } else {
    btn.classList.remove('active-bookmark');
    text.textContent = 'Bookmark';
  }
}

function toggleBookmark() {
  if (!appData.isLoggedIn()) {
    alert('Please log in to bookmark videos');
    window.location.href = 'auth.html';
    return;
  }

  const isBookmarked = appData.isBookmarked(currentVideoId);
  const result = isBookmarked ? appData.deleteBookmark(currentVideoId) : appData.createBookmark(currentVideoId);
  if (result.success) updateBookmarkState();
  else alert(result.error);
}

function loadAnnotations() {
  const annotations = appData.getVideoAnnotations(currentVideoId);
  const listDiv = document.getElementById('annotationsList');
  const countSpan = document.getElementById('annotationCount');
  countSpan.textContent = annotations.length;

  if (annotations.length === 0) {
    listDiv.innerHTML = '<p style="color: #777; text-align: center; padding: 20px;">No annotations yet</p>';
    return;
  }

  listDiv.innerHTML = annotations
    .map((ann) => {
      const canDelete = appData.getCurrentUser() && (appData.getCurrentUser().id === ann.userId || appData.isAdmin());
      return `
        <div class="annotation-item" style="background: #f9f6f1; padding: 15px; margin-bottom: 15px; border-radius: 10px; border-left: 3px solid #2e2f33;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
            <strong>${ann.userName}</strong>
            <span style="color: #777; font-size: 12px;">${formatDate(ann.createdAt)} • ${formatDuration(ann.timestamp)}</span>
          </div>
          <p style="margin: 0; color: #333;">${ann.text}</p>
          ${canDelete ? `<button onclick="deleteAnnotation('${ann.id}')" style="margin-top: 8px; padding: 5px 10px; background: #fee; color: #c33; border: none; border-radius: 5px; cursor: pointer; font-size: 12px;">Delete</button>` : ''}
        </div>
      `;
    })
    .join('');
}

function addAnnotation() {
  if (!appData.isLoggedIn()) {
    alert('Please log in to add annotations');
    window.location.href = 'auth.html';
    return;
  }

  const text = document.getElementById('annotationText').value.trim();
  const videoPlayer = document.getElementById('videoPlayer');
  const timestamp = videoPlayer.currentTime || 0;
  if (!text) {
    alert('Please enter annotation text');
    return;
  }

  const result = appData.createAnnotation(currentVideoId, text, timestamp);
  if (result.success) {
    document.getElementById('annotationText').value = '';
    loadAnnotations();
  } else {
    alert(result.error);
  }
}

function deleteAnnotation(annotationId) {
  if (!confirm('Are you sure you want to delete this annotation?')) return;
  const result = appData.deleteAnnotation(annotationId);
  if (result.success) loadAnnotations();
  else alert(result.error);
}

function updateCurrentTime() {
  const videoPlayer = document.getElementById('videoPlayer');
  const timeSpan = document.getElementById('currentTime');
  if (videoPlayer && timeSpan) timeSpan.textContent = formatDuration(videoPlayer.currentTime || 0);
}

function updateUI() {
  const isLoggedIn = appData.isLoggedIn();
  const user = appData.getCurrentUser();

  document.getElementById('guestBox').style.display = isLoggedIn ? 'none' : 'block';
  document.getElementById('formBox').style.display = isLoggedIn ? 'block' : 'none';
  document.getElementById('loginBtn').style.display = isLoggedIn ? 'none' : 'inline-block';
  document.getElementById('logoutBtn').style.display = isLoggedIn ? 'inline-block' : 'none';

  if (isLoggedIn && user) {
    document.getElementById('userInfo').textContent = `${user.name} ${user.surname}`;
    document.getElementById('userInfo').style.display = 'inline-block';
  } else {
    document.getElementById('userInfo').style.display = 'none';
  }

  const bookmarkBtn = document.getElementById('bookmarkBtn');
  bookmarkBtn.style.opacity = isLoggedIn ? '1' : '0.5';
  bookmarkBtn.style.cursor = isLoggedIn ? 'pointer' : 'not-allowed';

  if (currentVideoId) updateDeleteButton();
}

function handleLogout() {
  appData.logoutUser();
  updateUI();
  loadAnnotations();
  updateBookmarkState();
}

document.addEventListener('DOMContentLoaded', () => {
  loadVideo();
  updateUI();

  const videoPlayer = document.getElementById('videoPlayer');
  if (videoPlayer) videoPlayer.addEventListener('timeupdate', updateCurrentTime);
});

