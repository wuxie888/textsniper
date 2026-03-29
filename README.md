<div align="center">
  <h1>🎯 TextSniper AI</h1>
  <p><b>一键强抓、冷酷降维、全栖图文生成矩阵</b></p>
  <p>A zero-backend AI content studio for high-performance semantic extraction and visual prompt generation.</p>
</div>

---

## ⚡ 核心哲学 (Core Philosophy)

**TextSniper** 是一款基于纯前端架构 (Zero-Backend) 打造的个人级 AI 效率核武器。
它的诞生只为了一个目的：将互联网上冗长、充满广告和无效信息的“水文”，通过大语言模型进行**强效脱水**，提纯为高密度知识晶体，并能一键裂变为高阶配图灵感（完美适配 Midjourney / Imagen 3 等生图模型）。

## 🛡️ 架构特性 (Architecture)

- 🔒 **无后端，绝对隐私 (Zero-Backend & BYOK)**: 所有 API 交互完全依赖前端发起，调用密钥（API/Secret）以本地缓存形式硬核保存在您的机器上。你的调用配额，没人能偷走。
- 👁️ **门神防火墙 (Gatekeeper)**: 内置前置冷酷锁屏屏障。如果没有专属暗号（可自定义），拦截网将屏蔽 99.9% 试图白嫖页面的围观群众和机器爬虫。
- ✂️ **强制去噪 (Jina Reader Integration)**: 与 `jina.ai` 协同配合，一键强制抓取公众号、X/Twitter 或其他新闻页，物理剔除所有侧边栏和视觉垃圾。
- ☄️ **双发引擎 (Dual-Engine)**: 
  - `极简脱水模式`：无情修剪形容词，保留最骨干的核心思想。
  - `归纳重写模式`：对原文进行深度发酵，重塑出结构优雅的信息总结。
- 🎨 **视觉长廊 (Prompt Generation Matrix)**: 不仅重塑文章字句，更自动提取 3 种高质量氛围画风（写实、插画、抽象）的生图提示词，供直接复制。

## 🚀 部署与使用 (Deployment & Usage)

因为它是纯前端项目，任何人都可以通过 `Vercel` 零成本、10秒内置备专属的云端入口。

### 本地快速起飞

1. **克隆兵工厂**
```bash
git clone https://github.com/wuxie888/textsniper.git
cd textsniper
```

2. **装载子弹**
```bash
npm install
```

3. **启动引擎**
```bash
npm run dev
```

### 🔐 锁屏口令 (Passcode)

初始部署后，系统会被 **Gatekeeper** 阻挡并锁定屏幕。
此时请输入代码中预设的专属通行证以激活绿卡。

 *(开发者提示：如果你想修改默认通行口令，请在项目源码的 `src/App.tsx` 中搜索 `inputHash ===`，并将其替换为你自己的密码的 SHA-256 哈希值，实现纯前端的最高强度防御。)*

## 🛠️ 技术栈 (Tech Stack)

- **UI 构筑**: React 18 + Vite
- **视觉风格**: 原生 Vanilla CSS + 玻璃拟态 (Glassmorphism)
- **大模型支持**: 默认接洽 DeepSeek / OpenAI 等兼容流式处理模型 (Stream Chat) + 智能提示词模板组合
- **图标生态**: Lucide React

---
<div align="center">
  <p><b>"Cut the noise, load the essence."</b></p>
  <i>Built with 🛠️ in local hacker room.</i>
</div>
