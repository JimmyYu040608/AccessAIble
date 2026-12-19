# AccessAIble

## Documentation

[System overview](docs/system-overview.md)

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
| Task form | `/tasks` | Collects the run inputs |
| Progress | `/tasks/:taskId` | Polls one run and offers cancel or the finished report |
| Report list | `/reports` | Lists the runs this browser has started |
| Report | `/reports/:taskId` | Renders one stored report object |

The browser calls the API at `http://127.0.0.1:8000`. Those calls live in `src/api/client.ts`. Interface strings are in `src/i18n/locales/en.json` and `src/i18n/locales/zh-Hant.json`. The supported interface languages are listed in `src/i18n/uiLanguage.ts`. The header language menu reads that list. Page components are in `src/pages/`.

## How to start

You need [Node.js](https://nodejs.org/) installed. After cloning the project:

```bash
npm install
npm run dev
```

The site is then available at [http://localhost:5173/](http://localhost:5173/). Open that link in a browser. The terminal prints the URL; the browser does not open on its own.

If port 5173 is already in use, Vite picks the next free port and shows that URL instead.

Start AccessAIble-Backend as well when you want the pages to create, poll, cancel, or load a run. The API allows requests from `http://localhost:5173`.
