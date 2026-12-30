# 技术架构文档 · Inner World（心境）

## 一、MVP 选型理由（今晚即可公开分享）

- **前端框架：** React 19 + TypeScript + Vite 6 + Tailwind CSS v4 + Lucide React。
- **实时音频引擎：** 纯浏览器端 **Web Audio API** 立体声程序化合成（竹窗疏雨、雪松燃香、暮色潮汐、铜钵泛音），零 MP3 大文件加载、零版权风险、支持实时混音调节。
- **语音导读层：** 浏览器原生 `SpeechSynthesis`（`zh-CN`）可选开关，不支持时优雅降级为静音视觉字幕。
- **本地录音体验：** `MediaRecorder API`（仅浏览器内存回放，提供“演示声样”降级选项）。
- **状态与持久化：** 纯本地 `localStorage`（零密钥、零外部追踪），支持一键清空全部本地数据。
- **测试体系：** Vitest + jsdom 单元测试。
- **免费托管部署：** GitHub Pages（`base: './'` + 相对路径 `./images/...`），全球 HTTPS 访问，成本 $0。

## 二、目录结构

```text
inner-world/
├── public/images/             # 视觉摄影资源
├── src/
│   ├── audio/
│   │   ├── soundscapeEngine.ts # Web Audio 实时立体声自然声景引擎
│   │   └── voiceGuide.ts       # 可选中文 TTS 包装
│   ├── components/             # 全部响应式界面组件
│   ├── data/contentLibrary.ts  # 原创课程、美学随笔、器物志、雅集与微光数据
│   ├── services/
│   │   ├── ritualGenerator.ts  # AI 定制脚本抽象层（当前前端模拟）
│   │   └── storage.ts          # localStorage 安全持久化与撤回销毁
│   ├── types/wellness.ts       # 全局 TypeScript 类型与合规常量
│   ├── __tests__/              # 自动化单元测试
│   ├── App.tsx                 # 状态与路由编排
│   └── index.css               # 品牌设计令牌与动效
├── docs/                       # 完整商业、合规、产品与研究文档
└── .github/workflows/deploy.yml
```

## 三、向生产环境演进的架构路径

```text
客户端 (Web / 微信小程序 / Taro)
   ↓ HTTPS + JWT
BFF 网关（国内合规云，含限流、成本监控、敏感词风控、危机热线拦截）
   ├── 国内已备案 LLM API（生成结构化 JSON 脚本 + 显式/隐式标识）
   ├── 国内 TTS / 声音复刻（火山引擎 Seed TTS / MiniMax Speech，仅在单独同意后触发）
   ├── 内容与器物 CMS（PostgreSQL / CloudBase）
   └── 加密对象存储（严格访问控制 + 自动过期销毁声纹）
```
