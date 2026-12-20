# AccessAIble

## Documentation

[System overview](docs/system-overview.md)

[Glossary](docs/glossary.md)

## What the project is

AccessAIble is a website that reviews another website for user experience and accessibility.

The idea is related to existing services where a user provides a link and the service evaluates how reachable or searchable that site is for AI. AccessAIble takes a different direction. It evaluates whether a site is considerate of its users, especially user experience and accessibility, which can be hard for the site owner to notice.

The initial target is application sites and form-filling sites, such as portals for government services or other applications.

### Target users

The target users are business people and vibe-coders who want to review a site they have created. They are often not familiar with software development or with the HCI ideas behind interface design. Some may not know that UX is a named concern. They still want professional suggestions.

## Pages

| Page | Route | Role |
| --- | --- | --- |
| Landing | `/` | Explains the product and leads to a review and the report list |
| Task form | `/tasks` | Collects the site address, expected user flow, field values, optional second workflow, report language, and leftover-records acknowledgment |
| Progress | `/tasks/:taskId` | Polls one task, shows the inferred round and browser-setup table, and offers cancel or the finished report |
| Report list | `/reports` | Lists the tasks this browser has started, with site, status, report language, and a progress or report link |
| Report | `/reports/:taskId` | Renders the provisional report layout for one stored report object and the images it names |

The browser calls the API at `http://127.0.0.1:8000`. Those calls live in `src/api/client.ts` and use the task routes, including the nested report and report-image routes. The HTTP contract is `docs/API.md` in the AccessAIble-Backend repository. The report list is the task ids this browser has stored. Interface strings are in `src/i18n/locales/en.json` and `src/i18n/locales/zh-Hant.json`. The supported interface languages are listed in `src/i18n/uiLanguage.ts`. The header language menu reads that list. Page components are in `src/pages/`.

## Repository structure

```text
AccessAIble/
├── docs/
│   ├── glossary.md              Preferred product names
│   ├── open-questions.md        Unconfirmed workflow and schema items
│   └── system-overview.md       High-level system description
├── public/
│   └── favicon.svg              Site icon
├── src/
│   ├── api/
│   │   ├── client.ts            HTTP calls to the backend
│   │   └── types.ts             Request and response types
│   ├── components/
│   │   ├── ui/                  Shared button, card, input, menu, and form controls
│   │   ├── AppLayout.tsx        Header and page shell
│   │   └── LanguageSwitcher.tsx Interface language menu
│   ├── i18n/
│   │   ├── locales/
│   │   │   ├── en.json          English interface strings
│   │   │   └── zh-Hant.json     Traditional Chinese interface strings
│   │   ├── i18n.ts              i18n setup
│   │   └── uiLanguage.ts        Supported UI languages and saved choice
│   ├── pages/
│   │   ├── LandingPage.tsx      Product explanation and entry links
│   │   ├── ProgressPage.tsx     Polls one task, shows case progress, and offers cancel
│   │   ├── ReportListPage.tsx   Tasks this browser has started
│   │   ├── ReportPage.tsx       Provisional layout for one stored report
│   │   └── TaskPage.tsx         Collects the task inputs
│   ├── App.tsx                  Route table
│   ├── index.css                Global styles
│   ├── main.tsx                 App entry
│   ├── privateAddress.ts        Local and private URL check
│   └── taskIds.ts               Task ids kept in this browser
├── index.html                   Vite HTML entry
├── package.json                 Scripts and dependencies
└── vite.config.ts               Vite, React, and Tailwind setup
```

## How to start

You need [Node.js](https://nodejs.org/) installed. After cloning the project:

```bash
npm install
npm run dev
```

The site is then available at [http://localhost:5173/](http://localhost:5173/). Open that link in a browser. The terminal prints the URL; the browser does not open on its own.

If port 5173 is already in use, Vite picks the next free port and shows that URL instead.

Start AccessAIble-Backend as well when you want the pages to create, poll, cancel, or load a task or report. The API allows requests from `http://localhost:5173`. A created task stays queued until the backend worker exists.

## TODO

- Glossary terms are temporary. Revise them until the UI wording is natural and concise. The current glossary only proposes that some phrases, such as "expected user flow" (is used to refer to "happy path"), should stay stable.
- The predefined round workflow, and the scope and instructions of the freestyle round, are not confirmed.
- The report schema is not decided. The report page uses a provisional layout until that schema exists.
- The AI connection and AI workflow are not set up, including the AI entry point.
