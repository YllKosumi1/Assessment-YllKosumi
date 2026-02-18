if (!requireAdmin()) {
}

const tabs = document.querySelectorAll(".tab");
const contents = document.querySelectorAll(".tab-content");

tabs.forEach(tab => {
  tab.addEventListener("click", () => {
    tabs.forEach(t => t.classList.remove("active"));
    contents.forEach(c => c.classList.remove("active"));

    tab.classList.add("active");
    document.getElementById(tab.dataset.tab).classList.add("active");
  });
});

function loadAdminData() {
  const user = appData.getCurrentUser();
  if (user) {
    document.getElementById('adminUserName').textContent = `${user.name} ${user.surname}`;
  }

  loadVideos();
  loadBookmarks();
  loadAnnotations();
}

function loadVideos() {
  const videos = appData.getVideos();
  const tbody = document.getElementById('videosTableBody');
  const countSpan = document.getElementById('videosCount');

  countSpan.textContent = videos.length;

  if (videos.length === 0) {
    tbody.innerHTML = '<div class="table-row"><div colspan="7" style="text-align: center; padding: 20px; color: #777;">No videos found</div></div>';
    return;
  }

  tbody.innerHTML = videos.map(video => `
    <div class="table-row">
      <div><img src="${video.thumbnailUrl || 'https://via.placeholder.com/80x50?text=Video'}" style="width: 80px; height: 50px; object-fit: cover; border-radius: 5px;"></div>
      <div>${video.title}</div>
      <div>${video.uploaderName}</div>
      <div>${formatDate(video.createdAt)}</div>
      <div>${formatViews(video.views)}</div>
      <div><a href="video.html?id=${video.id}" style="color: #2e2f33; text-decoration: underline;">View</a></div>
      <div><button onclick="deleteVideo('${video.id}')" style="padding: 5px 10px; background: #fee; color: #c33; border: none; border-radius: 5px; cursor: pointer; font-size: 12px;">🗑️ Delete</button></div>
    </div>
  `).join('');
}

function loadBookmarks() {
  const bookmarks = appData.getBookmarks();
  const tbody = document.getElementById('bookmarksTableBody');
  const countSpan = document.getElementById('bookmarksCount');

  countSpan.textContent = bookmarks.length;

  if (bookmarks.length === 0) {
    tbody.innerHTML = '<div class="table-row"><div colspan="3" style="text-align: center; padding: 20px; color: #777;">No bookmarks found</div></div>';
    return;
  }

  tbody.innerHTML = bookmarks.map(bookmark => `
    <div class="table-row">
      <div>${bookmark.userName}</div>
      <div>${bookmark.videoTitle}</div>
      <div>${formatDate(bookmark.createdAt)}</div>
    </div>
  `).join('');
}

function loadAnnotations() {
  const annotations = appData.getAnnotations();
  const tbody = document.getElementById('annotationsTableBody');
  const countSpan = document.getElementById('annotationsCount');

  countSpan.textContent = annotations.length;

  if (annotations.length === 0) {
    tbody.innerHTML = '<div class="table-row"><div colspan="5" style="text-align: center; padding: 20px; color: #777;">No annotations found</div></div>';
    return;
  }

  tbody.innerHTML = annotations.map(annotation => `
    <div class="table-row">
      <div>${annotation.userName}</div>
      <div>${annotation.videoTitle}</div>
      <div style="max-width: 300px; overflow: hidden; text-overflow: ellipsis;">${annotation.text}</div>
      <div>${formatDuration(annotation.timestamp)}</div>
      <div>${formatDate(annotation.createdAt)}</div>
    </div>
  `).join('');
}

async function deleteVideo(videoId) {
  if (!confirm('Are you sure you want to delete this video? This will also delete all associated bookmarks and annotations.')) {
    return;
  }

  try {
    const result = await appData.deleteVideo(videoId);
    
    if (result.success) {
      alert('Video deleted successfully');
      loadAdminData();
    } else {
      alert(result.error);
    }
  } catch (error) {
    alert('Error deleting video: ' + error.message);
  }
}

function handleLogout() {
  appData.logoutUser();
  window.location.href = 'index.html';
}

document.addEventListener('DOMContentLoaded', function() {
  loadAdminData();
});
