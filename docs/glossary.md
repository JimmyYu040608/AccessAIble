# Glossary

This file lists the preferred names for AccessAIble. Use these words in interface text, code keys, comments, and documents.

English interface text uses the English term. Traditional Chinese interface text uses the Chinese term. Code keys follow the English term.

## Product

| English | Traditional Chinese | Meaning |
| --- | --- | --- |
| AccessAIble | AccessAIble | The product. A website that reviews another website for user experience and accessibility |
| review | 評估 | The user-facing name for one evaluation of a target site |
| user experience | 使用體驗 | How easily a person can use the target site |
| accessibility | 無障礙 | Whether people with different abilities can use the target site |

## People and sites

| English | Traditional Chinese | Meaning |
| --- | --- | --- |
| site owner | 網站負責人 | The person who submits a target site for review |
| target site | 目標網站 | The live website being reviewed |
| user | 使用者 | A person who uses the target site |
| guest | 訪客 | A person using AccessAIble without logging in |
| login | 登入 | Signing in to the demo account |
| sign up | 註冊 | The account-creation form. This demo does not create accounts |
| log out | 登出 | Ending the demo login session |

## Review inputs

| English | Traditional Chinese | Meaning |
| --- | --- | --- |
| site address | 網站網址 | The public URL of the target site |
| field values | 欄位內容 | Names and values the review should type, including a test login when the target site needs one |
| custom workflow | 自訂流程 | An optional path the owner wants tried. Code key: `customWorkflow`. Round id: `custom_workflow` |

## A review in progress

| English | Traditional Chinese | Meaning |
| --- | --- | --- |
| task id | — | The 32-character id of one task. Task routes, including the nested report routes, and local storage use this id |
| round | 階段 | One pass of the review: `predefined`, `custom_workflow`, or `freestyle` |
| standard checks | 標準檢查 | The interface name for the `predefined` round |
| custom workflow | 自訂流程 | The interface name for the `custom_workflow` round |
| AI in-depth review | AI 深入評估 | The interface name for the `freestyle` round |
| browser setup | 瀏覽器設定 | One browser and layout pair, such as desktop Chromium. The API field is `viewport` |
