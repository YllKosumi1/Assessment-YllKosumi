if (!requireAuth()) {
}

const videoInput = document.getElementById("videoInput");
const titleInput = document.getElementById("titleInput");
const submitBtn = document.getElementById("submitBtn");
const uploadBox = document.getElementById("uploadBox");
const messageDiv = document.getElementById("uploadMessage");

function checkForm() {
  if (videoInput.files.length > 0 && titleInput.value.trim() !== "") {
    submitBtn.disabled = false;
    submitBtn.classList.add("active");
  } else {
    submitBtn.disabled = true;
    submitBtn.classList.remove("active");
  }
}

function showMessage(text, isError = false) {
  messageDiv.textContent = text;
  messageDiv.className = isError ? 'upload-message error' : 'upload-message success';
  messageDiv.style.display = 'block';
  setTimeout(() => {
    messageDiv.style.display = 'none';
  }, 5000);
}

videoInput.addEventListener("change", function(e) {
  checkForm();
  if (e.target.files.length > 0) {
    const file = e.target.files[0];
    if (file.size > 500 * 1024 * 1024) {
      showMessage('File size exceeds 500MB limit', true);
      videoInput.value = '';
      checkForm();
      return;
    }
    const validTypes = ['video/mp4', 'video/avi', 'video/mov', 'video/quicktime'];
    if (!validTypes.includes(file.type)) {
      showMessage('Invalid file type. Please upload MP4, MOV, or AVI files', true);
      videoInput.value = '';
      checkForm();
      return;
    }
  }
});

titleInput.addEventListener("input", checkForm);

uploadBox.addEventListener("click", function(e) {
  if (e.target !== videoInput && !e.target.closest('.upload-inner')) {
    videoInput.click();
  }
});

submitBtn.addEventListener("click", async function(e) {
  e.preventDefault();
  
  if (!videoInput.files.length || !titleInput.value.trim()) {
    showMessage('Please fill in all required fields', true);
    return;
  }

  const file = videoInput.files[0];
  const title = titleInput.value.trim();

  submitBtn.disabled = true;
  submitBtn.textContent = '⏳ Uploading...';

  try {
    const thumbnailUrl = '';

    const result = await appData.createVideo({
      title: title,
      videoBlob: file,
      thumbnailUrl: thumbnailUrl
    });

    if (result.success) {
      showMessage('Video uploaded successfully! Redirecting...', false);
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 1500);
    } else {
      showMessage(result.error, true);
      submitBtn.disabled = false;
      submitBtn.textContent = '⤴ Upload Video';
    }
  } catch (error) {
    showMessage('Error uploading video: ' + error.message, true);
    submitBtn.disabled = false;
    submitBtn.textContent = '⤴ Upload Video';
  }
});
