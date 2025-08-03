const imageUpload = document.getElementById('image-upload');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const frame = document.getElementById('frame');
const downloadBtn = document.getElementById('download-btn');

let uploadedImage = null;
let imgX = 0;
let imgY = 0;
let scale = 1;
let isDragging = false;
let startX, startY;

let lastTouchDistance = null;

// رفع الصورة
imageUpload.addEventListener('change', (e) => {
  const file = e.target.files[0];
  const reader = new FileReader();

  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      uploadedImage = img;
      imgX = 0;
      imgY = 0;
      scale = 1;
      drawCanvas();
    };
    img.crossOrigin = "anonymous";
    img.src = reader.result;
  };

  if (file) {
    reader.readAsDataURL(file);
  }
});

// رسم الصورة
function drawCanvas() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (uploadedImage) {
    const imgWidth = uploadedImage.width * scale;
    const imgHeight = uploadedImage.height * scale;
    ctx.drawImage(uploadedImage, imgX, imgY, imgWidth, imgHeight);
  }
}

// سحب بالماوس
canvas.addEventListener('mousedown', (e) => {
  isDragging = true;
  startX = e.clientX - imgX;
  startY = e.clientY - imgY;
  canvas.style.cursor = 'grabbing';
});

canvas.addEventListener('mouseup', () => {
  isDragging = false;
  canvas.style.cursor = 'default';
});

canvas.addEventListener('mousemove', (e) => {
  if (isDragging) {
    imgX = e.clientX - startX;
    imgY = e.clientY - startY;
    drawCanvas();
  }
});

// سحب وتكبير بالتاتش
canvas.addEventListener('touchstart', (e) => {
  if (e.touches.length === 1) {
    isDragging = true;
    const touch = e.touches[0];
    startX = touch.clientX - imgX;
    startY = touch.clientY - imgY;
    canvas.style.cursor = 'grabbing';
  } else if (e.touches.length === 2) {
    lastTouchDistance = getTouchDistance(e);
  }
});

canvas.addEventListener('touchmove', (e) => {
  if (e.touches.length === 1 && isDragging) {
    const touch = e.touches[0];
    imgX = touch.clientX - startX;
    imgY = touch.clientY - startY;
    drawCanvas();
    e.preventDefault();
  } else if (e.touches.length === 2) {
    const newDistance = getTouchDistance(e);
    if (lastTouchDistance) {
      const zoomFactor = newDistance / lastTouchDistance;
      const prevScale = scale;

      scale = Math.min(Math.max(0.1, scale * zoomFactor), 3);

      const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
      const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;

      imgX -= (midX - imgX) * (scale - prevScale) / prevScale;
      imgY -= (midY - imgY) * (scale - prevScale) / prevScale;

      drawCanvas();
    }
    lastTouchDistance = newDistance;
    e.preventDefault();
  }
}, { passive: false });

canvas.addEventListener('touchend', () => {
  isDragging = false;
  lastTouchDistance = null;
  canvas.style.cursor = 'default';
});

// حساب المسافة بين إصبعين
function getTouchDistance(e) {
  const dx = e.touches[0].clientX - e.touches[1].clientX;
  const dy = e.touches[0].clientY - e.touches[1].clientY;
  return Math.sqrt(dx * dx + dy * dy);
}

// تكبير/تصغير بالماوس
canvas.addEventListener('wheel', (e) => {
  e.preventDefault();

  const mouseX = e.offsetX;
  const mouseY = e.offsetY;

  const prevScale = scale;
  const delta = e.deltaY > 0 ? -0.05 : 0.05;
  scale = Math.min(Math.max(0.1, scale + delta), 3);

  imgX -= (mouseX - imgX) * (scale - prevScale) / prevScale;
  imgY -= (mouseY - imgY) * (scale - prevScale) / prevScale;

  drawCanvas();
});

// تحميل الصورة النهائية بجودة عالية
downloadBtn.addEventListener('click', () => {
  if (!uploadedImage) return;

  const scaleFactor = 3; // جودة أعلى ×3

  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = canvas.width * scaleFactor;
  tempCanvas.height = canvas.height * scaleFactor;
  const tempCtx = tempCanvas.getContext('2d');

  // تحسين جودة الرسم
  tempCtx.imageSmoothingEnabled = true;
  tempCtx.imageSmoothingQuality = 'high';

  // حساب الأبعاد بعد الضرب في scaleFactor
  const imgWidth = uploadedImage.width * scale * scaleFactor;
  const imgHeight = uploadedImage.height * scale * scaleFactor;
  const imgXScaled = imgX * scaleFactor;
  const imgYScaled = imgY * scaleFactor;

  // رسم الصورة
  tempCtx.drawImage(uploadedImage, imgXScaled, imgYScaled, imgWidth, imgHeight);

  // رسم الفريم
  const frameImg = new Image();
  frameImg.crossOrigin = "anonymous";
  frameImg.onload = () => {
    tempCtx.drawImage(frameImg, 0, 0, tempCanvas.width, tempCanvas.height);
    const link = document.createElement('a');
    link.download = 'graduation_frame_highres.png';
    link.href = tempCanvas.toDataURL('image/png', 1.0); // PNG بأعلى جودة
    link.click();
  };
  frameImg.src = frame.src;
});
