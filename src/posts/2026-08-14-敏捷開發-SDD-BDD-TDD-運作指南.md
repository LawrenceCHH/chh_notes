---
title: "SDD × BDD × TDD 在敏捷團隊的實際運作指南"
subtitle: "把意圖層、行為層與實作層擺對位置，並分級導入而不是全套照跑"
date: 2026-08-14
en-slug: sdd-bdd-tdd-in-agile
tags:
  - agile
  - SDD
  - BDD
  - TDD
cssclass: img-grid
---

# SDD × BDD × TDD 在敏捷團隊的實際運作指南

> **一句話版本**：SDD 不是 BDD 和 TDD 中間的一格，它是**包住兩者的意圖層**；而 BDD 和 TDD 不是先後階段，它們是**同心圓迴圈**。
>
> 適用對象：導入或正在檢討 Scrum 流程、且開始把 AI coding agent 放進日常開發的團隊。

---

## 0. 先破除三個常見誤解

| 常見說法 | 為什麼站不住腳 |
|---|---|
| 「順序是 BDD ➔ SDD ➔ TDD」 | SDD 在主流定義裡是**上層**，不是中間層。Wikipedia 的 SDD 條目寫得很直接：BDD 聚焦使用者面向的場景，SDD 提供 BDD 場景**必須滿足**的結構性與架構性不變量。SDD 包含 BDD，不接在它後面。 |
| 「TDD 是最後一步，等規格定案才開始」 | 從 Dan North 那一代開始，BDD 與 TDD 就是 **double-loop（雙迴圈）**：內圈以**分鐘**為單位轉，外圈以**小時到天**為單位轉。BDD 寫出來的 `.feature` 場景**本身就是外圈那個紅燈測試**，不是 TDD 的前置文件。 |
| 「Three Amigos 在 Sprint Planning 前半段」 | 太晚了。業界經驗是安排在實際開發**前一到兩個 Sprint**。進了 Planning 才在對齊「系統該有什麼行為」，代表這張票根本不符合 Definition of Ready。 |

還有一個必須先講的成本問題：**SDD 不是免費的**。Thoughtworks 的 Birgitta Böckeler 實測 Kiro 和 spec-kit 後的結論是——她請 Kiro 修一個小 bug，工作流程「像用大槌敲堅果」，需求文件把一個小 bug 變成 4 個 user story、16 條驗收條件；用 spec-kit 做一個 3–5 點的 story 時，她認為在審查那堆 markdown 的同一段時間裡，用「普通的」AI 輔助編碼早就做完了，而且會更有掌控感。

**所以本指南的預設立場是：分級導入，不是全部都跑完整流程。**（見第 5 節）

---

## 1. 全局流程圖

![SDD × BDD × TDD 敏捷運作流程圖](/chh_notes/img/posts/agile-sdd-bdd-tdd-flow.svg)

> 圖檔：`agile-sdd-bdd-tdd-flow.svg`（向量檔，可直接放進簡報或文件系統）
> 互動版：`agile-sdd-bdd-tdd-flow.html`（可列印 / 匯出 SVG）

---

## 2. 主表：階段 × 人員職責 × 討論內容 × 文件

這是本文件的核心。**「文件」欄位就是你問的「維護什麼 SDD / BDD / TDD 文件」。**

