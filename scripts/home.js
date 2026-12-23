const { createReadStream, readFileSync, readdirSync } = require('node:fs');
const { join } = require('node:path');

// Pages 在仓库根目录发布，原有的定时任务也在这里更新 posts.json。
// 让 Hexo 预览和 public 构建复用同一批资源。
hexo.extend.generator.register('home', function () {
  const root = this.base_dir;
  const posts = JSON.parse(readFileSync(join(root, 'posts.json'), 'utf8'));
  const assets = ['assets', 'huanggua'].flatMap(directory =>
    readdirSync(join(root, directory)).map(name => directory + '/' + name)
  );

  return [
    {
      path: 'index.html',
      layout: 'index',
      data: { updates: posts }
    },
    ...assets.concat('posts.json').map(path => ({
      path,
      data: () => createReadStream(join(root, path))
    }))
  ];
});
