
// 섹션 전환 
const sections = document.querySelectorAll('.page');

// id에 해당하는 페이지만 보여주고 나머지는 숨김
function showPage(id) {
  const sections = document.querySelectorAll('.page');
  sections.forEach(sec => {
    if (sec.id === id) {
      sec.classList.add('active');
    } else {
      sec.classList.remove('active');
    }
  });

  // Playlist나 Day Off 페이지인 경우 네비게이션 숨기기
  const navBar = document.querySelector('.nav-bar');
  if (navBar) {
    if (id === 'playlist' || id === 'day-off') {
      navBar.style.display = 'none';
      if (id === 'playlist' && !isPlaying) {
        loadTrack(0);
      }
    } else {
      navBar.style.display = 'flex';
    }
  }
}

// 이미지 모달 열기 및 닫기
function openModal(imgSrc) {
  const modal = document.getElementById('imageModal');
  const modalImg = document.getElementById('modalImage');
  modal.style.display = 'flex'; // 중앙 정렬
  modalImg.src = imgSrc;
}

function closeModal() {
  document.getElementById('imageModal').style.display = 'none';
}

// ESC 키를 누르면 홈으로 이동하고 모달 닫기
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    showPage('home');
    closeModal();
  }
});

// 사이트 접속 시 초기에 홈 페이지 표시
window.onload = () => {
  showPage('home');
};

// 전체화면 이미지 모달 열기 및 닫기
function openImageModal(src) {
  const fullModal = document.getElementById("fullImageModal");
  const modalImg = document.getElementById("fullImage");
  modalImg.src = src;
  fullModal.style.display = "flex";
  document.body.classList.add("modal-active");
}

function closeImageModal() {
  const fullModal = document.getElementById("fullImageModal");
  fullModal.style.display = "none";
  document.body.classList.remove("modal-active");
}

// 플레이리스트 제어 
const trackList = document.getElementById('trackList');
const cover = document.getElementById('cover');
const overlay = document.getElementById('overlay');
const nowTitle = document.getElementById('now-title');
const nowArtist = document.getElementById('now-artist');
const progressBar = document.getElementById('progressBar');
const miniCover = document.getElementById('mini-cover');
const miniTitle = document.getElementById('mini-title');
const miniArtist = document.getElementById('mini-artist');
const playIcon = document.getElementById('play-icon');
const currentTimeEl = document.getElementById('currentTime');
const totalTimeEl = document.getElementById('totalTime');
const progressCircle = document.getElementById('progressCircle');
const playBtn = document.getElementById('playBtn');
const stopBtn = document.getElementById('stopBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');

let isPlaying = false;
let currentTrackIndex = 0;
const tracks = Array.from(trackList.querySelectorAll("li"));

// 진행 상황 표시 -> 원형 progress 바 
const radius = progressCircle.r.baseVal.value;
const circumference = radius * 2 * Math.PI;

progressCircle.style.strokeDasharray = `${circumference} ${circumference}`;
progressCircle.style.strokeDashoffset = circumference;

let player = document.getElementById('audioPlayer');

// 오디오 요소 이벤트 리스너
player.addEventListener('timeupdate', updateProgress);
player.addEventListener('ended', nextTrack);

// 재생 진행도 업데이트 
function updateProgress() {
  if (player && isPlaying) {
    const current = player.currentTime;
    const duration = player.duration || 30; // 로드되지 않은 경우 기본 30초

    if (currentTimeEl) currentTimeEl.textContent = formatTime(current);

    if (duration > 0) {
      if (progressBar) {
        progressBar.value = current;
        progressBar.max = duration;
      }
      const progressPercent = (current / duration) * 100;
      setProgress(progressPercent);
    }
  }
}

// 원형 프로그레스 바 위치 계산
function setProgress(percent) {
  const offset = circumference - (percent / 100) * circumference;
  progressCircle.style.strokeDashoffset = offset;
}

// 초기 재생 버튼 아이콘 설정
if (playIcon) playIcon.src = "icon_image/start.png";
if (playBtn) playBtn.textContent = "▶";

// 오디오 재생 함수
function playAudio() {
  if (player) {
    if (!player.src || player.src.endsWith(window.location.host + '/') || player.currentSrc === '') {
      loadTrack(currentTrackIndex);
    }
    const playPromise = player.play();
    if (playPromise !== undefined) {
      playPromise.catch(error => {
        console.error("오디오 재생 오류:", error);
      });
    }
    if (playIcon) playIcon.src = "icon_image/stop.png";
    if (playBtn) playBtn.textContent = "⏸";
    cover.classList.add("playing");
    isPlaying = true;
    updateProgressRingColor();
  }
}

// 오디오 일시정지 함수
function pauseAudio() {
  if (player) {
    player.pause();
    if (playIcon) playIcon.src = "icon_image/start.png";
    if (playBtn) playBtn.textContent = "▶";
    cover.classList.remove("playing");
    isPlaying = false;
  }
}

// 오디오 정지 함수
function stopAudio() {
  pauseAudio();
  if (player) {
    player.currentTime = 0;
    if (currentTimeEl) currentTimeEl.textContent = "0:00";
    if (progressCircle) progressCircle.style.strokeDashoffset = circumference;
  }
}

