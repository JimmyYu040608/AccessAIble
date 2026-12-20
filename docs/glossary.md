# Glossary

This file lists the preferred names for AccessAIble. Use these words in interface text, code keys, comments, and documents.

English interface text uses the English term. Traditional Chinese interface text uses the Chinese term. Code keys follow the English term.

## Product

| English | Traditional Chinese | Meaning |
| --- | --- | --- |
| AccessAIble | AccessAIble | The product. A website that reviews another website for user experience and accessibility |
| review | 評估 | The user-facing name for one evaluation of a target site |
| run | — | The stored job behind a review. The API and run folders use this name |
| user experience | 使用體驗 | How easily a person can use the target site |
| accessibility | 無障礙 | Whether people with different abilities can use the target site |

## People and sites

| English | Traditional Chinese | Meaning |
| --- | --- | --- |
| site owner | 網站負責人 | The person who submits a target site for review |
| target site | 目標網站 | The live website being reviewed |
| user | 使用者 | A person who uses the target site |

## Review inputs

| English | Traditional Chinese | Meaning |
| --- | --- | --- |
| site address | 網站網址 | The public URL of the target site |
| expected user flow | 預期操作流程 | The prose description of how a user is meant to open the target site, complete the task, and finish. Code keys: `expectedUserFlow`, round id `expected_user_flow` |
| field values | 欄位內容 | Names and values the review should type, including a test login when the target site needs one |
| optional second workflow | 選填的第二條流程 | An extra path the owner wants tried. Code key: `optionalWorkflow`. Round id: `optional` |

## A review in progress

| English | Traditional Chinese | Meaning |
| --- | --- | --- |
| task id | — | The 32-character id of one run. Routes and local storage use this id |
| round | 階段 | One pass of the review: `predefined`, `expected_user_flow`, `optional`, or `freestyle` |
| standard checks | 標準檢查 | The interface name for the `predefined` round |
| further review | 進一步評估 | The interface name for the `freestyle` round |
| browser setup | 瀏覽器設定 | One browser and layout pair, such as desktop Chromium. The API field is `viewport` |
