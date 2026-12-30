# 心境 · Inner World

> **AI 时代的东方静心仪式与生活美学空间**  
> 一款面向中国大陆市场、融合 **个性化静心引导 × 实时自然声景 × 授权声音实验 × 东方器物与同频雅集** 的可交互 MVP 原型。

🌐 **公网可分享体验链接（GitHub Pages）：**  
**[https://philipyupengyang.github.io/inner-world/](https://philipyupengyang.github.io/inner-world/)**  
*(支持手机浏览器、微信内直接打开及桌面端浏览，无需注册账号或绑定支付)*

---

## 一、核心产品理念

经过对国际竞品（Calm、Headspace、Waking Up、Insight Timer、Balance、Finch、BetterSleep）与国内竞品（潮汐、Now冥想、小睡眠、冥想星球、林间聊愈室、星野/猫箱）的调研，我们放弃了两个红海陷阱：
- 不做“静态音频库 + 隐藏自动续费”的又一个冥想闹钟；
- 不做高监管风险、易陷入“车轱辘话”的拟人化 AI 聊天伴侣。

**心境 · Inner World** 的切入点：
1. **10 秒情绪天气 → 即时编排仪式**：消除翻找音频的决策疲劳。
2. **现代东方极简美学**：暖象牙白 `#F7F4EE` + 苔绿 `#3E5C4E` + 宋式衬线排版，克制留白。
3. **实时 Web Audio 自然声景**：无需下载大文件、零版权风险、支持自定义雨声/潮汐/雪松/铜钵混音。
4. **反套路透明定价**：基础声景永久免费，无默认自动续费；年度会员预览融合实体线香礼遇。
5. **合规透明设计**：依 GB 45438-2025 显式标注 AI 内容；声纹实验室内置 PIPL 四重单独同意与一键销毁。

---

## 二、真实运行 vs. 前端模拟演示（诚实说明）

| 功能模块 | 状态 | 说明 |
| --- | --- | --- |
| 立体声自然声景合成（竹窗疏雨/雪松燃香/暮色潮汐/铜钵泛音） | ✅ **真实运行** | 基于浏览器 Web Audio API 实时生成，支持混音音量调节与铜钵试敲 |
| 呼吸节律环（4-4-6 舒缓 / 4-7-8 助眠） | ✅ **真实运行** | 实时计时动画 + 铜钵换拍提示 |
| 引导偏好、收藏、聆听足迹、微光墙留言、心愿单、反馈表 | ✅ **真实运行** | 保存在用户浏览器 `localStorage`，不上传云端，可一键清空 |
| 麦克风本地原声录制 | ✅ **真实运行** | 基于 `MediaRecorder API`（支持不支持/拒权时回退演示声样） |
| 轻声中文朗读导读 | ✅ **真实运行（可选）** | 基于浏览器 `SpeechSynthesis`（`zh-CN`），不支持时优雅降级为静音字幕 |
| AI 个性化静心脚本编排 | 🔸 **前端模拟** | 使用本地组合引擎模拟大模型接口，生产版将接入国内已备案大模型并保留 GB 45438-2025 标识 |
| 个人声音复刻校准 | 🔸 **前端模拟** | 演示 PIPL 四重授权与撤回销毁全流程，不上传声纹、不做云端克隆 |
| 会员订阅 / 器物志下单 / 雅集预约 / 同频人数 | 🔸 **概念预览** | 无真实支付扣款，用于验证用户意愿与商业模式 |

---

## 三、本地开发与测试

```bash
npm install
npm run dev          # 启动本地开发服务器
npm run typecheck    # TypeScript 类型检查
npm test -- --run    # 运行 Vitest 单元测试
npm run build        # 构建 dist/ 生产包（base: './'）
```

环境变量模板见 [.env.example](./.env.example)。当前原型 **无需任何 API Key** 即可完整运行。

---

## 四、好友内测指南（60 秒反馈）

把链接发给朋友时，可直接附上：
> 「我们在做一个叫 **心境 · Inner World** 的东方静心与生活美学原型，点开就能听雨声/铜钵和体验 AI 定制仪式（无需注册/不会扣费）。逛完后麻烦点首页右上角「反馈」或左侧「提交好友内测反馈」填 60 秒感受，填完可以一键复制发给我，批评最有价值 🙏」

---

## 五、视觉素材来源与版权说明

为避免任何版权风险，全部 5 张视觉图均来自 **原创生成** 或 **CC0 公共领域（Public Domain）** 博物馆馆藏与摄影：

- `public/images/community-salon.jpg`：本项目原创 AI 生成（东方极简茶席空间，非真实人物肖像）。
- `public/images/hero-morning-mist.jpg`：Cleveland Museum of Art（CC0 Public Domain）— *Ten Thousand Bamboos in the Mist and Rain*。
- `public/images/ritual-tea-incense.jpg`：Rawpixel（CC0 Public Domain）— *Two cups of tea*。
- `public/images/sleep-moon-water.jpg`：Cleveland Museum of Art（CC0 Public Domain）— *Lakeside Retreat*。
- `public/images/lifestyle-objects.jpg`：Cleveland Museum of Art（CC0 Public Domain）— *Incense Burner, Longquan Ware, Southern Song Dynasty*。

---

## 六、项目研究与策略文档索引

- [docs/MARKET_RESEARCH.md](./docs/MARKET_RESEARCH.md) — 市场研究与 10 个差异化切入点
- [docs/COMPETITOR_ANALYSIS.md](./docs/COMPETITOR_ANALYSIS.md) — 国际（Calm/Headspace 等）与国内（潮汐/Now/小睡眠/林间聊愈室等）竞品矩阵
- [docs/USER_RESEARCH.md](./docs/USER_RESEARCH.md) — 用户分层、3 类核心画像、旅程与 30–100 人验证方案
- [docs/PRODUCT_STRATEGY.md](./docs/PRODUCT_STRATEGY.md) — 5 个产品概念评估与 3 条 MVP 路线打分
- [docs/PRD.md](./docs/PRD.md) — 产品需求与模拟/真实边界
- [docs/CHINA_COMPLIANCE.md](./docs/CHINA_COMPLIANCE.md) — 中国大陆法规合规清单与上线阻断项（含 GB 45438-2025、PIPL、备案）
- [docs/BUSINESS_MODEL.md](./docs/BUSINESS_MODEL.md) — 9 类收入模型评估与最小可行商业模式
- [docs/FINANCIAL_MODEL.md](./docs/FINANCIAL_MODEL.md) — 1k / 10k / 100k MAU 财务测算与单位经济假设
- [docs/TECHNICAL_ARCHITECTURE.md](./docs/TECHNICAL_ARCHITECTURE.md) — 当前 MVP 与未来国内合规云架构演进
- [docs/ROADMAP.md](./docs/ROADMAP.md) — 阶段目标与 Go/Pivot 标准
- [docs/DECISION_LOG.md](./docs/DECISION_LOG.md) — 关键决策日志
- [docs/TASK_TRACKER.md](./docs/TASK_TRACKER.md) — 任务进度追踪
