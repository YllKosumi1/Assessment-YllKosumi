let heroVideoId = null;

function updateUI() {
  const isLoggedIn = appData.isLoggedIn();
  const user = appData.getCurrentUser();

  document.getElementById('loginBtn').style.display = isLoggedIn ? 'none' : 'inline-block';
  document.getElementById('logoutBtn').style.display = isLoggedIn ? 'inline-block' : 'none';
  document.getElementById('uploadBtn').style.display = isLoggedIn ? 'inline-block' : 'none';
  document.getElementById('adminBtn').style.display = isLoggedIn && appData.isAdmin() ? 'inline-block' : 'none';

  if (isLoggedIn && user) {
    document.getElementById('userInfo').textContent = `${user.name} ${user.surname}`;
    document.getElementById('userInfo').style.display = 'inline-block';
  } else {
    document.getElementById('userInfo').style.display = 'none';
  }
}

function loadVideos() {
  const videos = appData.getVideos();
  const trending = [...videos].sort((a, b) => b.views - a.views).slice(0, 4);
  const recent = [...videos].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 4);

  if (trending.length > 0) {
    const heroVideo = trending[0];
    heroVideoId = heroVideo.id;
    document.getElementById('heroTitle').textContent = heroVideo.title;
    document.getElementById('heroDescription').textContent = `By ${heroVideo.uploaderName} • ${formatViews(heroVideo.views)} views`;
    document.getElementById('heroWatchBtn').style.display = 'inline-block';
    document.getElementById('heroUploadBtn').style.display = 'none';
  } else {
    document.getElementById('heroTitle').textContent = 'Welcome to VideoStream';
    document.getElementById('heroDescription').textContent = 'Upload and share your videos with the community';
    document.getElementById('heroWatchBtn').style.display = 'none';
    document.getElementById('heroUploadBtn').style.display = appData.isLoggedIn() ? 'inline-block' : 'none';
  }

  const trendingDiv = document.getElementById('trendingVideos');
  if (trending.length === 0) {
    trendingDiv.innerHTML = '<p style="color: #777; padding: 20px;">No videos yet. Be the first to upload!</p>';
  } else {
    trendingDiv.innerHTML = trending.map(createVideoCard).join('');
  }

  const recentDiv = document.getElementById('recentVideos');
  if (recent.length === 0) {
    recentDiv.innerHTML = '<p style="color: #777; padding: 20px;">No videos yet. Be the first to upload!</p>';
  } else {
    recentDiv.innerHTML = recent.map(createVideoCard).join('');
  }
}

function createVideoCard(video) {
  return `
    <div class="card" onclick="window.location.href='video.html?id=${video.id}'" style="cursor: pointer;">
      <div class="card-img">
        <img src="${video.thumbnailUrl || 'https://via.placeholder.com/400x300?text=Video'}" />
        <span class="card-duration">--:--</span>
      </div>
      <div class="card-body">
        <h3>${video.title}</h3>
        <p>${formatViews(video.views)} views</p>
      </div>
    </div>
  `;
}

function watchHeroVideo() {
  if (heroVideoId) window.location.href = `video.html?id=${heroVideoId}`;
}

function handleLogout() {
  appData.logoutUser();
  updateUI();
  loadVideos();
}

document.addEventListener('DOMContentLoaded', () => {
  updateUI();
  loadVideos();
});

