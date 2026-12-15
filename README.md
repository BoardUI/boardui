<a href="https://www.boardui.com"><img src=".github/readme-banner.png" alt="BoardUI, a React design system for agentic interfaces" width="100%"></a>

# BoardUI

[![npm](https://img.shields.io/npm/v/boardui?label=npm)](https://www.npmjs.com/package/boardui)
[![downloads](https://img.shields.io/npm/d18m/boardui?label=downloads&color=7c3aed)](https://www.npmjs.com/package/boardui)
[![license](https://img.shields.io/github/license/BoardUI/boardui)](LICENSE)
[![X](https://img.shields.io/badge/X-boardui-black?logo=x)](https://x.com/boardui)
[![Discord](https://img.shields.io/badge/Discord-join-5865F2?logo=discord&logoColor=white)](https://discord.gg/azcHkw8T6F)

BoardUI is a React design system for agentic interfaces: the parts an AI product needs and the parts every dashboard needs, in one visual language, as source files in your project. This repository is the whole free tier, and its homepage is a working AI chat on your own model key.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FBoardUI%2Fboardui&env=AI_API_KEY&envDescription=Your+model+provider+key%3A+OpenAI%2C+Anthropic%2C+Google%2C+OpenRouter%2C+Groq%2C+xAI+or+Vercel+AI+Gateway.+The+provider+is+read+from+the+key+itself.&envLink=https%3A%2F%2Fwww.boardui.com%2Fcomponents%2Fchat-starter&project-name=boardui-chat-starter&repository-name=boardui-chat-starter)

Click the button, paste one API key when Vercel asks for it, and the first deploy already answers.

This repository is generated from BoardUI's source and takes no pull requests. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Showcase

Recorded live from [boardui.com](https://www.boardui.com). Items marked <sup>Pro</sup> are part of [BoardUI Pro](https://www.boardui.com/#pricing) and are not in this repository; the rest install from here for free.

<table>
<tr>
<td width="50%" valign="top">
<a href="https://www.boardui.com/components/composer-attachments"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/readme/composer-attachments-dark.webp">
<img alt="Composer attachments: File tiles landing one by one above the prompt, each with its upload ring." src=".github/readme/composer-attachments.webp" width="100%">
</picture></a>
<br><a href="https://www.boardui.com/components/composer-attachments"><b>Composer attachments</b></a> <sup><a href="https://www.boardui.com/#pricing">Pro</a></sup><br>
<sub>File tiles landing one by one above the prompt, each with its upload ring.</sub>
</td>
<td width="50%" valign="top">
<a href="https://www.boardui.com/components/web-search"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/readme/web-search-dark.webp">
<img alt="Web search: The searches an agent ran and the sources it opened, streaming in." src=".github/readme/web-search.webp" width="100%">
</picture></a>
<br><a href="https://www.boardui.com/components/web-search"><b>Web search</b></a> <sup><a href="https://www.boardui.com/#pricing">Pro</a></sup><br>
<sub>The searches an agent ran and the sources it opened, streaming in.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://www.boardui.com/components/composer-loader"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/readme/composer-loader-dark.webp">
<img alt="Composer loader: An iridescent light orbiting the composer while the agent works." src=".github/readme/composer-loader.webp" width="100%">
</picture></a>
<br><a href="https://www.boardui.com/components/composer-loader"><b>Composer loader</b></a><br>
<sub>An iridescent light orbiting the composer while the agent works.</sub><br>
<sub><code>npx boardui@latest add composer-loader</code></sub>
</td>
<td width="50%" valign="top">
<a href="https://www.boardui.com/components/ai-image-generation"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/readme/image-generation-dark.webp">
<img alt="Image generation loader: Image generation with an animated countdown and reveal." src=".github/readme/image-generation.webp" width="100%">
</picture></a>
<br><a href="https://www.boardui.com/components/ai-image-generation"><b>Image generation loader</b></a> <sup><a href="https://www.boardui.com/#pricing">Pro</a></sup><br>
<sub>Image generation with an animated countdown and reveal.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://www.boardui.com/components/agent-progress"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/readme/agent-progress-dark.webp">
<img alt="Agent progress: Live multi-step progress and completion states." src=".github/readme/agent-progress.webp" width="100%">
</picture></a>
<br><a href="https://www.boardui.com/components/agent-progress"><b>Agent progress</b></a> <sup><a href="https://www.boardui.com/#pricing">Pro</a></sup><br>
<sub>Live multi-step progress and completion states.</sub>
</td>
<td width="50%" valign="top">
<a href="https://www.boardui.com/components/activity-rings-card"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/readme/playful-widgets-dark.webp">
<img alt="Playful widgets: Health widgets with activity rings and live charts." src=".github/readme/playful-widgets.webp" width="100%">
</picture></a>
<br><a href="https://www.boardui.com/components/activity-rings-card"><b>Playful widgets</b></a> <sup><a href="https://www.boardui.com/#pricing">Pro</a></sup><br>
<sub>Health widgets with activity rings and live charts.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://www.boardui.com/components/file-upload"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/readme/file-upload-dark.webp">
<img alt="File upload: Drag-and-drop uploads with validation and progress states." src=".github/readme/file-upload.webp" width="100%">
</picture></a>
<br><a href="https://www.boardui.com/components/file-upload"><b>File upload</b></a><br>
<sub>Drag-and-drop uploads with validation and progress states.</sub><br>
<sub><code>npx boardui@latest add file-upload</code></sub>
</td>
<td width="50%" valign="top">
<a href="https://www.boardui.com/components/weather"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/readme/weather-dark.webp">
<img alt="Weather: A generative UI answer card over a live WebGL sky that follows the forecast." src=".github/readme/weather.webp" width="100%">
</picture></a>
<br><a href="https://www.boardui.com/components/weather"><b>Weather</b></a> <sup><a href="https://www.boardui.com/#pricing">Pro</a></sup><br>
<sub>A generative UI answer card over a live WebGL sky that follows the forecast.</sub>
</td>
</tr>
</table>

## Templates

Full pages built from these components, each one a live demo on [boardui.com](https://www.boardui.com/templates). The chat starter is free and runs as this repository's homepage; the others are part of [BoardUI Pro](https://www.boardui.com/#pricing).

<a href="https://www.boardui.com/templates/multi-agent-chat"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/readme/agent-creator-dark.webp">
<img alt="The Multi-agent Chat template: a new agent is created, its emotion and shape wheels turned, a color and silhouette picked, and its name, label and description typed in" src=".github/readme/agent-creator.webp" width="100%">
</picture></a>

<a href="https://www.boardui.com/templates/multi-agent-chat"><b>Multi-agent Chat</b></a> <sup><a href="https://www.boardui.com/#pricing">Pro</a></sup><br>
<sub>Create a teammate in the agent editor: turn the emotion and shape wheels, pick a color and a silhouette, then give it a name, a label and a description. Its sidebar row and the chat update as you type.</sub>

### AI and agent templates

Chat, image generation and usage screens for AI products, from a free chat starter to multi-agent group chat.

<table>
<tr>
<td width="50%" valign="top">
<a href="https://www.boardui.com/components/ai-chat"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/readme/templates/ai-chat-dark.webp">
<img alt="AI Chat template: Full chat app with code panel and composer." src=".github/readme/templates/ai-chat.webp" width="100%">
</picture></a>
<br><a href="https://www.boardui.com/components/ai-chat"><b>AI Chat</b></a> <sup><a href="https://www.boardui.com/#pricing">Pro</a></sup><br>
<sub>Full chat app with code panel and composer.</sub>
</td>
<td width="50%" valign="top">
<a href="https://www.boardui.com/components/ai-image-generation"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/readme/templates/ai-image-generation-dark.webp">
<img alt="AI Image Generation template: Prompt thread with generation frame and gallery panel." src=".github/readme/templates/ai-image-generation.webp" width="100%">
</picture></a>
<br><a href="https://www.boardui.com/components/ai-image-generation"><b>AI Image Generation</b></a> <sup><a href="https://www.boardui.com/#pricing">Pro</a></sup><br>
<sub>Prompt thread with generation frame and gallery panel.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://www.boardui.com/components/ai-profile"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/readme/templates/ai-profile-dark.webp">
<img alt="AI Profile template: Contributions profile with heatmap and charts." src=".github/readme/templates/ai-profile.webp" width="100%">
</picture></a>
<br><a href="https://www.boardui.com/components/ai-profile"><b>AI Profile</b></a> <sup><a href="https://www.boardui.com/#pricing">Pro</a></sup><br>
<sub>Contributions profile with heatmap and charts.</sub>
</td>
<td width="50%" valign="top">
<a href="https://www.boardui.com/components/chat-starter"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/readme/templates/chat-starter-dark.webp">
<img alt="Chat Starter template: Free, deployable chat on your own model key." src=".github/readme/templates/chat-starter.webp" width="100%">
</picture></a>
<br><a href="https://www.boardui.com/components/chat-starter"><b>Chat Starter</b></a> <sup>Free</sup><br>
<sub>Free, deployable chat on your own model key.</sub>
</td>
</tr>
</table>

### Generative UI templates

Assistant chats that answer with a generative UI card, one template per card, from the weather over a live sky to places on a map.

<table>
<tr>
<td width="50%" valign="top">
<a href="https://www.boardui.com/components/weather-chat"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/readme/templates/weather-chat-dark.webp">
<img alt="Weather Chat template: Assistant chat that answers with the weather over a live sky." src=".github/readme/templates/weather-chat.webp" width="100%">
</picture></a>
<br><a href="https://www.boardui.com/components/weather-chat"><b>Weather Chat</b></a> <sup><a href="https://www.boardui.com/#pricing">Pro</a></sup><br>
<sub>Assistant chat that answers with the weather over a live sky.</sub>
</td>
<td width="50%" valign="top">
<a href="https://www.boardui.com/components/places-map-chat"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/readme/templates/places-map-chat-dark.webp">
<img alt="Places Map Chat template: Assistant chat that answers on a live map, from restaurants to gyms." src=".github/readme/templates/places-map-chat.webp" width="100%">
</picture></a>
<br><a href="https://www.boardui.com/components/places-map-chat"><b>Places Map Chat</b></a> <sup><a href="https://www.boardui.com/#pricing">Pro</a></sup><br>
<sub>Assistant chat that answers on a live map, from restaurants to gyms.</sub>
</td>
</tr>
</table>

### Admin dashboards

Responsive admin screens with a sidebar, KPI cards, charts and data tables, plus a kanban board for product teams.

<table>
<tr>
<td width="50%" valign="top">
<a href="https://www.boardui.com/components/home-dashboard"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/readme/templates/home-dashboard-dark.webp">
<img alt="Home Dashboard template: KPIs, revenue trend, and customers table." src=".github/readme/templates/home-dashboard.webp" width="100%">
</picture></a>
<br><a href="https://www.boardui.com/components/home-dashboard"><b>Home Dashboard</b></a> <sup><a href="https://www.boardui.com/#pricing">Pro</a></sup><br>
<sub>KPIs, revenue trend, and customers table.</sub>
</td>
<td width="50%" valign="top">
<a href="https://www.boardui.com/components/finance-dashboard"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/readme/templates/finance-dashboard-dark.webp">
<img alt="Finance Dashboard template: Cash-flow sankey, spending rings, and transactions table." src=".github/readme/templates/finance-dashboard.webp" width="100%">
</picture></a>
<br><a href="https://www.boardui.com/components/finance-dashboard"><b>Finance Dashboard</b></a> <sup><a href="https://www.boardui.com/#pricing">Pro</a></sup><br>
<sub>Cash-flow sankey, spending rings, and transactions table.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://www.boardui.com/components/marketing-dashboard"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/readme/templates/marketing-dashboard-dark.webp">
<img alt="Marketing Dashboard template: Acquisition funnel, spend charts, and campaigns table." src=".github/readme/templates/marketing-dashboard.webp" width="100%">
</picture></a>
<br><a href="https://www.boardui.com/components/marketing-dashboard"><b>Marketing Dashboard</b></a> <sup><a href="https://www.boardui.com/#pricing">Pro</a></sup><br>
<sub>Acquisition funnel, spend charts, and campaigns table.</sub>
</td>
<td width="50%" valign="top">
<a href="https://www.boardui.com/components/hr-management"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/readme/templates/hr-management-dark.webp">
<img alt="HR Management template: Headcount KPIs, hiring pipeline, and employees table." src=".github/readme/templates/hr-management.webp" width="100%">
</picture></a>
<br><a href="https://www.boardui.com/components/hr-management"><b>HR Management</b></a> <sup><a href="https://www.boardui.com/#pricing">Pro</a></sup><br>
<sub>Headcount KPIs, hiring pipeline, and employees table.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://www.boardui.com/components/medical-profile"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/readme/templates/medical-profile-dark.webp">
<img alt="Medical Profile template: Patient overview with health charts." src=".github/readme/templates/medical-profile.webp" width="100%">
</picture></a>
<br><a href="https://www.boardui.com/components/medical-profile"><b>Medical Profile</b></a> <sup><a href="https://www.boardui.com/#pricing">Pro</a></sup><br>
<sub>Patient overview with health charts.</sub>
</td>
<td width="50%" valign="top">
<a href="https://www.boardui.com/components/project-board"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/readme/templates/project-board-dark.webp">
<img alt="Project Board template: Kanban workspace with ticket panels, comments, and token charts." src=".github/readme/templates/project-board.webp" width="100%">
</picture></a>
<br><a href="https://www.boardui.com/components/project-board"><b>Project Board</b></a> <sup><a href="https://www.boardui.com/#pricing">Pro</a></sup><br>
<sub>Kanban workspace with ticket panels, comments, and token charts.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://www.boardui.com/components/team-settings"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/readme/templates/team-settings-dark.webp">
<img alt="Team Settings template: Members, billing, integrations, and account security pages." src=".github/readme/templates/team-settings.webp" width="100%">
</picture></a>
<br><a href="https://www.boardui.com/components/team-settings"><b>Team Settings</b></a> <sup><a href="https://www.boardui.com/#pricing">Pro</a></sup><br>
<sub>Members, billing, integrations, and account security pages.</sub>
</td>
<td width="50%"></td>
</tr>
</table>

## Why BoardUI?

- **Built for agent products.** Chat, thinking indicator, agent log, composer and sidebar, next to the tables, cards and forms around them.
- **Source, not a dependency.** `npx boardui add` copies the files into your project. Change anything.
- **One visual language.** Figma first, 400+ semantic tokens, light and dark from the same classes.
- **Accessible by default.** React Aria Components underneath, Tailwind CSS v4 on top, no runtime CSS.
- **RTL Support.** Direction-aware layouts, keyboard navigation, and overlays for Arabic, Hebrew, and other right-to-left languages.
- **Agent-native.** MCP server, agent skill, `AGENTS.md` rules and `llms.txt`, so coding agents build with the system.

## What's in this repository

- All 90 free items as source: base components, application blocks, tokens and type scale. The catalogue is below.
- The app: a chat at `/`, a dashboard with the two free charts, and sign-in and sign-up screens, all built from the components in this repository. Chat history stays in the visitor's browser. No database.
- `app/api/chat/route.ts`, which reads your key server-side and streams replies. The key never reaches the browser.

## Bring your own key

One variable. The provider is read from the key itself:

| Key looks like | Provider | Default model |
| --- | --- | --- |
| `sk-ant-...` | Anthropic | claude-haiku-4-5 |
| `sk-or-...` | OpenRouter | openai/gpt-5-nano |
| `sk-...` | OpenAI | gpt-5.4-mini |
| `AIza...` | Google Gemini | gemini-2.5-flash |
| `vck_...` | Vercel AI Gateway | openai/gpt-5-nano |
| `gsk_...` | Groq | llama-3.3-70b-versatile |
| `xai-...` | xAI | grok-4-fast-non-reasoning |

Create the key with a spending limit where the provider offers one: OpenRouter can cap the credits a key may spend, OpenAI has usage limits per project. The key never reaches the browser, but the chat itself is open to anyone who has your URL, so the cap is what bounds the cost.

Set `CHAT_MODEL` to use a different model. For Mistral or DeepSeek, whose keys have no recognisable shape, add `AI_PROVIDER=mistral` or `AI_PROVIDER=deepseek`. For any OpenAI-compatible server (Ollama, LM Studio, vLLM, LiteLLM, Together) set `AI_BASE_URL` and `CHAT_MODEL`. Every provider's usual variable (`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, ...) works too. See `.env.example`.

## Run it locally

```bash
npm install
cp .env.example .env.local   # then put your key in AI_API_KEY
npm run dev
```

## Install into an existing project

Every component in this repository also installs on its own, as source, into any Next.js project.

### With an agent

BoardUI has an MCP server, so Claude Code, Cursor and any MCP client can browse the catalog and install for you. Add it once:

```bash
claude mcp add boardui -- npx -y boardui@latest mcp
```

Cursor and most other clients take the same server in their MCP config:

```json
{
  "mcpServers": {
    "boardui": { "command": "npx", "args": ["-y", "boardui@latest", "mcp"] }
  }
}
```

Then ask in plain words. "Install every free BoardUI component" installs the whole free catalog in one go. "Add a data table and stat cards to the dashboard" installs just those and wires them in. The rules in `AGENTS.md` keep whatever it builds on BoardUI's tokens and type scale. Setup for VS Code, Codex and the rest is at [boardui.com/mcp](https://www.boardui.com/mcp).

### As an agent skill

The BoardUI skill teaches an agent the components, tokens and patterns, so it installs real BoardUI components instead of hand-building lookalikes. It lives in [`plugins/boardui/skills/boardui`](plugins/boardui/skills/boardui) and installs with the skills CLI, for Claude Code, Codex, Cursor and the other agents it supports:

```bash
npx skills add BoardUI/boardui
```

In Claude Code it also installs as a plugin, which brings the MCP server along:

```text
/plugin marketplace add BoardUI/boardui
/plugin install boardui@boardui
```

`npx boardui@latest skill` installs the same skill straight from boardui.com. More at [boardui.com/skill](https://www.boardui.com/skill).

### With the CLI

```bash
npx boardui@latest list              # every component, one line each
npx boardui@latest add data-table    # one component and what it depends on
npx boardui@latest add --all         # everything in this repository
```


## RTL Support

BoardUI supports Arabic, Hebrew, and other right-to-left languages with the same component source. The app already uses `DirectionProvider` in `app/layout.tsx`. To switch the whole app to Arabic, change the document and provider together:

```tsx
import { DirectionProvider } from "@/components/foundations/direction/direction";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <DirectionProvider locale="ar">{children}</DirectionProvider>
      </body>
    </html>
  );
}
```

Keep the existing font classes, metadata, and theme script when updating your layout. Use `he` for Hebrew, or `en-US` with `dir="ltr"` for English. Choose a font with Arabic or Hebrew coverage. Nest providers for regions in another language; CSS direction alone does not configure React Aria keyboard navigation, calendars, or portalled menus.

In an existing project, install the foundation with `npx boardui@latest add direction`. Use logical styles such as `ps`/`pe`, `ms`/`me`, `start`/`end`, and `text-start`/`text-end` for your own layouts. Mirror navigation arrows and drawer motion, and pass `dir={useDirection()}` to custom portal roots. Keep email addresses, URLs, code, and OTP digits in LTR regions; their fields still align with the surrounding layout.

Translate labels, placeholders, and accessible names in your application's translation layer, and use `Intl` for dates, numbers, and currencies. The optional `template-copy` foundation provides `TemplateCopyProvider` for translating display copy. Direction and translation are configured separately; Chinese (`zh-CN`) uses LTR.

When working with an agent, ask it to read the `direction` component and usage examples, install it, and configure the matching document and provider locale. The rules in `AGENTS.md` and `.cursor/rules/boardui.mdc` include the direction conventions. For an older installation, preserve your customizations before refreshing component source and global styles.

See the [RTL setup guide and live Arabic/Hebrew examples](https://www.boardui.com/rtl).

The live examples use the actual Auth Card, Date Range Picker, Radio Cards, and Checkbox components. For example, these preferences show both checkbox states in Arabic:

```tsx
"use client";

import { DirectionProvider } from "@/components/foundations/direction/direction";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";

export function Preferences() {
  return (
    <DirectionProvider locale="ar">
      <div className="flex flex-col gap-4">
        <SegmentedControl aria-label="الفترة" defaultSelectedKeys={["weekly"]}>
          <SegmentedControlItem id="daily">يومي</SegmentedControlItem>
          <SegmentedControlItem id="weekly">أسبوعي</SegmentedControlItem>
          <SegmentedControlItem id="monthly">شهري</SegmentedControlItem>
          <SegmentedControlItem id="yearly">سنوي</SegmentedControlItem>
        </SegmentedControl>
        <Checkbox defaultSelected>إشعارات البريد الإلكتروني</Checkbox>
        <Checkbox>تحديثات المنتج</Checkbox>
      </div>
    </DirectionProvider>
  );
}
```

For Hebrew, use `locale="he"` with the labels `התראות בדוא״ל` and `עדכוני מוצר`. The first checkbox starts checked; the second starts unchecked. Both remain interactive and follow the provider's direction.


## Components

### Application blocks

Composed screens and panels: sidebars, chat, tables, settings, cards.

| Component | What it is | Install |
| --- | --- | --- |
| [Agent Chat](https://www.boardui.com/components/chat-starter) | A working chat app: app sidebar, streaming replies, thinking indicator, a composer pill with stop control, a chat-history rail with local thread switching, and a setup notice when no provider key is set. | `npx boardui@latest add agent-chat` |
| [Agent Log](components/application/agent-log/agent-log.tsx) | Shared streaming-log machinery: the reveal ticker, the blur-in with its soft clipping edge, and the curved tree guide that draws itself. Behind Task List and Web Search. | `npx boardui@latest add agent-log` |
| [Agent Thinking](https://www.boardui.com/components/agent-thinking) | Agent thinking indicator for chat composers — dot wave, dot spin, stars, and infinity variants with a shimmering label and elapsed timer. | `npx boardui@latest add agent-thinking` |
| [App Shell](components/application/app-shell/app-shell.tsx) | Page frame for the chat starter: the sidebar, a phone drawer, and a titled content card, carrying the starter's own navigation so the sidebar only links to pages the app has. | `npx boardui@latest add app-shell` |
| [Auth Card](https://www.boardui.com/components/auth-card) | Sign-in and sign-up cards with social providers stacked with labels or inline as icons, plus email fields and a CTA. | `npx boardui@latest add auth-card` |
| [Composer Loader](https://www.boardui.com/components/composer-loader) | Loading state that wraps a chat composer — an iridescent light band orbiting the rim with a soft inward bloom, fading in while the agent works. | `npx boardui@latest add composer-loader` |
| [Data Grid](https://www.boardui.com/components/data-grid) | Virtualized spreadsheet with editable cells, range selection, filters, resizable columns, undo and redo, summaries, and CSV export. | `npx boardui@latest add data-grid` |
| [Data Table](https://www.boardui.com/components/data-table) | TanStack-powered data table with sorting, selection, and pagination. | `npx boardui@latest add data-table` |
| [Important Alerts Card](https://www.boardui.com/components/medical-profile) | Scrollable alert feed with tinted icon circles and date pills. | `npx boardui@latest add important-alerts-card` |
| [Notification Center](https://www.boardui.com/components/notification-center) | Tabbed activity inbox with grouped notifications, unread state, avatars, status icons, and inline actions. | `npx boardui@latest add notification-center` |
| [Orders Chart Card](https://www.boardui.com/components/orders-chart-card) | Free chart card: a year of monthly orders as bars, this year beside last year for every month, with a count-up headline, delta chip and hover readout. | `npx boardui@latest add orders-chart-card` |
| [Patient Info Card](https://www.boardui.com/components/medical-profile) | Profile card with avatar and label/value detail rows. | `npx boardui@latest add patient-info-card` |
| [Revenue Chart Card](https://www.boardui.com/components/revenue-chart-card) | Free chart card: a year of monthly revenue as an area against the year before, with a count-up headline, delta chip and hover readout per month. | `npx boardui@latest add revenue-chart-card` |
| [Settings Modal](https://www.boardui.com/components/settings-modal) | Controlled settings dialog with twelve working pages: General, Profile, Appearance, Billing, Rules and Workflows, Tools, Storage, Desktop app, Plugins, Developer, Skills, and Git. | `npx boardui@latest add settings-modal` |
| [Sidebar](https://www.boardui.com/components/sidebar) | The floating dashboard sidebar with a tab row (Home, Chat, Team), quick search, nav rows, the team menu, and the user menu. | `npx boardui@latest add sidebar` |
| [Stat Cards](https://www.boardui.com/components/stat-cards) | KPI stat card row with delta chips. | `npx boardui@latest add stat-cards` |
| [Theme Toggle](https://www.boardui.com/components/theme-toggle) | Manual light/dark control with a click-origin reveal, local persistence, and no system-theme dependency. | `npx boardui@latest add theme-toggle` |

### Base components

The everyday building blocks.

| Component | What it is | Install |
| --- | --- | --- |
| [Accordion](https://www.boardui.com/components/accordion) | Sections that expand in place in divided, contained and separated styles, with a smooth height and blur transition, built on React Aria. | `npx boardui@latest add accordion` |
| [Announcement](https://www.boardui.com/components/announcement) | Dismissible announcement card used in the sidebar footer. | `npx boardui@latest add announcement` |
| [Avatar](https://www.boardui.com/components/avatar) | Image or initials avatar in multiple sizes and tints. | `npx boardui@latest add avatar` |
| [Badge](https://www.boardui.com/components/counter#badge) | Renamed to Counter: installs Counter plus a Badge re-export for existing imports. | `npx boardui@latest add badge` |
| [Breadcrumb](https://www.boardui.com/components/breadcrumb) | Icon-capable breadcrumb trail. | `npx boardui@latest add breadcrumb` |
| [Button](https://www.boardui.com/components/button) | Primary, secondary, ghost, and danger buttons in three sizes, with leading and trailing icons and square icon-only buttons in every variant. | `npx boardui@latest add button` |
| [Button Group](https://www.boardui.com/components/button-group) | Row of secondary-style buttons fused into one bordered control with hairline dividers and selectable items. | `npx boardui@latest add button-group` |
| [Carousel](https://www.boardui.com/components/carousel) | Gallery carousel built on CSS scroll-snap: swipe, arrows and a position indicator. | `npx boardui@latest add carousel` |
| [Checkbox](https://www.boardui.com/components/checkbox) | React Aria checkbox with animated tick and indeterminate state. | `npx boardui@latest add checkbox` |
| [Checkbox Card](https://www.boardui.com/components/checkbox) | Bordered selectable card driven by a checkbox. | `npx boardui@latest add checkbox-card` |
| [Chip](https://www.boardui.com/components/chip) | Status/delta chips in bold and soft variants across the accent palette. | `npx boardui@latest add chip` |
| [Close Button](https://www.boardui.com/components/close-button) | Compact dismiss button for banners, modals, and chips. | `npx boardui@latest add close-button` |
| [Color Picker](https://www.boardui.com/components/color-picker) | Saturation field, hue and opacity rails, hex field and presets, inline or behind a swatch popover, on React Aria's color components. | `npx boardui@latest add color-picker` |
| [Combobox](https://www.boardui.com/components/combobox) | Text field that filters a compact list as you type, picking one row or several as removable tags, with sections, custom values and Input's field states, built on React Aria. | `npx boardui@latest add combobox` |
| [Command Palette](https://www.boardui.com/components/command-palette) | ⌘K palette of searchable commands with sections, icons and shortcuts, built-in or custom filtering, on React Aria's Autocomplete and Menu. | `npx boardui@latest add command-palette` |
| [Context Menu](https://www.boardui.com/components/context-menu) | Right-click, long-press and Shift+F10 menu anchored to the pointer, with icons, shortcuts, submenus and checkable rows, on React Aria's Menu. | `npx boardui@latest add context-menu` |
| [Counter](https://www.boardui.com/components/counter) | Numeric counter pill for nav counts and unread totals. | `npx boardui@latest add counter` |
| [Date Calendar](https://www.boardui.com/components/date-calendar) | Inline month calendar for a date or a range, on Date Picker's month panel, with today marked and unavailable days struck through, on React Aria's Calendar. | `npx boardui@latest add date-calendar` |
| [Date Picker](https://www.boardui.com/components/date-picker) | Single-date picker with month navigation, built on React Aria. | `npx boardui@latest add date-picker` |
| [Date Range Picker](https://www.boardui.com/components/date-picker) | Two-month range picker sharing the date-picker chrome. | `npx boardui@latest add date-range-picker` |
| [Divider](https://www.boardui.com/components/divider) | Horizontal content divider with single-line, double-line, filled, and aligned variants. | `npx boardui@latest add divider` |
| [Drawer](https://www.boardui.com/components/drawer) | Panel that slides in from any edge over a dimmed page, for filters, details and bottom sheets, sharing Modal's header, body and actions. | `npx boardui@latest add drawer` |
| [Dropdown](https://www.boardui.com/components/dropdown) | Composable popover menu (trigger, panel, groups, rows, dividers) in a roomy or compact density, built on React Aria: the recipe behind the sidebar team and account menus. | `npx boardui@latest add dropdown` |
| [File Upload](https://www.boardui.com/components/file-upload) | Drag-and-drop file upload with validation, animated progress, and a completion callback. | `npx boardui@latest add file-upload` |
| [Icon Button](https://www.boardui.com/components/button#icon-buttons) | Deprecated: Button's icon-only mode under its old name, kept so existing IconButton imports keep working. New code uses Button with iconOnly. | `npx boardui@latest add icon-button` |
| [Input](https://www.boardui.com/components/input) | Text input with label, hint text, error states, and leading icon support. | `npx boardui@latest add input` |
| [Input OTP](https://www.boardui.com/components/input-otp) | One-time-code field with a monospace box per digit, paste distribution and autofill support. | `npx boardui@latest add input-otp` |
| [Kbd](https://www.boardui.com/components/counter) | Keyboard shortcut hint pill. | `npx boardui@latest add kbd` |
| [Link Button](https://www.boardui.com/components/link-button) | Inline text action styled like a link — primary/secondary variants, three sizes, icon support, renders <a> or <button>. | `npx boardui@latest add link-button` |
| [Meeting Scheduler](https://www.boardui.com/components/date-picker) | Date + time-slot scheduler popover. | `npx boardui@latest add meeting-scheduler` |
| [Meter](https://www.boardui.com/components/meter) | A level within a known range (storage, seats, quotas) with status tones, drawn on Progress's track and built on React Aria. | `npx boardui@latest add meter` |
| [Modal](https://www.boardui.com/components/modal) | Dialog over a dimmed page with a header, scrolling body and actions, plus an alert dialog for destructive confirms. | `npx boardui@latest add modal` |
| [Notification](https://www.boardui.com/components/notification) | Dismissible notification with status icons, avatars, action buttons, and timed countdown. | `npx boardui@latest add notification` |
| [Number Field](https://www.boardui.com/components/number-field) | Number input with minus and plus steppers, locale-aware currency, percent and unit formatting, and limits, on React Aria's NumberField. | `npx boardui@latest add number-field` |
| [Pagination](https://www.boardui.com/components/pagination) | Numbered pagination with prev/next and ellipsis collapsing. | `npx boardui@latest add pagination` |
| [Popover](https://www.boardui.com/components/popover) | Free-form content anchored to a trigger, with an optional arrow, smart positioning and the menu family's motion, built on React Aria. | `npx boardui@latest add popover` |
| [Progress](https://www.boardui.com/components/progress) | Progress bar and ring, determinate or indeterminate, with an eased fill and a layered light sweep, built on React Aria. | `npx boardui@latest add progress` |
| [Radio](https://www.boardui.com/components/radio) | React Aria radio group with the gradient selected dot, two sizes, and the bare RadioDot glyph for menu rows. | `npx boardui@latest add radio` |
| [Radio Card](https://www.boardui.com/components/radio) | Bordered selectable card driven by a radio — the radio flavor of Checkbox Card. | `npx boardui@latest add radio-card` |
| [Search Field](https://www.boardui.com/components/search-field) | Pill or rounded search input with a clear button that fades in, Escape to clear, and a loading state, on React Aria's SearchField. | `npx boardui@latest add search-field` |
| [Segmented Control](https://www.boardui.com/components/segmented-control) | Pill-style segmented control (Weekly / Monthly / Yearly switchers). | `npx boardui@latest add segmented-control` |
| [Select](https://www.boardui.com/components/select) | React Aria select with styled trigger, a compact non-modal menu, and free-form item content. | `npx boardui@latest add select` |
| [Skeleton](https://www.boardui.com/components/skeleton) | Content-shaped placeholders with a layered light sheen that size themselves to real content and blur it in once loaded. | `npx boardui@latest add skeleton` |
| [Slider](https://www.boardui.com/components/slider) | Single-value and min/max range sliders with exact-value bubbles and keyboard controls. | `npx boardui@latest add slider` |
| [Social Button](https://www.boardui.com/components/social-button) | Sign-in buttons for 24 providers, with brand logos, three colour treatments and an icon-only form. | `npx boardui@latest add social-button` |
| [Spinner](https://www.boardui.com/components/spinner) | Orbiting light drawn in three layers (a crisp arc, a tight glow and a wide bloom) in five sizes and any text colour, announced as loading. | `npx boardui@latest add spinner` |
| [Status Dot](https://www.boardui.com/components/chip) | Colored status indicator dot used inside selects and tables. | `npx boardui@latest add status-dot` |
| [Switch](https://www.boardui.com/components/switch) | Skeuomorphic toggle switch in two sizes. | `npx boardui@latest add switch` |
| [Switch Card](https://www.boardui.com/components/switch) | Bordered settings row driven by a switch. | `npx boardui@latest add switch-card` |
| [Table](https://www.boardui.com/components/table) | Static table primitives matching the dashboard tables. | `npx boardui@latest add table` |
| [Tabs](https://www.boardui.com/components/tabs) | Underline and pill tab variants built on React Aria. | `npx boardui@latest add tabs` |
| [Tag Group](https://www.boardui.com/components/tag-group) | Selectable or removable tags in Chip's colours, with keyboard navigation and an empty state, on React Aria's TagGroup. | `npx boardui@latest add tag-group` |
| [Textarea](https://www.boardui.com/components/textarea) | Multiline text field with auto-grow, character count, and Input's label, hint and states. | `npx boardui@latest add textarea` |
| [Time Field](https://www.boardui.com/components/time-field) | Time of day typed segment by segment in Input's field, with 12 and 24 hour cycles, seconds and limits, on React Aria's TimeField. | `npx boardui@latest add time-field` |
| [Toast](https://www.boardui.com/components/toast) | toast() calls from anywhere and a Toaster region that stacks them as Notification cards, with actions, updates, limits and pause on hover. | `npx boardui@latest add toast` |
| [Token Input](https://www.boardui.com/components/token-input) | Prompt field where @ adds files and people and / runs commands as atomic tokens, with suggestion menus at the caret, undo, IME-safe editing, and copy and paste that keep tokens. Behaviour ported from vercel-labs/ui (Apache-2.0). | `npx boardui@latest add token-input` |
| [Tooltip](https://www.boardui.com/components/tooltip) | Light-surface tooltip built on React Aria. | `npx boardui@latest add tooltip` |
| [Tree View](https://www.boardui.com/components/tree-view) | Nested folders and structured content with expandable branches, selection, guide lines, and keyboard navigation. | `npx boardui@latest add tree-view` |

### Foundations

Tokens, type scale, global styles, utilities, and the agent rules.

| Component | What it is | Install |
| --- | --- | --- |
| [Agent rules](.cursor/rules/boardui.mdc) | Always-on design rules for AI agents (semantic tokens, type scale, conventions), installed as a Cursor rule file. | `npx boardui@latest add rules` |
| [Agent runtime](https://www.boardui.com/components/chat-starter) | Streaming chat endpoint for agent templates: one AI_API_KEY from OpenAI, Anthropic, Google, OpenRouter, Groq, xAI or Vercel AI Gateway (or any OpenAI-compatible server by URL), a config probe for unconfigured deploys, and the message contract the BoardUI chat UI installs against. | `npx boardui@latest add agent-runtime` |
| [Chevron icons](https://www.boardui.com/components/dropdown) | Custom chevron glyphs (select caret, sortable table headers) matching the Figma strokes. | `npx boardui@latest add chevrons` |
| [cx utility](utils/cx.ts) | tailwind-merge wrapper aware of BoardUI's composite text styles, plus the sortCx helper. | `npx boardui@latest add cx` |
| [Direction Provider](https://www.boardui.com/rtl#direction-provider) | Locale and layout direction for RTL and LTR regions, React Aria interactions, and portals. | `npx boardui@latest add direction` |
| [Directional icons](utils/directional-icon.ts) | Mirrors navigation arrows and sidebar glyphs in RTL while preserving non-directional icons. | `npx boardui@latest add directional-icon` |
| [Directional scrolling](utils/scroll-direction.ts) | Logical horizontal scroll offsets and item alignment for RTL and LTR carousels and tab strips. | `npx boardui@latest add scroll-direction` |
| [Global styles](styles/globals.css) | Tailwind entry css: dark-mode variant, base resets, component animations, and table styling. Imports theme.css and typography.css. | `npx boardui@latest add globals` |
| [Logo](components/foundations/brand/logo.tsx) | BoardUI brand mark placeholder — swap with your own logo component. | `npx boardui@latest add logo` |
| [Scroll fade](components/foundations/scroll-fade/scroll-fade.tsx) | Progressive top blur and surface fade for internal scroll regions, easing in over the first 24px scrolled. | `npx boardui@latest add scroll-fade` |
| [Template copy](components/foundations/template-copy/template-copy.tsx) | Optional application translations for template labels, sample content, and accessible names, preserving identifiers and input values. | `npx boardui@latest add template-copy` |
| [Theme tokens](https://www.boardui.com/components/color) | Color primitives, semantic tokens (text/background/border/foreground/chart), radii, shadows, and button gradient utilities. | `npx boardui@latest add theme` |
| [Typography tokens](https://www.boardui.com/components/typography) | The full Figma type scale as composite text-{family}-{weight} Tailwind utilities. | `npx boardui@latest add typography` |
| [useCountUp hook](hooks/use-count-up.ts) | Animated rolling number hook used by chart headline figures. | `npx boardui@latest add use-count-up` |
| [useDismissOnOutsidePress hook](utils/use-dismiss-on-outside-press.ts) | Closes React Aria popovers on outside press without swallowing the outside click. | `npx boardui@latest add use-dismiss-on-outside-press` |

## BoardUI Pro

Everything in this repository is free and complete. Pro adds the full-page templates and the richer components, 13 templates and 38 components, installed into the same project as source: `npx boardui@latest login <key>` once, then `add` as usual. One-off payment, no subscription. See [www.boardui.com/#pricing](https://www.boardui.com/#pricing).

<details>
<summary>The 13 templates</summary>

| Name | What it is |
| --- | --- |
| [AI Chat Template](https://www.boardui.com/components/ai-chat) | Full AI chat app: sidebar, resizable code panel, composer with model/effort controls. |
| [AI Image Generation Template](https://www.boardui.com/components/ai-image-generation) | Prompt thread with a live generation frame and feedback actions, plus a gallery panel of past generations. |
| [AI Profile Template](https://www.boardui.com/components/ai-profile) | AI contributions profile: cover card with activity heatmap, 30-day agents bar chart, and tokens trend chart. |
| [Finance Dashboard Template](https://www.boardui.com/components/finance-dashboard) | Balance KPIs, a cash-flow sankey, spending rings, portfolio bubbles, a daily spending heatmap, and a transactions data table. |
| [Home Dashboard Template](https://www.boardui.com/components/home-dashboard) | KPI stat cards, revenue trend, earnings chart, contributions heatmap, and a customers table in a responsive app shell. |
| [HR Management Template](https://www.boardui.com/components/hr-management) | Headcount KPIs, recent hires, hiring pipeline, engagement radar, hires vs. attrition, team breakdowns, and an employees data table. |
| [Marketing Dashboard Template](https://www.boardui.com/components/marketing-dashboard) | Campaign KPIs, acquisition funnel, spend by channel, traffic sources, ad spend vs. ROAS, visitors by channel, and a campaigns data table. |
| [Medical Report Template](https://www.boardui.com/components/medical-profile) | Patient overview with steps, sleep score, activity rings, and most-active-days charts. |
| [Multi-agent Chat Template](https://www.boardui.com/components/multi-agent-chat) | Individual and group agent conversations with ten animated paper agents, a live agent creator, and a customizable composer. |
| [Places Map Chat Template](https://www.boardui.com/components/places-map-chat) | A chat that answers with a Places Map of restaurants, hotels, cinemas, things to do, flats to rent or gyms, as cards or tiles, plus restaurant booking, filters, an itinerary, a comparison, a single answer and a phone layout. |
| [Project Board Template](https://www.boardui.com/components/project-board) | A responsive kanban workspace with sortable tickets, animated ticket creation and detail panels, editable properties, comments, and token usage charts. |
| [Team Settings Template](https://www.boardui.com/components/team-settings) | Six team settings pages and a Support page in the dashboard frame: people and roles, billing and invoices, company details, integrations and API keys, notifications, account security, and support requests. |
| [Weather Chat Template](https://www.boardui.com/components/weather-chat) | A chat that answers a weather question with the Weather card over a live sky: sunny, cloudy, rain, snow, a thunderstorm and fog, each on a route of its own. |

</details>

<details>
<summary>The 38 components</summary>

| Name | What it is |
| --- | --- |
| [Activity Rings Card](https://www.boardui.com/components/activity-rings-card) | Apple Watch-style concentric goal rings with stat tiles. |
| [Agent Avatar](https://www.boardui.com/components/multi-agent-chat) | Animated paper avatars with wandering eyes, expressive faces, nine silhouettes, and dimensional turn animations. |
| [Agent Creator](https://www.boardui.com/components/agent-creator) | A controlled agent creator sidebar with animated avatars, emotion and shape pickers, custom colors, profile fields, and voice preferences. |
| [Agent Limits Card](https://www.boardui.com/components/agent-limits-card) | Context window usage bar with an expandable token breakdown, collapsible groups, and plan usage limits with reset times. |
| [Agent Progress](https://www.boardui.com/components/agent-progress) | Collapsible multi-step AI task progress with animated active, pending, and completed states. |
| [Area Chart Card](https://www.boardui.com/components/area-chart-card) | Multi-series area chart with stacked, overlapping and 100% variants, gradient fills, period dropdown and stat tiles. |
| [Bar List Card](https://www.boardui.com/components/bar-list-card) | Analytics breakdown list: ranked rows with share bars behind the labels, tabbed lists, metric caption, and a show-more pill. |
| [Calendar](https://www.boardui.com/components/calendar) | Month-view calendar with event chips, details popover, month switcher, and inbox feed. |
| [Combo Chart Card](https://www.boardui.com/components/combo-chart-card) | Bar-plus-line combo chart with independent left and right axes, hover dimming, and a pulsing active dot. |
| [Composer](https://www.boardui.com/components/composer) | The AI chat composer, whole package: attachment and model menus, voice and send controls, the status bar, and the liquid-glass loading treatment for its controls. |
| [Composer Attachments](https://www.boardui.com/components/composer-attachments) | The Composer Panel carrying attachments: image and document tiles above the prompt, landing one after another with the upload ring drawing around each. |
| [Composer Panel](https://www.boardui.com/components/composer-panel) | The two-row AI chat composer: prompt on top, add, permission, model, mic and send controls below, and a status tab with branch, project folder and context meter hanging off the card. |
| [Contributions Card](https://www.boardui.com/components/contributions-card) | GitHub-style contributions heat grid with swappable accent family. |
| [Earnings Chart Card](https://www.boardui.com/components/earnings-chart-card) | Bar chart card with period switcher, count-up headline, and hover outline. |
| [Funnel Chart Card](https://www.boardui.com/components/funnel-chart-card) | Horizontal flow funnel with curved or sharp tapers, centred conversion pills, mono option, and a value/name footer under every column. |
| [Heatmap Chart Card](https://www.boardui.com/components/heatmap-chart-card) | Matrix heatmap card (rows × columns) with a theme-following ramp, hover-linked headline, and Less → More legend. |
| [Line Chart Card](https://www.boardui.com/components/line-chart-card) | Line/area chart card with gradient fill, curved or sharp interpolation, and animated active dot. |
| [Most Active Days Card](https://www.boardui.com/components/most-active-days-card) | Continuous vertical month calendar with per-day mini activity rings. |
| [Multi-agent Chat](https://www.boardui.com/components/multi-agent-chat) | An agent workspace with individual and group conversations, a live avatar editor, and the BoardUI composer. |
| [Places Map](https://www.boardui.com/components/places-map#your-own) | The generative UI answer card for places, without any places of its own: a styled MapLibre map with pins and a column of cards that follows it, expanding into a full-screen map with a detail panel. Every places-map kind (restaurants, hotels, cinemas, things to do, flats, gyms) is built on it, and it takes your own places, cards, pins and panel. |
| [Places Map - Cinemas](https://www.boardui.com/components/places-map#tickets) | A Places Map of cinemas: ticket-price pins and a column of cinema cards that follows it, expanding into a full-screen map whose detail panel sells tickets (the day's showtimes, a seat plan, the total and Buy tickets). |
| [Places Map - Flats to Rent](https://www.boardui.com/components/places-map#floor-plan) | A Places Map of flats to rent: monthly-rent pins and a column of cards with beds, size and the trip in, expanding into a full-screen map whose detail panel draws the floor plan to scale and books a viewing. |
| [Places Map - Gyms](https://www.boardui.com/components/places-map#timetable) | A Places Map of gyms: drop-in price pins and a column of cards with the rating and the last class, expanding into a full-screen map whose detail panel has the week's class timetable to book from. |
| [Places Map - Hotels](https://www.boardui.com/components/places-map#room-booking) | A Places Map of hotels: nightly-price pins and a column of hotel cards that follows it, expanding into a full-screen map whose detail panel books a room (dates, guests, room types, the total and Reserve). |
| [Places Map - Restaurants](https://www.boardui.com/components/places-map#kinds) | A Places Map of restaurants: rating pins and a column of restaurant cards that follows the map as it moves, expanding into a full-screen map with a scrolling detail panel (photos, hours, reviews, what to order), plus table booking, filters, an itinerary, a comparison table and a single answer. |
| [Places Map - Things to Do](https://www.boardui.com/components/places-map#popular-times) | A Places Map of things to do: entry-price pins and a column of cards that say when each place is calm, expanding into a full-screen map whose detail panel charts popular times for every day of the week. |
| [Project Board](https://www.boardui.com/components/project-board) | Sortable kanban board with ticket detail side panels, editable properties, comments, purple token charts, and smooth cross-column drag and drop. |
| [Questionnaire](https://www.boardui.com/components/questionnaire) | Plan-mode questions as a chat card: one question per step with checkbox or numbered rows, a free-text Other row, step pills and Previous / Next, sliding between questions as the card animates to each one's height. |
| [Radar Chart Card](https://www.boardui.com/components/radar-chart-card) | Radar chart card with filled, dotted, lines-only, and centre-score variants, hover-linked headline, and multi-series legend. |
| [Radial Chart Card](https://www.boardui.com/components/radial-chart-card) | Radial bar chart card: concentric rings (plain, labelled, or over a grid), single-value gauges, and a stacked half gauge. |
| [Sankey Chart Card](https://www.boardui.com/components/sankey-chart-card) | Sankey flow card with pill nodes, target-tinted links, source and share labels, and hover isolation. |
| [Scatter Chart Card](https://www.boardui.com/components/scatter-chart-card) | Scatter and bubble chart with grouped series, an optional size measure, hover isolation and stat tiles. |
| [Sleep Score Card](https://www.boardui.com/components/sleep-score-card) | Segmented score ring with hover-focused sub-scores and metric rows. |
| [Stage Bars Card](https://www.boardui.com/components/stage-bars-card) | Funnel stages as rounded horizontal pills with name, value, and share per stage, animated widths, and a mono option. |
| [Steps Card](https://www.boardui.com/components/steps-card) | Weekly steps bar chart with week switcher, count-up headline, and hover outline. |
| [Task List](https://www.boardui.com/components/task-list) | Streaming agent task log: tasks reveal step by step with soft height, blur, and a shimmering running title. |
| [Weather](https://www.boardui.com/components/weather) | The generative UI answer card for weather: now, the week ahead and today's temperature, rain or wind chart, over a live WebGL sky drawn for the forecast: sunny with a lens-flared sun, cloudy, rain, snow, a thunderstorm with lightning, or fog. |
| [Web Search](https://www.boardui.com/components/web-search) | Streaming research trail: the queries an agent ran and the sources it opened, with real site marks. |

</details>

## Before going public

Requests bill to whoever owns the key, and anyone who has your URL can send them. Three ways to bound that, simplest first: create the key with a spending limit, turn on Vercel's deployment protection for a personal deployment, and put a rate limit in front of `/api/chat` before pointing the internet at it.

## License

[MIT](LICENSE). Use it, change it, ship it, share it. BoardUI Pro components and templates are sold separately under the [BoardUI License](https://www.boardui.com/license).