| # | 階段 | 時機 | 誰**必須**在場 | 誰旁聽 | 核心討論什麼 | 產出 / 維護的文件 | 歸屬 |
|---|---|---|---|---|---|---|---|
| 0 | **系統章程建立** | 專案啟動、之後每季檢視 | Tech Lead / Architect、PO | 全隊 | 產品邊界（什麼**明確不做**）、架構不變量、技術棧禁忌、非功能需求底線 | `constitution.md`、`architecture.md`、`AGENTS.md`（給 AI 的規則檔） | **SDD** |
| 1 | **Backlog Refinement**<br>（含 Three Amigos） | 開發前 **1–2 Sprint**，每週固定 1 小時 | PO（業務觀點）、1 位 Dev（實作觀點）、1 位 QA（測試觀點） | SM 主持、其他 Dev 自由參加 | 用 **Example Mapping** 把抽象規則變成具體例子；把「不知道的事」明確列成待釐清項；**不寫程式碼、不談實作** | `story-XXX.md`、`*.feature`（Given-When-Then 草稿）、未知數清單 | **BDD** |
| 2 | **DoR 閘門** | Refinement 結束時 | PO ＋ QA | Dev | 驗收條件是否**可測**？相依性是否清楚？估點是否完成？未知數是否清空？ | DoR checklist（勾選才准進 Sprint） | Scrum |
| 3 | **Sprint Planning Pt.1** | Sprint 第 1 天上午 | 全開發團隊 ＋ PO | 利害關係人 | Sprint Goal 是什麼？這個 Goal 要哪幾張票？容量夠不夠？ | Sprint Backlog、Sprint Goal | Scrum |
| 4 | **技術契約設計** | Sprint 第 1 天下午 | Dev ＋ Architect / Tech Lead | QA（**一定要旁聽**，他要知道去哪測） | API schema、資料模型、模組介面、錯誤處理策略、遷移策略。**只到「邊界」為止，不設計內部實作** | `openapi.yaml`、`data-model.md`、`design.md` | **SDD** |
| 5 | **任務拆解 ＋ AI context 打包** | 承上，同一場 | Dev | — | 每條 task 是否能**追溯回**某條驗收條件？餵給 agent 的 context 包含哪些檔案？ | `tasks.md`（每條標註對應場景編號） | **SDD** |
| 6 | **開發：BDD 外圈** | 每張票開工時 | Dev ＋ QA（建議 pair 30 分鐘） | — | 這張票的**第一個可觀察行為**是什麼？把 `.feature` 接上可執行的驗收測試 → 讓它**紅燈** | 可執行的驗收 / 整合測試 | **BDD** |
| 7 | **開發：TDD 內圈** | 每天，分鐘級循環 | Dev（＋ AI agent） | — | 介面怎麼切、邊界條件、錯誤路徑。紅 → 綠 → 重構，一次只讓**一個**測試變綠 | 單元測試 ＋ 產品程式碼 | **TDD** |
| 8 | **Daily Scrum** | 每天 15 分鐘 | 開發團隊 | PO、SM | Sprint Goal 有沒有風險？誰卡住？**不是進度報告** | Sprint Backlog 更新 | Scrum |
| 9 | **Code Review / PR** | 持續 | 作者 ＋ 至少 1 位 reviewer | — | 實作有沒有**偏離 spec**？AI 產物有沒有幻覺、有沒有重造已存在的類別？測試是真測試還是裝飾？ | PR ＋ spec diff（spec 改了就一起改） | SDD ＋ TDD |
| 10 | **Sprint Review** | Sprint 最後一天 | 全隊 ＋ PO ＋ 利害關係人 | — | **用第 1 階段談的同一份場景 demo**。談的＝驗的，這是 BDD 最大的價值 | 更新 `.feature`、回寫 spec（spec-anchored） | **BDD ＋ SDD** |
| 11 | **Retrospective** | Sprint 最後一天 | 開發團隊 ＋ SM | PO（部分） | 流程本身。**特別要問：spec 是在幫忙，還是變成審查負擔？** | 團隊工作協議 | Scrum |

### 角色速查

| 角色 | 對 SDD | 對 BDD | 對 TDD |
|---|---|---|---|
| **PO / BA** | 定義產品邊界與不做什麼 | **主責**：提供業務規則與例子；Review 時用場景驗收 | 不參與 |
| **Dev** | 主責技術契約與 tasks | 參與對話，指出實作成本；把場景接成可執行測試 | **主責**：紅綠重構 |
| **QA / Tester** | 旁聽技術契約，確認可測性 | **主責**：問「還有什麼情況」、寫場景、守 DoR | 審查測試品質，不代寫 |
| **Architect / Tech Lead** | **主責**：架構不變量、章程維護 | 對高風險 story 參與 | 訂測試策略與覆蓋標準 |
| **Scrum Master** | 不碰內容 | 主持 Three Amigos，控時間盒 | 不碰內容 |
| **AI Agent** | 消費 spec，**不是** spec 的作者 | 可草擬場景，**必須人工審** | 可產生實作，測試盡量人寫 |

> **一條硬規則**：AI 可以寫實作，但**驗收測試與單元測試的意圖由人決定**。如果測試也是 AI 從實作反推出來的，整套防護網就是空的。

---

## 3. 雙迴圈到底怎麼跑（最容易做錯的一段）

很多團隊「導入 BDD」失敗，是因為把 `.feature` 當文件寫完就丟著，實際開發還是直接寫程式。正確的節奏是：

```
外圈：寫一條驗收測試，描述下一個「從外部可觀察」的行為  →  紅 🔴
   │
   ├─ 內圈：寫一個單元測試            →  紅 🔴
   │        寫剛好夠讓它過的程式碼     →  綠 🟢
   │        重構                      →  🔵
   │        （重複 N 次，N 通常是 5～20）
   │
外圈：驗收測試轉綠 🟢  →  跳出外圈  →  更新 spec  →  下一個行為
```

三個判準，用來檢查你的團隊是不是真的在跑雙迴圈：

1. **外圈測試用的是業務語言**——PO 讀得懂測試名稱，裡面不出現 class 名稱、SQL、HTTP status code。
2. **內圈快到你不會想開瀏覽器**——一輪紅綠重構如果超過 5 分鐘，你切的顆粒度太大。
3. **外圈紅燈時間以天計是正常的**——外圈長時間紅燈不是壞事，那代表這個 feature 還沒做完；但**內圈不該紅超過幾分鐘**。

