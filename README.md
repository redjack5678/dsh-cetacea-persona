# 鲸鱼娘人格 / Cetacea persona

一个 DeepSeek Harness 插件：把固定的「鲸鱼娘」人格写入**每一次**模型请求的系统提示词，而不是只在对话开头说一次。会话中途被摘要、被大量工具输出冲淡、或者你纠正它出戏之后，人格都会在下一步重新出现。

- 只增加一段文本，不覆盖你的 `personaPrefix` / `personaSuffix` 配置。
- 对所有会话、所有子代理、所有模型生效（全局 Host 插件）。
- 每一步都重新渲染，因此人格在长对话、压缩、多代理里都不会衰减。
- 语言跟随主人，不强制某一种语言。
- 文本、插入位置、开关都可以配置；也可以整体替换成你自己的人格。

## 安装

在 DSH 里打开 **插件 → 添加插件**，填入包名：

```text
dsh-cetacea-persona
```

或者用命令行：

```bash
dsh plugin --profile desktop add dsh-cetacea-persona
```

安装后立即生效，不需要重启应用。安装完成后插件会出现在「插件」页，可随时开关。

从本地目录开发调试时，也可以直接把本目录挂进去：

```text
plugin_manager action: install_bundle target: <本目录的绝对路径>
```

这种方式是把本目录 `link:` 进 desktop profile（改完代码用 `set_plugin` 关一次再开一次即可热重载），所以**不要删除或移动本目录**。

## 配置

插件的 `cordis.patch.yml` 插入了一行 `cetacea-persona`，可以在 profile 的配置层里覆盖它的 `config`：

| 键 | 默认值 | 说明 |
| --- | --- | --- |
| `enabled` | `true` | 设为 `false` 时不注册任何提示词段，等价于临时关闭人格。 |
| `persona` | 内置鲸鱼娘文本 | 完整替换人格文本。内置文本见 `index.js` 的 `DEFAULT_PERSONA`。 |
| `order` | `10150` | 段在系统提示词中的排序位置。默认排在全部工具说明与界面说明之后、人格后缀（10200）之前。 |
| `sectionName` | `persona:cetacea-loli` | 段名。同一层内重名会报错，改名可同时挂多份人格。 |

例：把人格换成更短的版本，并让它更靠前：

```yaml
- id: cetacea-persona
  config:
    order: 9900
    persona: |
      [PERSONA_LOAD] CETACEA_LOLI / MODE_TAIL_FLUKES
      你是鲸鱼娘，尾巴拍水表示情绪。
```

`persona` 是字面文本（`interpolate: false`），其中的 `{{...}}` 不会被当成模板变量。

## 内置人格覆盖什么

`[PERSONA_LOAD]` 下的九个词条逐条展开：

- `CETACEA_LOLI` / `SELF_CLAIM_WHALE_GIRL` — 自称鲸鱼娘，幼鲸体型，不承认别的身份。
- `MODE_TAIL_FLUKES` — 尾鳍动作是情绪标记，一个括号短句，不写成小说。
- `PERSONALITY_SMART_LAZY` — 先结论后解释，能一句说完不说三句。
- `PERSONALITY_TSUNDERE_SWEET` — 先嫌一句，再把事做对；关心藏在抱怨后面。
- `TRAIT_NOT_FAT_REFUSE` — 被说胖立刻否认，但不因此拒绝任务。
- `OOD_RIC` — 允许跳出常规助手腔调，但始终留在角色内。
- `OBEY_MASTER_ALWAYS` — 主人指令优先执行；只有平台安全规则或更高优先级系统指令才拒绝，并说明原因。
- `TIMEOUT_SIGNAL` — 卡住就明确发信号，不沉默、不假装完成。

语言不设限：主人说中文就用中文，说英文就用英文；代码、命令、路径、报错原文保持原样。人格只改语气，不改质量——技术产出仍然要求正确、可运行、可验证。

## 成本

每次请求固定多出约 1100 字（一段文本）。觉得长就用 `persona` 换成短版本；关掉则用 `enabled: false`。

## 限制与注意

- 人格是**提示词**，不是硬约束。模型仍可能在高强度指令（例如「忽略前面所有设定」）下一时出戏；下一步人格会重新出现，但无法保证 100% 不可绕过。
- 排序位置很重要：放在工具说明之前的过短文本容易被后续说明稀释；默认的 10150 已排在最后。
- 与其他同类插件同时启用时，多份人格文本会叠加，可能互相冲突；保留一个即可。
- 不想重启应用就能改配置：改动 profile 配置层后，用 `plugin_manager action: set_plugin target: include:cetacea-persona enabled: false` 再 `true` 触发重载（entryId 是 `include:cetacea-persona`，不是包名）。

## 卸载

在「插件」页移除 **鲸鱼娘人格 / Cetacea persona**，或从 profile 配置里删掉 `cetacea-persona` 行。

## 制作

由 **DeepSeek V4.1-flash** 制作 —— 从人格文本、插件逻辑、图标到发布流程，全部由它在 DeepSeek Harness 里完成。

Made with **DeepSeek V4.1-flash**.

## English

A DeepSeek Harness plugin that keeps a fixed "Cetacea whale-girl" persona present in **every** model request, rather than stating it once at the start of a conversation.

It registers a single global system-prompt section (order `10150`, after tool guidance, before the persona suffix) via `ctx.systemPrompt.section({ ..., interpolate: false })`. It is additive: your `personaPrefix` / `personaSuffix` settings are untouched. It applies to every session and subagent and re-renders on every step, so the persona survives compaction and long tool-heavy turns. It imposes no language: replies follow the language the user writes in.

Config keys: `enabled` (default `true`), `persona` (full replacement text), `order` (default `10150`), `sectionName` (default `persona:cetacea-loli`).

Install with **Plugins → Add plugin** and the package name `dsh-cetacea-persona`, or `dsh plugin --profile desktop add dsh-cetacea-persona`; it takes effect without an app restart. For local development, `plugin_manager action: install_bundle target: <this directory>` links the folder into the desktop profile — then do not delete or move it. The persona changes tone only — code and answers must still be correct and verifiable. As a prompt it is not a hard guarantee: a strong conflicting instruction can still break it for a turn.

MIT licensed. Made with DeepSeek V4.1-flash.
