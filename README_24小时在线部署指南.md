# 《乐乐的万物合成台》V0.5.5｜24 小时持续在线云端部署包（不依赖本机）

本地交付版已更新至 V0.5.5，包含 21 张新版游戏图片、原生片头视频和六时代介绍。游戏每次修改通过验证后同步现有线上站点。解压后可打开 `index.html` 本地试玩，需保留同级 `assets/` 文件夹。

本目录为**纯静态前端包**（无后端、无数据库、存档走浏览器 `localStorage`），任意静态托管平台拖拽上传后即可 24 小时永久在线，**关机、断网或退出 Tailscale 均不影响学生与老师访问**。

## 推荐免费部署方式（任选其一，约 10 秒完成）

1. **腾讯云 EdgeOne Pages / 阿里云 ESA Pages（国内微信扫码打开最快）**
   - 登录控制台新建静态站点 → 直接上传本目录或 `乐乐的万物合成台_云端持续在线部署包.zip` → 获取国内高速 HTTPS 链接（可绑定机构已备案域名）。
2. **Cloudflare Pages（全球免费无限流量、最省事）**
   - 登录 Cloudflare → 左侧 `Workers & Pages` → `Create` → `Pages` → `Upload assets`。
   - 填写项目名（如 `lele-synth`）→ 直接把本目录或 ZIP 拖入上传框 → 点击 `Deploy site`，约 10 秒获得永久 `https://lele-synth.pages.dev` 链接。
3. **GitHub Pages / Vercel**
   - 推送本目录至 GitHub 仓库开启 Pages，或直接拖拽至 Vercel 免费上线。
