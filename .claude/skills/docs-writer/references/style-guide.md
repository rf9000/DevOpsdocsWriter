# Continia Documentation Style Guide (Agent Reference)

This file is a machine-optimized style reference for the Continia docsWriter agent. It was generated from the human-written Continia Docs style guide. It restates the same rules as direct instructions with explicit defaults, exceptions, and examples, ordered by the sequence in which an article is written. It covers all Continia products. Examples labeled **Example:** are either quoted from the human style guide or are generic illustrations; no example here is quoted from published articles.

## Table of contents

1. [Metadata, IDs, and article skeleton](#1-metadata-ids-and-article-skeleton)
2. [Choosing the article type and its template](#2-choosing-the-article-type-and-its-template)
3. [Writing introductions, examples, and scenarios](#3-writing-introductions-examples-and-scenarios)
4. [Writing procedures](#4-writing-procedures)
5. [Formatting UI references](#5-formatting-ui-references)
6. [Callouts](#6-callouts)
7. [Links and cross-references](#7-links-and-cross-references)
8. [Tables, lists, footnotes, and HTML](#8-tables-lists-footnotes-and-html)
9. [Vocabulary, grammar, and phrasing](#9-vocabulary-grammar-and-phrasing)
10. [Sentence-pattern library](#10-sentence-pattern-library)
11. [Images, media, files, and template variables](#11-images-media-files-and-template-variables)

Scope: Changelogs and UI copy have their own dedicated style guides. Do not apply this file to them.
<!-- GAP: the dedicated changelog and UI copy style guides are referenced by the human guide but are not part of this input -->

---

## 1. Metadata, IDs, and article skeleton

### 1.1 File layout

Write every article in this order:

1. Optional `vars` YAML block (only when included reusable content uses a variable; see section 11.5).
2. The filename as an h1: lowercase, hyphens instead of spaces.
3. The `meta` block.
4. The article title as a heading.
5. The body.

Heading levels:

| Level | Use | Example |
|---|---|---|
| h1 | Filename slug. One per file, above the `meta` block. | `# basic-concepts-in-expense-management` |
| h2 | Article title. | `## Basic concepts in Expense Management` |
| h3 | Section headings. | `### Working with documents` |
| h4 | Procedure or subsection headings nested under an h3. | `#### To import a document` |

<!-- CONFLICT: the human guide gives two heading hierarchies. The Typora variant (filename h1, title h2, remaining headings h3/h4) is used here because the agent writes markdown source. The GitBook variant is: filename h1, title h1, remaining headings h2-h4. Human review needed. -->

Heading rules:

- Use sentence case for the article title and all headings. Keep proper nouns, solution names, and UI element names in their own capitalization.
- Start procedure headings with "To" plus a verb. Example: `To apply entries for a customer association`.
- Use a procedure heading at h3 when it sits directly under the title, and at h4 when it sits under an h3 section.

**Example:**

````
# basic-concepts-in-expense-management

```meta
title: Basic concepts in Expense Management
date: 31-12-2025
description: [Short description of the article.]
id: EM-###
lang: en
```

## Basic concepts in Expense Management

[Introduction.]

### Working with documents

#### To import a document
````

### 1.2 Metadata fields

Include all five fields in a fenced `meta` block.

| Field | Rule | Example |
|---|---|---|
| `title` | Same text as the article title heading, in sentence case. Exception: you may append "in [solution name]" to the metadata title. Exception: if the topic applies to several solutions, include the solution name in the title. | `Enhanced line recognition in Document Capture`; `Requesting events and external functions in Continia Expense Management` |
| `date` | Date the article was last updated and published. Format `dd-mm-yyyy`. This is the only place a date is not written month-day-year. | `31-12-2025` |
| `description` | A few words stating what the article is about. | `How to request external functionality and events that are currently missing.` |
| `id` | The article ID: `[PREFIX]-###` (see 1.3). | `CB-123` |
| `lang` | Two-letter language code: `en` English, `da` Danish, `de` German. | `en` |

Title and description exemption: the "full product name on first mention" rule (section 9.2) does not apply to `title` or `description`. Add "Continia" before a solution name in a title only when the title has enough space.

### 1.3 IDs and product prefixes

- Give every article an ID in the form `[PREFIX]-###`.
- IDs are sequential per product: DO-145 follows DO-144, and EM-75 is followed by EM-76.
- IDs generate permalinks from Docs, Business Central, Learn, and other sites.
- Do not invent an ID. Use the ID supplied in the task input.
<!-- GAP: the human guide says the next ID is looked up in an Article IDs spreadsheet but does not say how the agent obtains it -->

| Product | ID prefix | Permalink solution code | Example ID |
|---|---|---|---|
| Continia Document Capture | DC | dc | DC-262 |
| Continia Expense Management | EM | em | EM-262 |
| Continia Banking | CB | cb | CB-123 |
| Continia Finance | CF | <!-- GAP: no permalink solution code or example given for CF --> | CF-### |
| Continia Document Output | DO | do | DO-262 |
| Continia Payment Management | PM | pm | PM-38 |
| Continia OPplus | copp | copp | copp-501 |
| Continia Collection Management | CM | cm | CM-1 |

Permalink syntax is in section 7.5.

---

## 2. Choosing the article type and its template

### 2.1 Article type selection

Choose exactly one type per article.

| Situation | Article type | Title pattern | Example title |
|---|---|---|---|
| Reader must perform a task or reach a business goal. | Procedural | Verb in the `-ing` form + object. | Adding a payment service provider |
| Reader needs background, principles, and the "why" before procedures. | Conceptual | `-ing` form, typically "Working with …" or "Understanding …". | Working with payment service providers; Understanding Continia Core |
| Topmost article of a folder whose content is complex enough to need orientation. | Overview (a conceptual article) | The folder's name or an alternative. Never the word "Overview". The ToC entry name is "Overview". | Setting up [solution name] |
| Reader needs facts, specifications, definitions, or lists of functions/properties/fields. | Reference | Starts with a noun. | Billing, consumption, and transactions |
| Several dependent tasks together achieve one broader goal. | Walkthrough | `Walkthrough: ` + task in gerund form. | Walkthrough: Setting up a new approval workflow |
| A frequently asked question needs a detailed answer and the answer is easy to give. | FAQ | <!-- GAP: the human guide gives no FAQ title pattern --> | — |

Disambiguation:

| If | Then |
|---|---|
| Tasks are related but not dependent on each other. | Write one procedural article with multiple task headings. Do not write a walkthrough. |
| The folder holds a single standalone concept. | Do not write an Overview article. |
| The FAQ answer is intricate. | Write a dedicated main article and link the FAQ question to it. |

Walkthrough article vs. StoryLane walkthrough: a Walkthrough article is a text article. A StoryLane walkthrough is an embedded interactive demo (section 11.3). Do not confuse them.

Never pre-announce: if a feature has not been developed or released, do not mention it. Exception: a roadmap/release plan article.

### 2.2 Procedural article

Title pattern: `[Verb-ing] [object]`. Description pattern: `How to [task in a few words].`

Rules: see section 4. Introduce the goal first, then give the procedure.

````
# [filename-slug]

```meta
title: [Verb-ing] [object]
date: [dd-mm-yyyy]
description: How to [task in a few words].
id: [PREFIX]-###
lang: en
```

## [Verb-ing] [object]

[Introduction: context and goal. What the reader can use this for and why it matters. Include the key learning points.]

### To [verb] [object]

To [verb] [object, worded differently from the heading]:

1. Search (<i class="fa-magnifying-glass">:magnifying-glass:</i>) for and select **[Page name]**.
2. In the **[Dialog name]** dialog box, in the **[Field name]** field, [enter/select] [value].
3. Click **[Button]**.

### Related information

[Links. See section 7.]
````
<!-- GAP: no verbatim example available — supply from corpus -->

### 2.3 Conceptual article

Title pattern: `-ing` form (for example, "Working with [x]", "Understanding [x]"). Description pattern: a few words stating what the concept is.

Rules:

- Explain why the reader might find the functionality useful.
- Provide the theoretical background, core principles, and mental models needed before any procedure.
- Add an example or scenario when the concept is too complex to describe without one (section 3).

````
# [filename-slug]

```meta
title: [Working with / Understanding] [concept]
date: [dd-mm-yyyy]
description: [What the concept is, in a few words.]
id: [PREFIX]-###
lang: en
```

## [Working with / Understanding] [concept]

[What the concept is and why it is useful.]

### [Core principle or building block]

[Explanation. Link to the procedural article instead of repeating its steps.]

For more information, see [article title].
````
<!-- GAP: no verbatim example available — supply from corpus -->

### 2.4 Overview article

An Overview is a conceptual article and the topmost article of a folder.

Rules:

- Write one only when the folder's content is complex enough to need orientation. Skip it for standalone, single-concept folders.
- ToC entry name: `Overview`.
- Title: the folder's name or an alternative, for example "Setting up [solution name]". Never include the word "Overview".
- Content: core concepts, capabilities, and feature descriptions, each linking to the dedicated article. Do not add a table that links to every article in the folder. Example of a title: "Continia Banking Import".

````
# [filename-slug]

```meta
title: [Folder name or alternative]
date: [dd-mm-yyyy]
description: [What the folder's content covers, in a few words.]
id: [PREFIX]-###
lang: en
```

## [Folder name or alternative]

[Orientation: what this area is and who uses it.]

### [Core concept or capability]

[Short description.] For more information, see [article title].
````
<!-- GAP: no verbatim example available — supply from corpus -->

### 2.5 Reference article

Title pattern: starts with a noun. Examples: "Release plan", "The Payment Management fields on the Vendor Card", "Continia Finance permissions".

Rules:

- Present detailed facts or specifications as a table or bulleted list (section 8.1).
- Introduce a table with a sentence such as "The following table describes (...)".

````
# [filename-slug]

```meta
title: [Noun phrase]
date: [dd-mm-yyyy]
description: [What the reference lists, in a few words.]
id: [PREFIX]-###
lang: en
```

## [Noun phrase]

The following table describes [what the table lists].

| **[Column 1]** | **[Column 2]** |
|---|---|
| [Item] | [Description] |
````
<!-- GAP: no verbatim example available — supply from corpus -->

Release plan variant ("Release plan for [solution name]"):

- Describe each update with a noun phrase or an `-ing` form so the sentence cannot become outdated. Examples: "Support for direct communication with Eika"; "Displaying embedded PDF files in the Document Viewer".
- For every feature that is released, link to the article that describes it. Make the link the last line of the body text: "To learn more about the Payment Approval feature, see Setting up payment approval."

### 2.6 Walkthrough article

Title pattern: `Walkthrough: [task in gerund form]`. Use a walkthrough only when the tasks are sequential and contribute to one broader goal (for example, setting up a feature, configuring an integration, completing an onboarding flow).

Rules:

- Open with a short introduction that briefly outlines the included procedures and states what the customer will achieve and why it matters. Put scenario context in this introduction.
- List each procedure (task topic) as a bullet, in the order it appears.
- Give each task a heading, an introduction (what the task is and why it is needed), and numbered steps with one action per step.
- Optionally add scenario examples after relevant steps. Keep them separate from the numbered instructions.
- Use the walkthrough when the reader needs end-to-end understanding, steps depend on each other, or you want to show the why behind each step.

If the walkthrough has five or more procedures:

| Situation | Use |
|---|---|
| Default. | Group the procedures under subheadings. |
| The groups can each stand as a complete goal. | Break the content into multiple walkthroughs that reference each other. |
| Some procedures do not depend on the rest. | Convert them to standalone topics and link to them from a "Related tasks" section. |

````
# [filename-slug]

```meta
title: Walkthrough: [Task in gerund form]
date: [dd-mm-yyyy]
description: [What the customer accomplishes, in a few words.]
id: [PREFIX]-###
lang: en
```

## Walkthrough: [Task in gerund form]

[Short introduction: what the procedures cover, what the customer achieves, and why it matters. Scenario context goes here.]

The walkthrough includes the following procedures:

* [Task 1 topic]
* [Task 2 topic]

### To [verb] [object of task 1]

[Introduction: what the task is and why it is needed.]

To [verb] [object]:

1. [One action.]
2. [One action.]
````
<!-- GAP: no verbatim example available — supply from corpus -->

### 2.7 FAQ article

An FAQ article answers a frequently asked question in detail.

Rules:

- Write an FAQ only when the question is frequent and the answer is easy to give. If the answer is intricate, write a dedicated main article.
- When editing an existing FAQ, remove outdated information.
- Group questions by theme. Give each question a concise answer plus links to the relevant main articles.
- Position the FAQ article as the last article in its dedicated folder.
- Place the **Troubleshooting** and **FAQs** folders under the **Getting Started** section.
- Write fewer FAQ articles than main articles.
- Include in the FAQ errors caused by customer actions. Do not include errors caused by bugs; bugs are reported through the existing support channels.
- Link each question to an existing article. If no article exists, do not invent a link.

````
# [filename-slug]

```meta
title: [FAQ title]
date: [dd-mm-yyyy]
description: [What questions the FAQ answers, in a few words.]
id: [PREFIX]-###
lang: en
```

## [FAQ title]

### [Theme]

#### [Question]

[Concise answer.] For more information, see [article title].
````
<!-- GAP: no verbatim example available — supply from corpus -->

---

## 3. Writing introductions, examples, and scenarios

### 3.1 Introductions

- State the goal of the article and the key learning points before any procedure.
- Before each procedure, add an introduction that states the context and goal. Readers skip sections, so the context must not live only in the article intro.
- When describing product functionality, write a procedure that shows what the reader can use the functionality for. Do not only list product features.

**Example:**

```
You can specify how to import bank account statements on the bank account card. Indicating whether to import for reconciliation and when to start the reconciliation determines how the statement is imported and handled in the Job Queue.

To select the bank account statement import method:
```

### 3.2 Examples vs. scenarios vs. Learn

| Situation | Use | Notes |
|---|---|---|
| A concept is too complex to describe without illustration, and the illustration is narrow (one task or procedure). | Example | Introduce with "For example," or "E.g.:" patterns (section 10). |
| A realistic, end-to-end use case spans multiple steps, features, or user roles. | Scenario | Titles look like "Advanced approval scenarios", "Four-eye approval scenarios". |
| The topic is covered in Continia Learn. | In-sentence descriptive link to the Learn **module** | Do not link to a lesson (lesson URLs change). Do not add Learn links under **Related information**. |

**Example (Example):**

```
You can differentiate the posting of your expense type based on expense user, expense user group, or country (for example, if applying a different VAT or sales tax for specific countries).
```

**Example (Learn link):**

```
For more information on this, including a practical scenario, see the [Continia Learn](https://learn.continia.com/) unit on [delegating expense user tasks](https://learn.continia.com/module/set-up-users-in-EM/delegate-expense-user-tasks).
```

---

## 4. Writing procedures

### 4.1 Rules

1. Open each procedure with an introductory sentence that starts with "To" plus an infinitive and ends with a colon. Do not copy the heading text.
2. Use a numbered list. Write at most nine steps per procedure. If there is only one step, use a single bullet instead of a numbered list.
3. Write one action per step.
4. Tell the reader where they are in the UI. Name the location of the field, not only the action (section 5.3).
5. Start the first step with the Search pattern when the procedure begins in a Business Central page or list (section 10.1).
6. Abbreviate simple sequences with right-angle brackets: put a space before and after each bracket, and do not bold the brackets. Example: Click **Accounts** > **Other accounts** > **Add an account**.
7. Do not use brackets for a path in a folder structure.
8. Do not copy the heading as the intro sentence.

| ✅ Correct | ❌ Incorrect |
|---|---|
| Heading: `To select the bank account statement import method` / Intro: `To select the bank account statement import method:` is allowed only when reworded, for example `To choose how bank statements are imported:` | Intro identical to the heading |
| `Click **Accounts** > **Other accounts** > **Add an account**.` | `Click **Accounts** **>** **Other accounts**.` (bold brackets) |
| `On the action bar, click **Process** > **Import**.` | `Click on Process, then on Import.` |

### 4.2 Provide the path

Describe where the field is. State the container first, then the field.

**Example:**

```
On the **Import Payments** dialog, in the **PSP Agreement** field, select the PSP agreement you want to import payments for.
```
<!-- CONFLICT: the human guide's own example writes "On the Import Payments dialog" but its in/on rule and another example use "in the Save As dialog box"; the in/on table in section 5.3 uses "in" for dialog boxes. Human review needed. -->

---

## 5. Formatting UI references

### 5.1 What gets bold

| Element | Format | Example |
|---|---|---|
| Named UI element (page, list, card, window, dialog, field, button, option, cue, toggle, FastTab name) | Bold, spelled exactly as in the UI. | `**Document Capture Setup**`, `**Posting Reconciliation Job Queue Setup**`, `**Expense Reminder Code**` |
| Generic element type words that are not unique names (FactBox, FastTab, document journal, document card, card, page, window, dialog box, toolbar, dropdown menu, action bar, action menu) | Plain text. | `on the **General** FastTab`; `the document card` |
| The words **From** and **To** referring to a UI element | Bold. | `In the **From** field.` |
| UI text that appears in all caps in the UI | Bold, written in sentence style. Do not write in all caps. | UI "DOCUMENT CAPTURE SETUP" → `**Document capture setup**` |
| Codes (for example, EMPL-RECON, PURCHASE) | Keep the caps. This is the exception to the all-caps rule. Bold when referring to the UI value. | `Click the **PURCHASE** code.` |
| Keyboard keys | `<kbd>` tags. | `Press <kbd>Enter</kbd>.` |
| Menu-path separators | `>` with a space on each side, not bold. | `**A** > **B** > **C**` |
| Solution and module names | Plain text. | Continia Document Capture |
| Icons | HTML icon tag (section 5.4). | `<i class="fa-gear">:gear:</i>` |

<!-- CONFLICT: the human guide says "use sentence case" for UI elements but its examples (Document Capture Setup, Posting Reconciliation Job Queue Setup) are title case, and it also says "Follow the UI". Resolved as: copy the UI capitalization exactly; convert to sentence style only when the UI is all caps. Human review needed. -->

If a feature lacks tooltips, or its tooltips are unclear, describe the UI element and add an example.

### 5.2 Interaction verbs

| Situation | Use | Example |
|---|---|---|
| Press a button, link, or single UI element with a mouse or trackpad (default). | click | `Click **OK**`; `Click **Apply**` |
| Interact by touch or stylus on mobile. This applies to Expense Management mobile-app docs. | tap | `Tap **Settings**`; `Tap **Notifications** to view updates` |
| Pick from a list, menu, or group of options. | select | `Select **Open in new tab**`; `Select a preset` |
| The user must decide between alternatives. | choose | `Choose your installation method.` |
| Type data into a field. | enter | `In the search box, enter …` |
| Switch a toggle on or off. | enable / disable + the toggle name. Never use "toggle" as a verb. | `To keep all applied filters, enable the **Pass all filters** toggle.` |
| Mark or unmark a checkbox. | select / clear. Never "check", "tick", "deselect". Write "checkbox" as one word. | `Select the **Post immediately** checkbox.` |

### 5.3 Prepositions for UI containers

| Container | Preposition | Example |
|---|---|---|
| FastTab, tab, toolbar, action bar, taskbar, ruler, desktop, network, hardware platform, the Web, page, card | on | `on the **General** FastTab`; `on the **Standard** toolbar` |
| Field or box that requires entering data | in | `In the search box, enter …` |
| Dialog box, window, dropdown menu, action menu, FactBox, FactBox pane, cue / cue group / action tiles | in | `in the **Save As** dialog box`; `in the **Document Type** dropdown menu` |

<!-- CONFLICT: the human guide's general rule lists "menus" under "on", but its Business Central element table gives "in" for action menu and its standard phrases use "in the … dropdown menu". Resolved as "in" for menus. Human review needed. -->

Business Central element names:

| Name | Description | Preposition |
|---|---|---|
| FastTab | A section on a task page that can be collapsed and expanded. | on |
| FactBox pane | The section that appears when users click the i at the top right corner of a page. | in |
| FactBox | An individual element in the FactBox pane, with a grey background. | in |
| Cue / Cue group / Action tiles | The elements on the Role Center page. | in |
| action bar | The section directly below the page/card title, where the action menus are. | on |
| action menu | An individual menu within the action bar. | in |

### 5.4 Icons and keyboard keys

Insert icons with these inline HTML codes:

| Icon | Code |
|---|---|
| Checkmark | `<i class="fa-check">:check:</i>` |
| Search | `<i class="fa-magnifying-glass">:magnifying-glass:</i>` |
| Settings | `<i class="fa-gear">:gear:</i>` |
| Three-dot menu (vertical ellipsis, kebab menu) | `<i class="fa-ellipsis-vertical">:ellipsis-vertical:</i>` |
| Three-dot menu (horizontal ellipsis, meatballs menu) | `<i class="fa-ellipsis">:ellipsis:</i>` |
| X mark (cross) | `<i class="fa-xmark">:xmark:</i>` |
| Back button | `<i class="fa-arrow-left">:arrow-left:</i>` |
| Menu (burger menu) | `<i class="fa-bars">:bars:</i>` |

Parentheses rule:

- When the sentence does not refer to the icon directly, put the icon in parentheses. Example: `Search (<i class="fa-magnifying-glass">:magnifying-glass:</i>) for and select **Continia Solution Management**.`
- When the sentence refers to the icon directly, do not use parentheses. Example: `Click <i class="fa-ellipsis-vertical">:ellipsis-vertical:</i> > **Edit** to open the template card.`

---

## 6. Callouts

### 6.1 Callout type selection

| Type (alias) | Use when | Syntax |
|---|---|---|
| `info` (Note) | The user must take the information into account, even when skimming. | `{% hint style="info" %}` … `{% endhint %}` |
| `danger` (Important) | The information is crucial for the user to succeed. | `{% hint style="danger" %}` … `{% endhint %}` |
| `warning` | The content is critical and demands immediate attention because of potential risks. | `{% hint style="warning" %}` … `{% endhint %}` |
| `success` (Tip) | The information is optional and helps the user be more successful. | `{% hint style="success" %}` … `{% endhint %}` |

**Example:**

```
{% hint style="info" %}
Lorem ipsum dolor sit amet.
{% endhint %}
```

### 6.2 Callout rules

- Use callouts sparingly so they keep their impact.
- Do not place two callouts of the same type directly after each other. Callouts of different types can be stacked.
- Do not put tables, procedures, bullet lists, or images inside a callout. Put them outside, so they do not distract from the main point.
- When stacking callouts, leave an empty line between the end of the upper callout and the start of the lower one.
- When a callout sits inside an ordered or unordered list item, leave an empty line between the list item and the callout, and indent the callout to match the item. Without the indentation, the numbering breaks.
- If a list inside a callout is unavoidable, nest an unordered list inside an ordered list. Do not nest an ordered list inside an unordered list.
<!-- CONFLICT: the human guide says an ordered list inside an unordered list inside a callout does not work, then shows an example saying "it didn't use to work, but now it does". Resolved conservatively as: do not nest ordered inside unordered. Human review needed. -->

**Example (callout in a list):**

```
1. First step.
2. Second step.

   {% hint style="info" %}
   The indentation and numbering work.
   {% endhint %}
3. Third step.
```

---

## 7. Links and cross-references

### 7.1 Core rules

- If an existing article already covers a topic, link to it. Do not restate its content.
- Use page-based links for Continia Docs articles: `[Article title](file-name.md)`.
- Link to a heading in the same article with an anchor: `[Create a custom template](#to-create-a-custom-statement-description-template)`.
- When linking to an article that has the same name in several solutions, verify that the target belongs to the correct solution.
- Never write "You can read more about this here". Write a descriptive link instead.

### 7.2 Link form selection

| Target | Form | Example |
|---|---|---|
| Continia Docs article | `For more information, see [article title].` (default) or `For more information, see the [article name] article.` | `For more information, see [Setting up payment approval](setting-up-payment-approval.md).` |
| Microsoft article | Descriptive link followed by `(Microsoft article)`. | `For more information, see [Numbers](https://learn.microsoft.com/en-us/style-guide/numbers) (Microsoft article).` |
| PDF | Descriptive link followed by `(PDF)`. | `For more information, see [name of the document] (PDF).` |
| GitBook documentation | Descriptive link followed by `(GitBook Docs)`. | `For more information, see [Reusable content](https://gitbook.com/docs/creating-content/reusable-content) (GitBook Docs).` |
| Other resource outside Continia Docs, or a medium other than a webpage | Descriptive link followed by a parenthetical naming the source or medium. | `… (Vendor article)` |
| Continia Learn module | In-sentence descriptive link. Not under **Related information**. | See section 3.2. |

Sentence-order rule: put the conditional or purpose clause before the instruction.

| ✅ Correct | ❌ Incorrect |
|---|---|
| `For more information, see Software lifecycle policy.` | `See Software lifecycle policy for more information.` |

### 7.3 Related information

An article can end with a **Related information** section. Footnotes (section 8.4) render below it when added with the native editor, so the HTML footnote method in section 8.4 is required.
<!-- GAP: no verbatim example available — supply from corpus -->

### 7.4 Summary files (ToC)

- Link entries in `SUMMARY.md` to articles with page-based links.
- Never link to an article outside the summary file's parent folder.
- Sort entries in the way that fits the folder:

| Folder content | Sort order |
|---|---|
| Country lists | Alphabetical |
| **Getting Started** entries | In the order in which each process is followed |
| Any other folder | In the sequence in which a reader needs the topics |

- The topmost Overview article's entry name is "Overview".

### 7.5 Permalinks

Permalinks are used primarily in Business Central, and also by Learn and Marketing. Between Docs articles, use page-based links. Write a permalink only when the task asks for one.

Syntax: `http://go.continia.com/docs/[language code]/[solution code]/linkid=[article ID]`. Write the article ID in lowercase in a permalink.

| Solution | Example |
|---|---|
| CB | `http://go.continia.com/docs/en-us/cb/linkid=cb-134` |
| CM | `http://go.continia.com/docs/en-us/cm/linkid=cm-1` |
| DC | `http://go.continia.com/docs/en-us/dc/linkid=dc-38` |
| DO | `http://go.continia.com/docs/en-us/do/linkid=do-58` |
| EM | `http://go.continia.com/docs/en-us/em/linkid=em-38` |
| OPplus | `http://go.continia.com/docs/en-us/copp/linkid=copp-501` |
| PM | `http://go.continia.com/docs/en-us/pm/linkid=pm-38` |

---

## 8. Tables, lists, footnotes, and HTML

### 8.1 List form selection

| Situation | Use | Example |
|---|---|---|
| Three or fewer items in running text. | Comma-separated list (Oxford comma for exactly three or more). | `Features include A, B, and C.` |
| Steps that must be taken in a specific order. | Ordered list (at most nine steps). | Installation steps, setup tasks. |
| Non-sequential items: actions, features, options, capabilities. | Unordered list. | Button descriptions, settings options. |
| More than five items, or items that must be compared. | Table. Common in reference articles. | Reference overviews, configuration options, UI actions. |

<!-- CONFLICT: the human guide says "use tables when the number of items in an unordered list is four or greater" and, in its table, "more than five items". Resolved as more than five (four or five non-sequential items use an unordered list). Human review needed. -->

Unordered-list item pattern:

```
* **Show Document Card** - opens the document card of the selected document.
* **Show File** - opens the related document using your default application associated with the file type.
* **Show Incoming Email** - opens the email containing the PDF or XML file used to create the document.
```

Punctuation:

| List content | Rule |
|---|---|
| Bulleted sentences | End with a period. |
| Bulleted phrases | No end punctuation. |
| Any list | If one item is punctuated, punctuate all. Consistency overrides the two rules above. |

Oxford comma:

| ✅ Correct | ❌ Incorrect |
|---|---|
| `raindrops on roses, whiskers on kittens, and bright copper kettles` | `raindrops on roses, whiskers on kittens and bright copper kettles` |

### 8.2 Tables

- Introduce a table with a sentence such as "The following table describes (...)".
- Use solution abbreviations (for example, PM) only in tables, and only when a full name would crowd the cell.

### 8.3 HTML on GitBook (complex-table filters)

When a markdown file contains HTML, such as the filter wrapper for a complex table, put each HTML entry in its own `html` fenced code block. Opening tag in one block, the non-HTML content (the table) between, and the closing tag in another block.

````
```html
<div
  data-alphabetical-sort
  data-filters='[
    {"type": "search", "col": 1, "label": "{dictionary.tableFilters.countryTable.search}", "classNames": "full-width"}
  ]'
>
```

[Table or other non-HTML content.]

```html
</div>
```
````

### 8.4 Footnotes

Use footnotes in tables (or lists) to add information while keeping the table uncluttered. Do not use the native footnote feature; it renders footnotes below **Related information** and supports only one footnote per item. Use this HTML method:

````
* An item with a footnote <sup><a class="footnote-ref" href="#fn-1">1</a></sup>
* Another item with a footnote <sup><a class="footnote-ref" href="#fn-2">2</a></sup>

```html
<div class="footnotes">
<ol>
<li id="fn-1"><p>This is the footnote of the first item.</p></li>
<li id="fn-2"><p>This is the footnote of the second item.</p></li>
</ol>
</div>
```
````

Rules:

1. Put the `<div>` section in an `html` fenced code block.
2. Place that code block directly below the list or table that contains the footnote links. Otherwise the footnotes render elsewhere.
3. Close the `</div>` tag at the end of the block. Otherwise the entire article breaks.

---

## 9. Vocabulary, grammar, and phrasing

### 9.1 General writing rules

| Topic | Rule | ✅ / ❌ |
|---|---|---|
| Spelling | Use American English. Resolve doubt with Merriam-Webster. | ✅ color ❌ colour |
| Voice | Write in active voice. Use passive only when no actor can be named without changing the meaning. | ✅ `Select the file.` ❌ `The file should be selected.` |
| Person | Address the reader as "you". Do not use "we". | ✅ `You can specify …` ❌ `We can specify …` |
| Tense | Use present tense. Do not use "will" or "would". | ✅ `When enabled, Continia automatically assigns …` ❌ `When enabled, Continia will automatically assign …` |
| Terminology | Use one term for one concept, consistently. Align with Microsoft Business Central terms. When Microsoft and this guide disagree, follow this guide. | — |
| Readers | Write for non-native speakers of English. Use plain, clear sentences. Do not use flowery language. | — |
| Brevity | Delete adverbs, adjectives, and extra sections when the sentence is clear without them. | ✅ `The sentence is clear.` ❌ `The sentence is perfectly clear.` |
| Noun repetition | Repeat the noun. Do not replace it with a pronoun. | ✅ `By connecting your data to the correct emission type, you can enrich your data (...)` ❌ `… you can enrich it (...)` |
| Conditional clauses | Put the clause before the instruction. | ✅ `For more information, see Software lifecycle policy.` ❌ `See Software lifecycle policy for more information.` |
| Exclamation marks | Never use them. | ❌ `Click **Save**!` |
| All caps | Never write in all caps, even if the UI is in all caps. Exception: codes such as EMPL-RECON and PURCHASE. | ✅ `**Document capture setup**` |
| Repeated meaning | Delete the redundant words "in order" (before "to"), "or not" (after "whether"), and "you can" (before "select"). | ✅ `To add a row, select …` ❌ `In order to add a row, you can select …` |
| Pleonasms | Do not write "create new", "specify exactly", "add additional", "and then". | ✅ `Create a template.` ❌ `Create a new template.` |
| Adverbs | Do not use "easily", "just", "quickly", "simply", or similar. | ✅ `Select **Save**.` ❌ `Simply select **Save**.` |
| Latin | Do not use e.g., i.e., et al., etc. Write "for example", "that is", "and so on". If an abbreviation is unavoidable, follow it with a colon, not a comma. | ✅ `E.g.: A, B` ❌ `e.g., A, B` |
| Dashes | Do not use em dashes (—). If a dash is needed, use an en dash (–). Prefer restructuring the sentence over using a dash. | ✅ `… – which is confusing` ❌ `… — which is confusing` |
| Plurals | Do not add "(s)" to indicate singular or plural. If both must be indicated, write "one or more". | ✅ `Your Continia solutions` ❌ `Your Continia solution(s)`; ✅ `To add one or more rows or columns to a table (...)` |
| Titles and headings | Use sentence case. | ✅ `Understanding data responsibility in Continia Banking` |
| Proper nouns | Write in title case. | ✅ Continia Document Capture |
| Environments | Write cloud, online, and on-premises environment names in sentence case. | ✅ `on-premises version` |

<!-- GAP: the human guide names "website vs. web site" and "3 PM vs. 15:00" as examples of things this guide standardizes but never states which form to use -->

#### Contractions

Use contractions by default. Never use the invalid contractions; write the full words instead.

Valid contractions: You'll, Won't, It's, Can't, It'll, You're, That's, Aren't, Hasn't, Doesn't, Haven't, Don't.

Invalid contractions: There'd, They'd, You'd, It'd, Ain't.

#### Dates

Write dates in body text as month day, year. Example: July 4, 1776. Exception: the metadata `date` field uses `dd-mm-yyyy` (section 1.2).

#### Numbers

| Situation | Rule | ✅ / ❌ |
|---|---|---|
| Whole numbers zero through ten | Spell out. | ✅ `three options`; `non-zero possibility` ❌ `3 options` |
| 11 or greater | Use numerals. | ✅ `12 days` ❌ `twelve days` |
| One list item needs a numeral | Use numerals for all items in that list. | ✅ `9 ladies dancing, 10 lords a-leaping, 11 pipers piping` |
| Two numbers for different things are adjacent | Use a numeral for one and spell out the other, regardless of the general rule. | ✅ `six 80-liter tanks` ❌ `6 80-liter tanks` |
| Sentence start | Never start a sentence with a numeral. | ✅ `Twelve days remain.` ❌ `12 days remain.` |

For further number cases, see [Numbers](https://learn.microsoft.com/en-us/style-guide/numbers) (Microsoft article).

### 9.2 Continia solution and module names

| Product | 1st mention | 2nd mention | Abbreviation |
|---|---|---|---|
| Solution | Continia Document Capture | Document Capture | DC |
| Solution | Continia Expense Management | Expense Management | EM |
| Solution | Continia Banking | Continia Banking | CB |
| Solution | Continia Finance | Continia Finance | CF |
| Solution | Continia Document Output | Document Output | DO |
| Solution | Continia Payment Management | Payment Management | PM |
| Solution | Continia OPplus | OPplus | OPplus |
| Solution | Continia Collection Management | Collection Management | CM |
| Solution | Continia Delivery Network | Continia Delivery Network | CDN |
| Module | Continia Payment Approval | Payment Approval | - |

Rules:

- Write the complete product name on the first mention in the article body. This does not apply to the title, the metadata title, or the metadata description.
- After the first mention, use the shorter name from the table. Exception: Continia Banking and Continia Finance are always written in full.
- Use abbreviations only in tables. Do not use them in running text.
- Never alter a solution name.
- In the image rules (section 11.2), "CDN" means the content delivery network that hosts images, not Continia Delivery Network.

#### Continia Expense Mobile App

The mobile app for Expense Users is named Continia Expense Mobile App.

- Write the full name on the first mention on a page or article. After that, you can write "Expense Mobile App".
- Never drop the word "Mobile". Dropping it risks confusion with the Expense Management app for Business Central.
- Write every word in title case.
- In Expense Management mobile-app docs, use "tap" instead of "click" (section 5.2).

#### Version references for Continia solutions

| Pattern | Example |
|---|---|
| 1st mention: `Continia [Solution] [year] R[n] ([version])` | Continia Document Capture 2025 R2 (v27) |
| 2nd mention: `[Solution] [year] R[n]` | Document Capture 2025 R2 |
| With service pack: `[Solution] [year] R[n] Service Pack [n]` | Document Capture 2025 R1 Service Pack 2 |
| With hotfix: `[Solution] [year] R[n] Service Pack [n], hotfix [n]` | Document Capture 2025 R1 Service Pack 2, hotfix 3 |

### 9.3 Business Central and NAV

Continia documentation focuses on the latest Business Central version. Write "Business Central". Do not write "NAV" or "Business Central/NAV". Exception: write NAV when the documentation is relevant only to a NAV installation (for example, when updating an old version).

| 1st mention | 2nd mention | Abbreviation |
|---|---|---|
| Microsoft Dynamics 365 Business Central | Business Central | BC |
| Microsoft Dynamics NAV | Dynamics NAV | NAV |

| Marketing | Long name | Short name (menu) |
|---|---|---|
| Dynamics NAV | Microsoft Dynamics NAV | Dynamics NAV |
| NAV2013 | Microsoft Dynamics NAV 2013 (version 7) | NAV2013 (version 7) |
| NAV2015 | Microsoft Dynamics NAV 2015 (version 8) | NAV2015 (version 8) |
| NAV2016 | Microsoft Dynamics NAV 2016 (version 9) | NAV2016 (version 9) |
| NAV2017 | Microsoft Dynamics NAV 2017 (version 10) | NAV2017 (version 10) |
| NAV2018 | Microsoft Dynamics NAV 2018 (version 11) | NAV2018 (version 11) |
| NAV2019 | Microsoft Dynamics NAV 2019 (version 12) | NAV2019 (version 12) |
| BC13 | Microsoft Dynamics 365 Business Central 2018 release wave 2 (BC v13) | BC v13 (BC 2018 wave 2) |
| BC14 | Microsoft Dynamics 365 Business Central 2019 release wave 1 (BC v14) | BC v14 (BC 2019 wave 1) |
| BC15 | Microsoft Dynamics 365 Business Central 2019 release wave 2 (BC v15) | BC v15 (BC 2019 wave 2) |
| BC16 | Microsoft Dynamics 365 Business Central 2020 release wave 1 (BC v16) | BC v16 (BC 2020 wave 1) |
| BC17 | Microsoft Dynamics 365 Business Central 2020 release wave 2 (BC v17) | BC v17 (BC 2020 wave 2) |

### 9.4 Specific terms

| Term | Rule | ✅ / ❌ |
|---|---|---|
| eBilling, eDocument, eInvoicing, eOrder | No hyphen; lowercase "e" followed by an uppercase letter. | ✅ eInvoicing ❌ e-invoicing, Einvoicing |
| email | One word, no hyphen. | ✅ email ❌ e-mail |
| ID | Uppercase. | ✅ ID ❌ id, Id |
| once | Do not use as a synonym for "when" or "after". | ✅ `After the import finishes, …` ❌ `Once the import finishes, …` |
| on premises / on-premises | Without a hyphen as an adverb; with a hyphen as an adjective. In article titles, always use the hyphenated form. | ✅ `Business Central on premises`; `the on-premises version`; `If you choose on-premises OCR` |
| postal code | Use "postal code". | ❌ postcode, post code |
| into / in to | Import something from somewhere and into somewhere else. Log in to something. | ✅ `import into`; `log in to` |
| checkbox | One word. | ✅ checkbox ❌ check box |
| Peppol (network) | Write "Peppol", not all caps. | ✅ Peppol ❌ PEPPOL |
| Peppol network name | Peppol eDelivery Network. | — |
| Peppol standards | `Peppol BIS3`. | — |

---

## 10. Sentence-pattern library

Copy these patterns. Replace bracketed slots.

### 10.1 Procedure openers and UI paths

| Purpose | Pattern |
|---|---|
| Search opener | `Search (<i class="fa-magnifying-glass">:magnifying-glass:</i>) for and select **[page/list name]**.` |
| Introducing a procedure | `To [verb] [object]:` |
| Location + field | `In the **[dialog name]** dialog box, in the **[field name]** field, [enter/select] [value].` |
| Window / FastTab / page / card / dropdown | `In the **[UI element]** window`; `on the **[UI element]** FastTab`; `on the **[UI element]** page`; `on the **[UI element]** card`; `in the **[UI element]** dropdown menu` |
| Action bar path | `On the action bar, click **[UI element]** > **[another UI element]**.` |
| Menu path | `Click **[A]** > **[B]** > **[C]**.` |
| Icon menu path (icon referenced directly) | `Click <i class="fa-ellipsis-vertical">:ellipsis-vertical:</i> > **Edit** to open the template card.` |
| Toggle | `To [goal], enable the **[toggle name]** toggle.` |
| Mobile (EM mobile app) | `Tap **[button]**.` |
| Key press | `Press <kbd>[Key]</kbd>.` |

### 10.2 Cross-references

| Purpose | Pattern |
|---|---|
| Docs article | `For more information, see [article title].` or `For more information, see the [article name] article.` |
| Microsoft article | `For more information, see [article title] (Microsoft article).` |
| PDF | `For more information, see [document name] (PDF).` |
| Learn | `For more information on this, including a practical scenario, see the [Continia Learn](https://learn.continia.com/) unit on [[topic]]([module URL]).` |
| Release plan feature | `To learn more about the [feature name] feature, see [article title].` |

### 10.3 Introductions and examples

| Purpose | Pattern |
|---|---|
| Table intro | `The following table describes (...)` |
| Example sentence | `[Statement] (for example, [illustration]).` |
| Scenario need | `Occasionally, you may need to [action]. For example, [situation].` |
| Benefit | `This is useful if, for example, you'd like [outcome].` |
| Feature description | `[Feature] enables you to [outcome].` |
| Release plan entry | `Support for [noun phrase]` / `[Verb-ing] [object]` |
| Walkthrough intro | `This walkthrough includes [n] procedures that help you [goal]. [Why it matters.]` |

---

## 11. Images, media, files, and template variables

### 11.1 Image syntax

| Method | Syntax | Use when |
|---|---|---|
| Markdown (default) | `![[alt text]](https://xaznkhxfsb.cloudimg.io/Docs/[path]/[File-name].png)` | The image does not need to link to itself. |
| HTML | `<figure><img src="[URL]" alt="[alt text]"><figcaption></figcaption></figure>` | The image must link to itself. |

<!-- GAP: the human guide says only HTML lets you link an image to itself but gives no syntax for it -->

### 11.2 Image rules

| Topic | Rule |
|---|---|
| Need | Use a screenshot only when it is crucial for understanding. Screenshots lower maintainability. |
| Role | Images support the text. Do not let an image replace text. |
| Format | PNG. |
| Alt text | Always provide it. |
| Filename | Separate words with hyphens and end with a timestamp `yyyymmdd`. ✅ `Sales-orders-outstanding-orders-20230601.png` |
| URL case | The CDN is case-sensitive. Match the exact filename as stored. ✅ `https://xaznkhxfsb.cloudimg.io/Docs/Moon.jpg` ❌ `https://xaznkhxfsb.cloudimg.io/Docs/Moon.JPG`; ❌ `https://xaznkhxfsb.cloudimg.io/docs/moon.jpg` |
| URL suffix | Remove everything after the file extension. ✅ `https://xaznkhxfsb.cloudimg.io/Docs/EN-US/DO/Scenario%20flow%20diagram.png` ❌ `https://xaznkhxfsb.cloudimg.io/Docs/EN-US/DO/Scenario%20flow%20diagram.png?vh=ae4f3d` |

### 11.3 StoryLane walkthroughs

```
{% StoryLaneEmbed url="https://app.storylane.io/share/[share id]" %}
```

### 11.4 Videos

```
{% embed url="https://player.vimeo.com/video/[video id]?h=[hash]" %}
```

Remove every URL parameter after `?h=[hash]` (such as `&badge=0&autopause=0&player_id=0&app_id=58479`) and any trailing characters.

- ✅ `https://player.vimeo.com/video/1235085959?h=762ac8ea2a`
- ❌ `https://player.vimeo.com/video/1235085959?h=762ac8ea2a&badge=0&autopause=0&player_id=0&app_id=58479`

<!-- CONFLICT: the human guide tells writers to strip the URL suffix for videos but its Typora embed example keeps &amp;badge=0&amp;autopause=0&amp;player_id=0&amp;app_id=58479. Stripping is applied here. Human review needed. -->

### 11.5 Files

Add a download link at the bottom of the article:

```
{% file src="../assets/[file-name].[extension]" %}
```

### 11.6 Reusable content and variables

- Reusable content (includes) lives under `.gitbook/includes/`.
- The number of `../` in an include path equals the number of folders between the language folder and the article file. Example: an article three subfolders below `en-us` needs three `../` before `/.gitbook/includes/[name-of-include]`.
- Headings inside a reusable-content file: write every heading one level lower than intended. Example: write an intended h2 as an h3. This GitBook workaround applies until GitBook fixes the bug.
- Name a reusable-content file in lowercase with hyphens instead of spaces.
- Use page-based links inside reusable content (section 7.1).
<!-- GAP: the human guide's "To add reusable content in Typora" section announces a syntax example but the example is missing; the only evidence of include syntax is {{include "standard-codes-and-units-of-measure" "eDocuments"}} in its translation section -->

Variables: when the reusable content you include contains a variable (for example, the product title), define it in a `vars` YAML block above the filename h1:

````
---
vars:
  [name_of_the_variable]: [Content of the variable]
---

# [filename-slug]
````

**Example:**

```
---
vars:
  product_title: Document Output
---
```