// 곡마다 지정된 강조 색상으로 프로그레스 바 색상 변경
function updateProgressRingColor() {
  const currentTrack = tracks[currentTrackIndex];
  if (!currentTrack) return;

  const accentColor = currentTrack.dataset.accent || "#fb3b64";
  if (progressCircle) {
    progressCircle.style.stroke = accentColor;
  }
}

// 다음 곡 재생
function nextTrack() {
  currentTrackIndex = (currentTrackIndex + 1) % tracks.length;
  loadTrack(currentTrackIndex);
  playAudio();
}

// 이전 곡 재생
function prevTrack() {
  currentTrackIndex = (currentTrackIndex - 1 + tracks.length) % tracks.length;
  loadTrack(currentTrackIndex);
  playAudio();
}

// 재생/일시정지 토글 함수
function togglePlay() {
  if (isPlaying) {
    pauseAudio();
  } else {
    playAudio();
  }
}

// 커버 이미지 클릭 시 재생 토글
if (cover) cover.addEventListener("click", togglePlay);

// 버튼 클릭 이벤트 바인딩
if (playBtn) playBtn.addEventListener('click', togglePlay);
if (stopBtn) stopBtn.addEventListener('click', stopAudio);
if (prevBtn) prevBtn.addEventListener('click', prevTrack);
if (nextBtn) nextBtn.addEventListener('click', nextTrack);

// 트랙 리스트의 항목 클릭 시 해당 곡으로 변경
trackList.addEventListener('click', e => {
  const li = e.target.closest('li');
  if (li && li.dataset.preview) {
    currentTrackIndex = tracks.indexOf(li);
    loadTrack(currentTrackIndex);
    playAudio();
  }
});

// 트랙 정보 로드 함수
function loadTrack(index) {
  const li = tracks[index];
  if (!li) return;

  // 활성화된 곡 표시 업데이트
  tracks.forEach(track => track.classList.remove('active'));
  li.classList.add('active');

  player.src = li.dataset.preview;

  if (isPlaying) {
    player.play();
    if (playIcon) playIcon.src = "icon_image/stop.png";
    if (playBtn) playBtn.textContent = "⏸";
    cover.classList.add("playing");
  } else {
    if (playIcon) playIcon.src = "icon_image/start.png";
    if (playBtn) playBtn.textContent = "▶";
    cover.classList.remove("playing");
  }

  cover.src = li.dataset.cover;
  if (nowTitle) nowTitle.textContent = li.dataset.title;
  if (nowArtist) nowArtist.textContent = li.dataset.artist;

  // 하단 미니 플레이어 업데이트
  if (miniCover) miniCover.src = li.dataset.cover;
  if (miniTitle) miniTitle.textContent = li.dataset.title;
  if (miniArtist) miniArtist.textContent = li.dataset.artist;

  // 재생 시간 초기화 (30초 미리보기)
  if (totalTimeEl) totalTimeEl.textContent = "0:30";

  // 프로그레스 바 및 타이머 리셋
  if (progressCircle) progressCircle.style.strokeDashoffset = circumference;
  if (currentTimeEl) currentTimeEl.textContent = "0:00";

  // 다음에 재생될 곡 정보 업데이트
  const nextTrack = tracks[index + 1] || tracks[0];
  const nextTrackName = document.getElementById('next-track-name');
  if (nextTrackName && nextTrack) {
    nextTrackName.textContent = nextTrack.dataset.title;
  }
}

// 초 단위를 '분:초' 형식으로 변환
function formatTime(time) {
  if (isNaN(time)) return "0:00";
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

// 인스타그램 스타일 캐러셀
const carouselStates = {};

function moveSlide(carouselId, direction) {
  const carousel = document.getElementById(carouselId);
  if (!carousel) return;
  const track = carousel.querySelector('.carousel-track');
  const items = track.querySelectorAll('.carousel-item');
  const prevBtn = carousel.querySelector('.carousel-btn.prev');
  const nextBtn = carousel.querySelector('.carousel-btn.next');
  const totalItems = items.length;

  if (carouselStates[carouselId] === undefined) {
    carouselStates[carouselId] = 0;
  }

  // 인덱스 계산 및 제한
  let newIndex = carouselStates[carouselId] + direction;
  if (newIndex < 0) newIndex = 0;
  if (newIndex >= totalItems) newIndex = totalItems - 1;

  carouselStates[carouselId] = newIndex;

  // 실질적인 사진 이동 처리를 위한 transform 적용
  const offset = carouselStates[carouselId] * 100;
  track.style.transform = `translateX(-${offset}%)`;

  // 첫 장이거나 마지막 장일 때 버튼 숨기기 처리
  if (prevBtn) prevBtn.style.display = (newIndex === 0) ? 'none' : 'flex';
  if (nextBtn) nextBtn.style.display = (newIndex === totalItems - 1) ? 'none' : 'flex';
}

// 외부 호출용 다음/이전 슬라이드 함수
function nextSlide(carouselId) {
  moveSlide(carouselId, 1);
}

function prevSlide(carouselId) {
  moveSlide(carouselId, -1);
}