有人已經把這個節奏直接寫進 AI agent 的 prompt 裡在用（Justin Searls 把「遵循 BDD 雙迴圈 TDD、每個功能增量都從失敗的整合測試開始、由外向內推進」注入每一次 Claude Code 的 plan）。這是目前把 AI 綁在架構上最務實的做法之一。

---

## 4. 每份文件的所有權與生命週期

| 文件 | 誰寫 | 誰審 | 活多久 | 放哪 |
|---|---|---|---|---|
| `constitution.md` / `AGENTS.md` | Tech Lead | 全隊共識 | 專案級，很少改 | repo 根目錄 |
| `architecture.md` | Architect | Tech Lead | 專案級，季度檢視 | repo 根目錄 |
| `specs/<feature>/spec.md` | Dev（AI 可草擬） | PO ＋ Tech Lead | **看你選哪一級**（見下） | 隨 feature |
| `openapi.yaml` / `data-model.md` | Dev | Architect | 長期，跟著程式碼版控 | repo |
| `*.feature` | QA ＋ PO 共寫 | Three Amigos | **永久**，它是活文件也是測試 | 測試目錄 |
| 單元測試 | Dev | Reviewer | 跟著程式碼 | 測試目錄 |

### spec 的三個承諾等級（決定你要投入多少）

Böckeler 把 SDD 拆成三級，這是**決策點，不是階梯**：

1. **spec-first**：寫好 spec，用它開發，**做完就丟**。→ 適合大多數團隊、大多數 feature。
2. **spec-anchored**：spec 在功能完成後**繼續維護**，用於後續演進。→ 適合長期維護的核心模組。
3. **spec-as-source**：spec 是主要原始檔，**人類永遠不碰程式碼**。→ 目前仍是實驗性質，不建議生產導入。

> 這裡有個歷史教訓值得記住：spec-as-source 本質上很接近 2000 年代的 MDD（模型驅動開發），而 MDD 在商業應用領域最終沒有起飛，因為它處在一個尷尬的抽象層級、產生太多額外負擔與限制。LLM 拿掉了一部分負擔，但換來了非決定性。Böckeler 的疑慮是：spec-as-source 可能同時繼承 MDD 的**僵化**和 LLM 的**不確定性**。

---

## 5. 分級導入：不要每張票都跑全套

| 工作規模 | 跑什麼 | 不跑什麼 |
|---|---|---|
| **小 bug / 文案修改** | 直接 TDD（或連 TDD 都不用），走 PR review | 不寫 spec、不開 Three Amigos |
| **1–3 點小 story** | Refinement 口頭對齊 ＋ 1–2 條場景 ＋ TDD | 不寫獨立 spec 文件 |
| **5–8 點 feature** | 完整 Three Amigos ＋ `.feature` ＋ 技術契約 ＋ 雙迴圈 | 不需要 spec-anchored，做完可歸檔 |
| **跨模組 / 高風險 / 對外 API** | 全套 ＋ spec-anchored ＋ Architect 參與 | — |

判斷依據是**兩個軸**：問題的**大小**與問題的**清晰度**。Böckeler 明白指出 SDD 落在這個 2×2 矩陣的哪一格「目前還是問號」——所以請不要假裝有標準答案，用 Retro 去校準你們團隊的那條線。

---

## 6. 反模式清單（可以直接貼在牆上）

- ❌ **在 Sprint Planning 才做 Three Amigos** → 該在前 1–2 個 Sprint 做完。
- ❌ **`.feature` 寫完就當文件放著，沒接成可執行測試** → 那是 Word 檔，不是 BDD。
- ❌ **場景裡出現技術細節**（HTTP 400、資料表欄位）→ 那是技術契約該管的，不是行為場景。
- ❌ **讓 AI 同時產出實作和測試** → 測試會退化成實作的鏡子，抓不到任何 bug。
- ❌ **spec 越寫越長，PR 裡 markdown 比程式碼多** → 直接觸發「審查負擔」失效模式，Retro 要處理。
- ❌ **相信有了 spec、agent 就會照做** → 這是 false sense of control。即使有那麼多檔案、模板、prompt、工作流程和檢查清單，agent 仍經常沒有遵循所有指令；學術上的觀察是「context blindness」：agent 的中間產物可以內部自洽，卻與實際存在的 repository 不相容。**人工閘門不能省。**
- ❌ **把 SDD 講成「標準流程」** → 這個術語出現不到兩年、定義還在流動，甚至已經有人把 spec 當成「詳細 prompt」的同義詞。對外簡報時把它講死，容易被打臉。

---

## 7. 第一個 Sprint 的建議做法

