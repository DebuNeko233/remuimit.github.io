const scene = document.querySelector('main');
const sky = document.querySelector('.rain');
const stage = document.querySelector('.stage');
const avatar = document.querySelector('.jumper');
const shadow = document.querySelector('.shadow');
const messages = document.querySelector('.messages');
const score = document.querySelector('output');
const pause = document.querySelector('.pause');
const promptText = document.querySelector('.prompt');
const cucumbers = ['fluent.png', 'noto.png', 'twemoji.png'];
let jumping = false;

// 模拟 QQ 消息，左右交替冒泡，固定保留最近十条。
const lines = ['黄瓜酱~', '🥒', '黄瓜酱~ 🥒', '黄瓜酱~', '🥒🥒🥒', '黄瓜酱~'];
let messageIndex = 0;
function addMessage() {
  const row = document.createElement('div');
  row.className = messageIndex % 2 ? 'message sent' : 'message';
  const bubble = document.createElement('span');
  bubble.textContent = lines[messageIndex];
  row.append(bubble);
  messages.append(row);
  messageIndex = (messageIndex + 1) % lines.length;
  if (messages.childElementCount > 10) messages.firstElementChild.remove();
}

for (let i = 0; i < 7; i++) addMessage();
setInterval(() => {
  if (scene.classList.contains('paused') || document.hidden) return;
  addMessage();
  messages.animate([
    { transform: 'translateY(' + messages.lastElementChild.offsetHeight + 'px)' },
    { transform: 'translateY(0)' }
  ], { duration: 280, easing: 'ease-out' });
}, 1450);

// 只替换图片，保留每颗表情的下落位置、速度和原有样式。
function setJumping(active) {
  if (jumping === active) return;
  jumping = active;
  for (const drop of sky.children) {
    drop.src = jumping ? 'vomit.png' : drop.dataset.cucumber;
  }
}

function fillSky() {
  const { width, height } = scene.getBoundingClientRect();
  const scale = Math.max(.68, Math.min(width / 1180, height / 780, 1.32));
  const columns = Math.max(4, Math.min(16, Math.round(width / (148 * scale))));
  const rows = Math.max(3, Math.min(8, Math.round(height / (185 * scale))));
  const drops = document.createDocumentFragment();

  // 用负延迟铺满第一屏，各列错开出发，避免雨滴成排出现。
  for (let i = 0; i < columns * rows; i++) {
    const column = i % columns;
    const row = Math.floor(i / columns);
    const distance = Math.random();
    const duration = 4.5 + distance * 5;
    const drop = document.createElement('img');
    drop.dataset.cucumber = cucumbers[(column + 2 * row) % cucumbers.length];
    drop.src = jumping ? 'vomit.png' : drop.dataset.cucumber;
    drop.alt = '';
    drop.width = Math.round((64 - distance * 37) * scale);
    drop.style.left = ((column + .25 + Math.random() * .76) / columns * 100) + '%';
    drop.style.opacity = .89 - distance * .5;
    drop.style.setProperty('--wind', (Math.random() * 60 - 48) * scale + 'px');
    drop.style.setProperty('--angle', Math.random() * 240 - 120 + 'deg');
    drop.style.setProperty('--twist', (Math.random() - .5) * 460 + 'deg');
    drop.style.animationDuration = duration + 's';
    drop.style.animationDelay = -(row + Math.random()) / rows * duration + 's';
    drops.append(drop);
  }
  sky.replaceChildren(drops);
}

let jumps = 0;
let jumpAnimations = [];
function jump() {
  if (scene.classList.contains('paused')) setPaused(false);
  score.value = ++jumps;
  for (const animation of jumpAnimations) animation.cancel();
  setJumping(true);
  const duration = 740;
  // 外层负责跳跃，内层头像的旋转在起跳和落地时都不会重置。
  const arc = avatar.animate([
    { transform: 'translateY(0) scale(1)' },
    { transform: 'translateY(1dvh) scale(1.09,.89)', offset: .08, easing: 'ease-out' },
    { transform: 'translateY(-16dvh) scale(.98,1.03)', offset: .46, easing: 'ease-in' },
    { transform: 'translateY(1dvh) scale(1.1,.88)', offset: .86, easing: 'ease-out' },
    { transform: 'translateY(0) scale(1)' }
  ], duration);
  const shade = shadow.animate([
    { transform: 'scale(1)', opacity: 1 },
    { transform: 'scale(.52)', opacity: .38, offset: .46 },
    { transform: 'scale(1.1)', opacity: 1, offset: .86 },
    { transform: 'scale(1)', opacity: 1 }
  ], duration);
  jumpAnimations = [arc, shade];
  arc.onfinish = () => {
    if (jumpAnimations.includes(arc)) setJumping(false);
  };
}

function setPaused(paused) {
  scene.classList.toggle('paused', paused);
  pause.title = paused ? '继续' : '暂停';
  pause.setAttribute('aria-label', pause.title);
  promptText.textContent = paused ? '继续' : '跳一跳';
  stage.setAttribute('aria-label', paused ? '继续并跳一跳' : '跳一跳');
  for (const animation of jumpAnimations) {
    if (animation.playState === 'running' && paused) animation.pause();
    if (animation.playState === 'paused' && !paused) animation.play();
  }
}

stage.addEventListener('click', jump);
pause.addEventListener('click', () => setPaused(!scene.classList.contains('paused')));
document.addEventListener('keydown', event => {
  if (event.target === document.body && (event.code === 'Space' || event.code === 'Enter')) {
    event.preventDefault();
    if (!event.repeat) jump();
  }
});

new ResizeObserver(fillSky).observe(scene);

if (matchMedia('(prefers-reduced-motion: reduce)').matches) setPaused(true);
