const menu = document.querySelector('.menu');
const header = document.querySelector('.header');
const navigation = document.querySelector('nav');
const anchors = [...navigation.querySelectorAll('a[href^="#"]')];
const guide = document.querySelector('#guide');
const updates = document.querySelector('#posts');

menu.hidden = false;
function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
}

menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') === 'true';
  menu.setAttribute('aria-expanded', String(!open));
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});

function markSection() {
  const threshold = header.offsetHeight + 60;
  const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  let current = '#top';
  if (guide.getBoundingClientRect().top <= threshold) current = '#guide';
  if (updates.getBoundingClientRect().top <= threshold || (atBottom && window.scrollY > 0)) current = '#posts';
  for (const link of anchors) {
    if (link.hash === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', markSection, { passive: true });
window.addEventListener('resize', markSection);
markSection();

const dialog = document.querySelector('dialog');
const player = dialog.querySelector('video');
const playLink = document.querySelector('.play');

if (dialog.showModal) {
  playLink.setAttribute('aria-haspopup', 'dialog');
  playLink.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    dialog.showModal();
    player.play().catch(() => {
      // 浏览器可能要求再次点击播放，保留原生控件和主站链接。
    });
  });
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => player.pause());
}

// 定时任务只更新 posts.json，离线或请求失败时仍可访问构建时的六篇文章。
async function refreshPosts() {
  const response = await fetch('/posts.json', { cache: 'no-cache' });
  if (!response.ok) return;
  const posts = await response.json();
  if (!Array.isArray(posts)) return;

  const list = document.querySelector('.post-list');
  const row = list.firstElementChild;
  const items = document.createDocumentFragment();
  for (const post of posts) {
    if (!post?.title || !post.date || !post.link) continue;
    const link = new URL(post.link);
    if (link.origin !== 'https://reimu0721.xyz' && link.origin !== 'https://www.reimu0721.xyz') continue;
    const item = row.cloneNode(true);
    item.querySelector('a').href = link.href;
    item.querySelector('span').textContent = post.title;
    const time = item.querySelector('time');
    time.dateTime = post.date;
    time.textContent = post.date;
    items.append(item);
  }
  if (items.childElementCount) list.replaceChildren(items);
}
refreshPosts().catch(() => {
  // 保留 Hexo 生成的列表。
});