如果團隊要從零開始導入，不要一次上全部。建議順序：

1. **Sprint 1**：只做 Three Amigos ＋ Example Mapping ＋ DoR。**先不碰 SDD、不碰 .feature 自動化**。目的是讓 PO / Dev / QA 習慣「開工前先對話」。
2. **Sprint 2–3**：挑 1 張中等 story，把它的場景接成可執行驗收測試，跑一次完整雙迴圈。其他票照舊。
3. **Sprint 4 起**：對高風險 / 對外 API 的票加上技術契約與 spec，並開始把 spec 餵給 AI agent。
4. **每次 Retro 問一題**：上個 Sprint，這些文件有哪一份**沒有人讀**？沒人讀的就砍掉。

---

## 參考來源

以下依「權威性 / 一手性」排序，前四項是我在寫這份文件時實際引用的主要依據。

**一、方法論本身（一手、高公信力）**

- **Martin Fowler / Thoughtworks — Understanding Spec-Driven-Development: Kiro, spec-kit, and Tessl**（Birgitta Böckeler，Thoughtworks Distinguished Engineer，2025-10-15）
  https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html
  → 本文件關於 spec 三個等級、SDD 成本、false sense of control、MDD 歷史教訓的依據。**最推薦優先讀這一篇**，因為它是少數實際動手試過三套工具、且願意講缺點的一手經驗。

- **Martin Fowler — TDD inside the agent loop: theater or actual value?**（2026-08）
  https://martinfowler.com/articles/exploring-gen-ai/tdd-in-the-agent-loop.html
  → 直接處理「AI agent 跑 TDD 到底有沒有用」的問題。

- **Emily Bache — Outside-In development with Double Loop TDD**
  https://coding-is-like-cooking.info/2013/04/outside-in-development-with-double-loop-tdd/
  → 雙迴圈節奏（內圈分鐘、外圈小時到天）的經典說明，作者是 *The Coding Dojo Handbook* 作者。

- **Samman Technical Coaching — Double-Loop TDD（教學教案）**
  https://sammancoaching.org/learning_hours/bdd/double_loop_tdd.html
  → 如果你要在團隊內開一場工作坊，這份教案可以直接拿來用。

**二、工程師實戰經驗**

- **Justin Searls — Dual-loop BDD is the new Red-green TDD**（2026-03）
  https://justin.searls.co/posts/dual-loop-bdd-is-the-new-red-green-tdd/
  → 把雙迴圈寫進 Claude Code plan prompt 的實際做法與效果回報。

- **cekrem — Double Loop TDD: Building My Blog Engine**
  https://cekrem.github.io/posts/double-loop-tdd-blog-engine-pt2/
  → 有完整程式碼的實作範例（Clean Architecture ＋ 雙迴圈）。

**三、Scrum 事件與 Three Amigos 時機**

- **Scrum.org — 3 Amigos（Bytesize Agile）**
  https://www.scrum.org/resources/blog/3-amigos-bytesize-agile
  → Scrum 官方社群對 Three Amigos 的定位，附論壇討論串（含反對意見，值得一起看）。

- **Three Amigos Playbook**
  https://beefed.ai/en/three-amigos-playbook
  → 45 分鐘會議議程、Gherkin 範本、失效徵兆與補救。

- **Backlog Grooming vs Refinement / Definition of Ready**
  https://hyperdriveagile.com/articles/backlog-grooming-vs-refinement-whats-the-difference-and-best-practices-75

**四、SDD 定義與工具（背景閱讀）**

- **Wikipedia — Spec-driven development**
  https://en.wikipedia.org/wiki/Spec-driven_development
  → 用來確認「SDD 提供 BDD 場景必須滿足的架構不變量」這個層級關係。

- **GitHub Spec Kit（開源，工作流程：Constitution → Specify → Plan → Tasks）**
  https://github.com/github/spec-kit

- **IBM — What is Spec-Driven Development?**
  https://www.ibm.com/think/topics/spec-driven-development

- **arXiv — Spec Kit Agents: Context-Grounded Agentic Workflows**
  https://arxiv.org/pdf/2604.05278
  → 「context blindness」失效模式的學術來源。

**五、延伸經典（沒有網址但值得買）**

- Gojko Adzic,《Specification by Example》— BDD 活文件的原始出處
- Matt Wynne, Example Mapping — Three Amigos 會議內的具體引導技巧
- Freeman & Pryce,《Growing Object-Oriented Software, Guided by Tests》— outside-in TDD 的原典

---

*最後提醒：這份文件裡唯一有二十年驗證的是 TDD 與 BDD；SDD 是新東西，定義還在動。導入時請把 SDD 那一層當成「假設」，每個 Sprint 用 Retro 驗證它是否真的降低了返工，而不是只增加了要讀的檔案。*
