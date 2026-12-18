# 袁嘉明作品集

新版入口是 index.html。静态素材放在 studio 目录，使用 Vite 开发和构建，无需外部字体、API、数据库或服务端脚本。原先的 React 源码与素材保留在 src 和 public，当前入口不再引用它们。

## 开发与部署

- 使用已有依赖运行 npm run dev。新环境安装 Node.js 22.12 或更高版本，并先运行 npm ci。
- 运行 npm run build，将 dist 目录里的内容部署到静态托管。可直接双击 dist/index.html 离线预览。不要只复制上一级的 index.html。
- 首页的精选作品取 studio/catalog.js 中 projects 的前 8 项。groups 保存标题、列数、图片键数组及说明。大图和缩略图分别对应 art/键名.webp 与 art/t键名.webp。图片的尺寸、标题和故事在 images 中。
- studio/studio.js 处理导航、分类、图像查看、角色状态和项目内容。样式与断点都在 studio/studio.css。新加的卡片素材在 studio/art。
- 保留 #series-1-1、#category-2 等旧链接。新增 #series-3-7 上海限定、#series-3-8 电台、#series-4-6 WAKAEMO、#series-6-1 社交媒体。#work 返回精选，#category-all 展开全部。
- 国内正式域名确定后，在根目录 index.html 填写 og:image 的绝对地址和页脚备案信息，再构建并上传。不要把源码、备份或工作文件放入上线目录。

- 两支成片在 studio/films。封面与小图在 studio/art，播放按钮点击后才创建视频元素，切换短片会暂停上一支。
