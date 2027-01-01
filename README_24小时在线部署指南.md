# 《乐乐的万物合成台》V0.8.2｜24 小时持续在线云端部署包（不依赖本机）

解压后打开 `index.html` 即可离线试玩，请保留同级 `assets/` 文件夹。开场为 12 秒 1080p 60 帧视频，只保留「跳过」。优先有声播放；若浏览器限制自动出声，轻点画面即可开声。视频无法播放时切换备用动画。点「开始游戏」→「时代探索」可任选六关。

本目录为**纯静态前端包**（无后端、无数据库、存档走浏览器 `localStorage`），任意静态托管平台拖拽上传后即可 24 小时永久在线，**关机、断网或退出 Tailscale 均不影响学生与老师访问**。

## 推荐免费部署方式（任选其一，约 10 秒完成）

1. **腾讯云 EdgeOne Pages / 阿里云 ESA Pages（国内微信扫码打开最快）**
   - 登录控制台新建静态站点 → 直接上传本目录或 `乐乐的万物合成台_云端持续在线部署包.zip` → 获取国内高速 HTTPS 链接（可绑定机构已备案域名）。
2. **Cloudflare Pages（全球免费无限流量、最省事）**
   - 登录 Cloudflare → 左侧 `Workers & Pages` → `Create` → `Pages` → `Upload assets`。
   - 填写项目名（如 `lele-synth`）→ 直接把本目录或 ZIP 拖入上传框 → 点击 `Deploy site`，约 10 秒获得永久 `https://lele-synth.pages.dev` 链接。
3. **GitHub Pages / Vercel**
   - 推送本目录至 GitHub 仓库开启 Pages，或直接拖拽至 Vercel 免费上线。
