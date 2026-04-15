const loader = document.getElementById('loader');
const app = document.getElementById('app');
const progress = document.getElementById('progress');
const choiceMenu = document.getElementById('choiceMenu');
const enterBtn = document.getElementById('enterBtn');
const orBtn = document.getElementById('orBtn');
const unknownPage = document.getElementById('unknownPage');
const backBtn = document.getElementById('backBtn');
const bgm = document.getElementById('bgm');

const guideModal = document.getElementById('guideModal');
const guideImg = document.getElementById('guideImg');

const unlockCountEl = document.getElementById('unlockCount');
const circle = document.getElementById('circleTimeline');
const events = document.querySelectorAll('.event-item');

// 弹窗相关元素（严格匹配你的HTML结构）
const modal = document.getElementById('modal');
const close = document.querySelector('.close');
const modalTitle = document.getElementById('modalTitle');
const modalDate = document.getElementById('modalDate');
const modalImg = document.getElementById('modalImg');
const modalDesc = document.getElementById('modalDesc');

let currentRotation = 0;

// 初始化角度 + 文字正向（解决文字歪/倒）
events.forEach((el, i) => {
  const angle = parseInt(el.dataset.angle);
  el.style.transform = `rotate(${angle}deg)`;
  const dateEl = el.querySelector('.date');
  dateEl.style.transform = `translateX(-50%) rotate(${-angle}deg)`;
});

// 进度条加载
let w = 0;
const loadInterval = setInterval(() => {
  w += 1.6;
  progress.style.width = w + '%';
  if (w >= 100) {
    clearInterval(loadInterval);
    choiceMenu.style.display = 'flex';
  }
}, 40);

// ENTER 进入主页面
enterBtn.addEventListener('click', () => {
  guideModal.style.display = 'flex';
});
guideImg.addEventListener('click', () => {
  guideModal.style.display = 'none';
  loader.style.display = 'none';
  app.style.display = 'block';
  bgm.volume = 0.4;
  bgm.play().catch(() => {});
});

// OR 未知页面逻辑
orBtn.addEventListener('click', () => {
  loader.style.display = 'none';
  unknownPage.style.display = 'flex';
});
backBtn.addEventListener('click', () => {
  unknownPage.style.display = 'none';
  choiceMenu.style.display = 'flex';
});

// 拖拽旋转时钟（保留你原有的功能）
let isDrag = false;
let startAngle = 0;
circle.addEventListener('mousedown', (e) => {
  isDrag = true;
  const rect = circle.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  startAngle = Math.atan2(e.clientY - cy, e.clientX - cx) * 180 / Math.PI - currentRotation;
  circle.style.cursor = 'grabbing';
});
window.addEventListener('mousemove', (e) => {
  if (!isDrag) return;
  const rect = circle.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const now = Math.atan2(e.clientY - cy, e.clientX - cx) * 180 / Math.PI;
  currentRotation = now - startAngle;
  circle.style.transform = `rotate(${currentRotation}deg)`;
});
window.addEventListener('mouseup', () => {
  isDrag = false;
  circle.style.cursor = 'grab';
});

// ====================== 核心修复：顺序解锁+可点击+可关闭 ======================
let currentUnlock = 0;
// 初始只解锁第1个
events[currentUnlock].classList.add('unlocked');
unlockCountEl.textContent = `${currentUnlock + 1}/11`;

// 给每个时间点绑定点击事件
events.forEach((ev, idx) => {
  ev.addEventListener('click', () => {
    // 只允许点击当前已解锁的点
    if (!ev.classList.contains('unlocked') || idx !== currentUnlock) return;

    // 弹出回忆弹窗
    modalTitle.textContent = ev.dataset.title;
    modalDate.textContent = ev.dataset.date;
    modalDesc.textContent = ev.dataset.desc;
    modalImg.src = ev.dataset.img;
    modal.style.display = 'flex';

    // 关闭弹窗后，自动解锁下一个
    const closeModal = () => {
      modal.style.display = 'none';
      if (currentUnlock < events.length - 1) {
        currentUnlock++;
        events[currentUnlock].classList.add('unlocked');
        unlockCountEl.textContent = `${currentUnlock + 1}/11`;
      }
    };

    // 绑定关闭逻辑（只绑定一次，避免重复触发）
    close.onclick = closeModal;
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  });
});