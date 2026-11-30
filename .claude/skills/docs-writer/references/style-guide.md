# Continia Documentation Style Guide (Agent Reference)

This file is a machine-optimized re-compilation of the Continia Docs style guide, written for an automated docs-writing agent. It applies to all Continia products. It is generated from the human-written style guide. Each decision has one rule, stated as an instruction, with its exception and a ✅/❌ example where useful. Sections follow the order in which you work through an article. Dedicated Continia style guides for changelogs and UI copy exist and are out of scope here. `<!-- GAP -->` and `<!-- CONFLICT -->` comments mark places where the source guide is silent or contradicts itself and a human must review.

## Table of contents

1. [Frontmatter and metadata](#1-frontmatter-and-metadata)
2. [Choosing an article type and templates](#2-choosing-an-article-type-and-templates)
3. [Introductions, goals, examples, and scenarios](#3-introductions-goals-examples-and-scenarios)
4. [Writing procedures](#4-writing-procedures)
5. [Formatting UI references](#5-formatting-ui-references)
6. [Callouts](#6-callouts)
7. [Links and cross-references](#7-links-and-cross-references)
8. [Tables, lists, and footnotes](#8-tables-lists-and-footnotes)
9. [Vocabulary, grammar, and phrasing](#9-vocabulary-grammar-and-phrasing)
10. [Sentence-pattern library](#10-sentence-pattern-library)
11. [Images, media, and template variables](#11-images-media-and-template-variables)

---

## 1. Frontmatter and metadata

### 1.1 File layout

Write every article in this order:

| Order | Element | Rule |
|---|---|---|
| 1 | Variable block | Include only if the article uses reusable content that contains a variable (see section 11.4). |
| 2 | Filename line | Filename in lowercase, hyphens instead of spaces, no extension. |
| 3 | `meta` block | Fenced with ` ```meta `. Fields in section 1.2. |
| 4 | Title | One H1 in sentence case. |
| 5 | Body | Use H2 and H3 only. Never use H4 or deeper. |

<!-- CONFLICT: the human guide gives two heading schemes. The Typora scheme writes the filename as an H1, the title as an H2, and remaining headings as H3 and H4. The GitBook scheme writes the title as an H1 and remaining headings as H2 and H3. This guide uses the GitBook scheme (title H1, sections H2/H3). Human review needed. -->
<!-- GAP: the source does not state the exact markup of the filename line in the GitBook scheme (it says only "written as a title"). The Typora form is `# [filename]`. Human review needed. -->

**Example:**

````
basic-concepts-in-expense-management
```meta
title: Basic concepts in Expense Management
date: [dd-mm-yyyy]
description: [One short sentence.]
id: EM-###
lang: en
```
# Basic concepts in Expense Management
````

### 1.2 `meta` fields

| Field | Rule | Example |
|---|---|---|
| `title` | Sentence case. Nearly identical to the H1 title. You can append "in [solution name]". If the title also applies to other solutions, you must include the solution name. | `Requesting events and external functions in Continia Expense Management` |
| `date` | Date the article was last updated and published. Format `dd-mm-yyyy`. This is the only place where this date format is used. | `31-12-2025` |
| `description` | A few words saying what the article is about. For procedural articles, use `How to [verb phrase].` | `How to request external functionality and events that are currently missing.` |
| `id` | `[PREFIX]-###` (see 1.4). Uppercase prefix. | `CB-123` |
| `lang` | Two-letter code. Allowed values: `da` (Danish), `en` (English), `de` (German). | `en` |

The `id` key is lowercase because it is a field name. In running text, write "ID", never "id" or "Id".

### 1.3 Titles and headings

| Situation | Rule | ✅ | ❌ |
|---|---|---|---|
| Any title or heading | Sentence case. Proper nouns keep title case. | Understanding data responsibility in Continia Banking | Understanding Data Responsibility In Continia Banking |
| Procedure heading inside an article | `To [verb] [object]` | To apply entries for a customer association | Applying entries for a customer association |
| Title vs. `meta` title | Make them almost identical. The only allowed difference is appending "in [solution name]" to the `meta` title. | Enhanced line recognition in Document Capture (`meta` title) | A `meta` title that rephrases the H1 |
| Solution name in a title or `meta` description | The first-mention full-name rule (section 9.6) does not apply. Default: omit "Continia" before the solution name. Exception: *Continia Banking* and *Continia Finance* are always written in full. | Enhanced line recognition in Document Capture | n/a |

<!-- GAP: the source says add "Continia" in titles "when there is enough space" but gives no length threshold. Default applied: omit it. Human review needed. -->

Title pattern per article type is in section 2.1.

### 1.4 Article IDs and prefixes

- Every article has an ID in its `meta` block.
- IDs are sequential per product. The next ID follows the last used one (DO-145 follows DO-144).
- Use the ID supplied by the requester. Do not invent one.
- IDs generate permalinks to the article from Docs, Business Central, Learn, and other places.

| Product | Prefix in `meta` ID | Solution code in permalink | Example permalink |
|---|---|---|---|
| Continia Document Capture | DC | `dc` | `http://go.continia.com/docs/en-us/dc/linkid=dc-38` |
| Continia Expense Management | EM | `em` | `http://go.continia.com/docs/en-us/em/linkid=em-38` |
| Continia Banking | CB | `cb` | `http://go.continia.com/docs/en-us/cb/linkid=cb-134` |
| Continia Finance | CF | `cf` | none given in source |
| Continia Document Output | DO | `do` | `http://go.continia.com/docs/en-us/do/linkid=do-58` |
| Continia Payment Management | PM | `pm` | `http://go.continia.com/docs/en-us/pm/linkid=pm-38` |
| Continia OPplus | COPP | `copp` | `http://go.continia.com/docs/en-us/copp/linkid=copp-501` |
| Continia Collection Management | CM | `cm` | `http://go.continia.com/docs/en-us/cm/linkid=cm-1` |

<!-- GAP: the source shows only the lowercase OPplus permalink code (`copp`); the `meta` ID prefix `COPP` and the CF permalink code `cf` are derived, not stated. Human review needed. -->

---

## 2. Choosing an article type and templates

### 2.1 Article type decision table

| Reader need | Type | Title pattern | Example title |
|---|---|---|---|
| Perform a task or achieve a business goal | Procedural | Starts with an action verb in the -ing form | Adding a payment service provider |
| Understand background, concepts, principles | Conceptual | Starts with an -ing verb. Use "Understanding [concept]" or "Working with [concept]". | Working with payment service providers; Understanding Continia Core |
| Orient the reader at the top of a complex folder | Overview (a conceptual article) | Folder name or an alternative. Never contain the word "Overview". | Setting up [solution name] |
| Look up facts, specifications, definitions, lists | Reference | Starts with a noun | Billing, consumption, and transactions |
| Complete a broader goal through related, sequential procedures | Walkthrough | `Walkthrough: [task in gerund form]` | Walkthrough: Setting up a new approval workflow |
| Answer a frequently asked question in detail | FAQ | <!-- GAP: the source defines no FAQ title pattern. Provisional default: `[topic] FAQ`, based on the source's example filenames `reconciliation-faq` and `faq`. Human review needed. --> | n/a |

Rules that apply to every type:

- Describe product functionality through a procedure that shows what the reader can use the functionality for. Do not write a list of product features.
- If an existing article already covers content, link to it. Do not restate it.
- Do not mention features that are not yet released. Exception: a roadmap or release-plan article.

### 2.2 Procedural template

````
```meta
title: [-ing verb + object]
date: [dd-mm-yyyy]
description: How to [verb phrase].
id: [PREFIX]-###
lang: en
```
# [-ing verb + object]

[Goal paragraph: what the reader achieves with this functionality and why it matters.]

## To [verb] [object]

[Context paragraph: when and why the reader performs this procedure.]

To [verb] [object, worded differently from the heading]:

1. Search (<i class="fa-magnifying-glass">:magnifying-glass:</i>) for and select **[Page name]**.
2. In the **[Field name]** field, [action].
3. [Next step.]
````

Slots:

- `[-ing verb + object]`: the task, for example "Adding a payment service provider".
- `[Goal paragraph]`: states the article's goal and key learning points (section 3.1).
- `## To [verb] [object]`: one H2 per procedure. Repeat the block for multi-procedure articles.
- `To [verb] [object]:`: introductory sentence ending with a colon (section 4).

Procedure rules are in section 4.

<!-- GAP: no verbatim example available — supply from corpus -->

### 2.3 Conceptual template

````
```meta
title: [Understanding / Working with + concept]
date: [dd-mm-yyyy]
description: [A few words on what the concept is.]
id: [PREFIX]-###
lang: en
```
# [Understanding / Working with + concept]

[What the concept is and why the reader finds it useful.]

## [Core principle or sub-topic]

[Theoretical background, core principles, mental models.]

For more information, see [Article title].
````

Rules:

- Place the theoretical background, core principles, and mental models before any procedure.
- Explain why the reader finds the functionality useful.
- Add an example or scenario when the concept is too complex to describe without one (section 3.2).

<!-- GAP: no verbatim example available — supply from corpus -->

### 2.4 Overview template

````
```meta
title: [Folder name or alternative, e.g. Setting up [solution name]]
date: [dd-mm-yyyy]
description: [A few words on what the folder covers.]
id: [PREFIX]-###
lang: en
```
# [Folder name or alternative]

[Orientation: what this area is and who uses it.]

## [Core concept or capability]

[Feature description.] For more information, see [Dedicated article title].
````

Rules:

- An overview is a conceptual article. It is the topmost article of a folder.
- Do not create an overview for a standalone, single-concept folder. Create one only when the content is complex enough to need orientation.
- The entry name in the table of contents (SUMMARY.md) is `Overview`.
- The title never contains "Overview".
- Do not add a table that links to every article in the folder. Describe core concepts, capabilities, and features, and link to the dedicated article for each (example: Continia Banking Import).

<!-- GAP: no verbatim example available — supply from corpus -->

### 2.5 Reference template

````
```meta
title: [Noun phrase]
date: [dd-mm-yyyy]
description: [A few words on what the table lists.]
id: [PREFIX]-###
lang: en
```
# [Noun phrase]

The following table describes [subject].

| [Column 1] | [Column 2] | [Column 3] |
|---|---|---|
| [Item] | [Value] | [Description] |
````

Rules:

- Present detailed facts or specifications as a table or bulleted list (section 8 selects which).
- Reference article examples: Release plan, The Payment Management fields on the Vendor Card, Continia Finance permissions.

**Release plan sub-rules** (article titled "Release plan for [solution name]"):

- Describe each update with a noun phrase or an -ing phrase. Do not write full sentences, which become outdated.
- ✅ Support for direct communication with Eika
- ✅ Displaying embedded PDF files in the Document Viewer
- ❌ We will add support for direct communication with Eika
- For every released feature, link to the article that describes it. Add the link as the last line of the body text.
- **Example:** To learn more about the Payment Approval feature, see Setting up payment approval.

<!-- GAP: the source stub "Detailed changelog for [product name]" contains only placeholder text. The changelog structure is defined in the separate changelog style guide, which this guide does not cover. -->
<!-- GAP: no verbatim example available — supply from corpus -->

### 2.6 FAQ template

````
```meta
title: [FAQ title]
date: [dd-mm-yyyy]
description: [A few words on the questions covered.]
id: [PREFIX]-###
lang: en
```
# [FAQ title]

## [Theme]

### [Question as the reader asks it]

[Concise answer.] For more information, see [Main article title].
````

Rules:

- Write an FAQ only for a frequently asked question. If the answer is complex, write a dedicated article instead and link to it.
- Group questions by theme.
- Answer each question concisely and link each question to an existing main article. Do not invent links to articles that do not exist.
- Include only errors caused by customer actions. Do not include errors caused by bugs. Bugs are reported through the existing support channels.
- The FAQ article is the last article in its folder. A folder has more main articles than FAQ articles.
- When you edit an FAQ, remove outdated information.
- Location: FAQ articles for the Getting Started area go in the Troubleshooting and FAQ folder under **Getting Started**. Example path: `getting-started/troubleshooting-and-faq/faq`.

<!-- CONFLICT: the source says to add "the Troubleshooting and FAQs folders" but its example path shows one combined folder, `troubleshooting-and-faq`. The example path is used here. Human review needed. -->
<!-- GAP: the source defines no heading structure inside an FAQ article; the theme/question levels above are provisional. Human review needed. -->
<!-- GAP: no verbatim example available — supply from corpus -->

Reference FAQ articles: https://learn.microsoft.com/en-us/dynamics365/business-central/ui-search-filter-faq and https://staging-docs.continia.com/en-us/continia-payment-management/business-functionality/reconciling-bank-accounts/reconciliation-faq

### 2.7 Walkthrough template

````
```meta
title: Walkthrough: [task in gerund form]
date: [dd-mm-yyyy]
description: [A few words on the goal.]
id: [PREFIX]-###
lang: en
```
# Walkthrough: [task in gerund form]

[Short introduction: what the included procedures are, what the customer achieves, and why it matters. Include scenario context here.]

* [Procedure 1 task title]
* [Procedure 2 task title]
* [Procedure 3 task title]

## [Procedure 1 task title]

[Task introduction: what the task is and why it is needed.]

1. [One action.]
2. [One action.]
````

Rules:

- Use a walkthrough only when the tasks are sequential and contribute to one broader goal. If the tasks are related but independent, write a procedural article with multiple headings.
- List each procedure as a bullet, in the order it appears.
- Each procedure has three parts: a heading (clear task title), an introduction (what and why), and numbered steps (one action each).
- Put scenario context in the introduction. You can add examples after relevant steps. Keep them separate from the numbered instructions.
- Do not confuse this article type with StoryLane walkthroughs (embedded interactive demos, section 11.3).

If the walkthrough has five or more procedures, restructure it:

| Situation | Restructuring option |
|---|---|
| Default for five or more procedures | Group the procedures under H3 subheadings. |
| The procedures form two or more distinct end goals | Split into multiple walkthroughs that reference each other. |
| Some procedures do not depend on the others | Convert them into standalone topics and link to them from a "related tasks" section. |

<!-- GAP: the source lists the three options without selection criteria; the conditions above are derived from the nature of each option. Human review needed. -->
<!-- GAP: no verbatim example available — supply from corpus -->

---

## 3. Introductions, goals, examples, and scenarios

### 3.1 Introduction rules

- State the goal of the article and its key learning points before the first procedure.
- Add a context introduction before every procedure. Readers skip sections, so the introduction states the context and goal.
- Never mention unreleased or undeveloped features. Exception: roadmap and release-plan articles.
- Link to an existing article instead of restating its content.

### 3.2 Examples vs. scenarios

| Need | Use | Scope | Example |
|---|---|---|---|
| Illustrate how to use one feature or function in a single task | Example | Narrow, single task or procedure | "You can differentiate the posting of your expense type based on expense user, expense user group, or country (for example, if applying a different VAT or sales tax for specific countries)." |
| Show a realistic end-to-end use case for a broader goal | Scenario | Broad: multiple steps, features, or user roles | Advanced approval scenarios; Four-eye approval scenarios |
| Concept is too complex to describe without one | Add an example or scenario | Match the scope above | n/a |

### 3.3 Continia Learn links

- If Continia Learn covers the topic, link from the article to the module or lesson.
- Use an in-sentence descriptive link. Do not add the link under the **Related information** section.

**Example:**

```
For more information on this, including a practical scenario, see the [Continia Learn](https://learn.continia.com/) unit on [delegating expense user tasks](https://learn.continia.com/module/set-up-users-in-EM/delegate-expense-user-tasks).
```

---

## 4. Writing procedures

| Rule | Instruction | ✅ / ❌ |
|---|---|---|
| Introductory sentence | Introduce the steps with a "To + infinitive" sentence or fragment that ends with a colon. Do not copy the heading text. Reword it. | ✅ Heading `To import a document`, intro `To import a document from a file:` ❌ Intro identical to the heading |
| Context | Write a context introduction before the "To…:" sentence (section 3.1). | See example below |
| Numbering | Always use a numbered list. | ❌ Bullets for sequential steps |
| Length | Maximum 9 steps. If more are needed, split into several procedures, each with its own "To [verb] [object]" heading. | ✅ 7 steps |
| Single step | Use a single bullet. | ✅ `* Click **OK**.` |
| Location first | Tell the reader where they are in the UI before the action. Name the container and the field. | ✅ In the **Import Payments** dialog box, in the **PSP Agreement** field, select the PSP agreement you want to import payments for. ❌ Select the PSP agreement. |
| Menu paths | Abbreviate simple sequences with `>`. Put a space before and after each `>`. Bold the UI elements and never bold the `>`. | ✅ Click **Accounts** > **Other accounts** > **Add an account**. |
| Folder paths | Do not use `>` for a path in a folder structure. | n/a |
| Opening a page | Use the Search pattern in section 10. | n/a |

<!-- CONFLICT: the source example reads "On the Import Payments dialog, in the PSP Agreement field…", but the source preposition rules use "in the Save As dialog box". The "in … dialog box" form is used here. Human review needed. -->

**Example:**

```
You can specify how to import bank account statements on the bank account card. Indicating whether to import for reconciliation and when to start the reconciliation determines how the statement is imported and handled in the Job Queue.

To select the bank account statement import method:

1. Search (<i class="fa-magnifying-glass">:magnifying-glass:</i>) for and select **Bank Account**.
2. Click a bank to open the **Bank** card.
```

---

## 5. Formatting UI references

### 5.1 What gets bold

| Element | Format | Example |
|---|---|---|
| UI elements: page names, list names, cards, captions, fields, buttons, cues, toggles | Bold. Reproduce the UI caption as it appears. | **Document Capture Setup**; **Posting Reconciliation Job Queue Setup**; **Expense Reminder Code** |
| From / To when they name a UI element | Bold | In the **From** field |
| UI caption that appears in all caps | Bold, sentence case. Never write in all caps. | UI shows `SETUP` → **Setup** |
| Codes | Keep all caps. Format as other UI values (bold). | Click the **PURCHASE** code. EMPL-RECON |
| Non-unique pages and generic terms: FactBox, FastTab, document journal, document card | Plain text | on the **General** FastTab; the document card |
| Keyboard keys | `<kbd>Key</kbd>` | `<kbd>Enter</kbd>`, `<kbd>Ctrl</kbd>` |
| Menu path separator `>` | Plain, with a space on each side | **Accounts** > **Other accounts** |
| Product and solution names | Plain text | Continia Payment Management |

<!-- CONFLICT: the source says to "use sentence case" for UI elements but its examples (Document Capture Setup, Expense Reminder Code) are title case, and it also says "Follow the UI, unless it's all caps". The rule applied: follow the UI capitalization, and convert all-caps captions to sentence case. Human review needed. -->

- If a feature lacks tooltips or its tooltips are unclear, describe the UI elements. Add examples in these cases.
- Exception for UI captions: reproduce a caption exactly as the UI shows it, even when it breaks another rule (for example, a caption that contains "E-Mail").

### 5.2 Interaction verbs

| Action | Verb | Example | Rule |
|---|---|---|---|
| Interact with a button, link, or single element using mouse or trackpad | `click` | Click **OK**. Click **Apply**. | Default verb for all Docs. |
| Touch or stylus interaction on a mobile device | `tap` | Tap **Settings**. Tap **Notifications** to view updates. | Use only when documenting the Continia Expense Mobile App (Expense Management). Use `click` for Expense Management in Business Central. |
| Pick from a list, menu, or group of options | `select` | Select **Open in new tab**. Select a preset. | n/a |
| Decide between alternatives | `choose` | Choose your installation method. | Use only when the reader must make a decision. |
| Type data in a field | `enter` | In the search box, enter… | n/a |
| Turn a toggle on or off | `enable` / `disable` | To keep all applied filters, enable the **Pass all filters** toggle. | Never use "toggle" as a verb. |
| Turn a checkbox on or off | `select` / `clear` | Select the **[Name]** checkbox. | "Checkbox" is one word. Never write check, tick, or deselect. |

### 5.3 Prepositions for UI containers

| Container | Preposition | Example |
|---|---|---|
| FastTab | on | on the **General** FastTab |
| Page, card | on | on the **[Name]** page; on the **[Name]** card |
| Action bar | on | On the action bar, click… |
| Tab, toolbar, menu bar, taskbar, ruler, desktop, network, hardware platform, the Web | on | on the **Standard** toolbar |
| Window | in | In the **[Name]** window |
| Dialog box | in | in the **Save As** dialog box |
| Field or box where the reader enters data | in | In the search box, enter… |
| Dropdown menu | in | in the **[Name]** dropdown menu |
| FactBox pane, FactBox | in | in the FactBox |
| Cue, cue group, action tiles | in | in the cue group |
| Action menu | in | in the action menu |

<!-- CONFLICT: the source says to use "on" with menus but also lists "dropdown menu" and "action menu" with "in". Rule applied: "on" for the menu bar, "in" for dropdown and action menus. Human review needed. -->

### 5.4 Business Central element names

| Name | Description | Preposition | Microsoft resource |
|---|---|---|---|
| FastTab | Sections on task pages that collapse and expand. | on | https://docs.microsoft.com/en-us/dynamics365/business-central/dev-itpro/developer/devenv-arranging-fields-on-fasttab |
| FactBox pane | The section that appears when users click the i at the top right corner of a page. | in | none |
| FactBox | The individual elements in the FactBox pane with the grey background color. | in | https://docs.microsoft.com/en-us/dynamics365/business-central/dev-itpro/developer/devenv-adding-a-factbox-to-page |
| Cue / cue group / action tiles | The elements on the Role Center page. | in | https://docs.microsoft.com/en-us/dynamics365/business-central/dev-itpro/developer/devenv-cues-action-tiles |
| action bar | The section directly below the page/card title, where the action menus are. | on | https://docs.microsoft.com/en-us/dynamics365/business-central/dev-itpro/developer/devenv-actions-overview |
| action menu | The individual menus within the action bar. | in | none |

### 5.5 Icons

Use these codes exactly:

| Icon | Code |
|---|---|
| Checkmark | `<i class="fa-check">:check:</i>` |
| Search | `<i class="fa-magnifying-glass">:magnifying-glass:</i>` |
| Settings | `<i class="fa-gear">:gear:</i>` |
| Three-dot menu (vertical ellipsis, kebab menu) | `<i class="fa-ellipsis-vertical">:ellipsis-vertical:</i>` |
| Three-dot menu (horizontal ellipsis, meatballs menu) | `<i class="fa-ellipsis">:ellipsis:</i>` |
| X mark | `<i class="fa-xmark">:xmark:</i>` |
| Back button | `<i class="fa-arrow-left">:arrow-left:</i>` |
| Menu (burger menu) | `<i class="fa-bars">:bars:</i>` |

| Situation | Rule | Example |
|---|---|---|
| Icon accompanies the name of the element | Put the icon in parentheses. | Search (`<i class="fa-magnifying-glass">:magnifying-glass:</i>`) for and select **Continia Solution Management**. |
| Icon is the element the reader interacts with | No parentheses. | Click `<i class="fa-ellipsis-vertical">:ellipsis-vertical:</i>` > **Edit** to open the template card. |

### 5.6 Product-specific UI exceptions

- Continia Expense Mobile App: see section 9.7.
- Expense Management mobile-app documentation uses `tap` (section 5.2).

---

## 6. Callouts

### 6.1 Callout type decision table

| Type (`style`) | Aliases | Use when | Do not use for |
|---|---|---|---|
| `info` | Note | Information the reader must take into account, even when skimming. | Optional tips. |
| `danger` | Important | Crucial information the reader needs to succeed. | Optional tips. |
| `warning` | none | Critical content that demands immediate attention because of potential risks. | Ordinary information. |
| `success` | Tip | Optional information that helps the reader be more successful. | Required information. |

Syntax:

```
{% hint style="[info|danger|warning|success]" %}
[One short statement.]
{% endhint %}
```

### 6.2 Callout rules

- Add a callout only when the content matches a trigger in 6.1.
- Do not place two or more callouts together unless they have different types.
- Do not put tables, procedures, bullet points, or images inside a callout. Place them outside, next to it.
- Stacked callouts: leave one empty line between the end of the top callout and the start of the next.
- Callouts inside list items: leave an empty line between the list item and the callout, and indent the callout to the list item's content. Otherwise the numbering breaks.

<!-- CONFLICT: the source says ordered lists inside unordered lists inside a callout "don't work" and then shows an example that works, and it also advises against lists in callouts. Rule applied: no lists in callouts. Human review needed. -->

**Example:**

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

### 7.1 Link form decision table

| Situation | Link text and suffix | Example |
|---|---|---|
| Internal Continia Docs article | Descriptive. Use `For more information, see [Article title].` | For more information, see Software lifecycle policy. |
| Internal article, and the word "article" prevents ambiguity with a UI element of the same name | `see the [article name] article` | For more information, see the Job Queue article. |
| Microsoft resource | Add `(Microsoft article)` after the link. | For more information, see [Numbers](https://learn.microsoft.com/en-us/style-guide/numbers) (Microsoft article). |
| PDF | Add `(PDF)` after the link. | For more information, see [name of the document] (PDF). |
| GitBook documentation | Add `(GitBook Docs)` after the link. | See [Reusable content](https://gitbook.com/docs/creating-content/reusable-content) (GitBook Docs). |
| Any other external site | Name the source type in parentheses after the link. | n/a |
| Continia Learn module or lesson | In-sentence descriptive link (section 3.3). | n/a |

- ✅ For more information, see [Article title].
- ❌ You can read more about this here.
- ❌ See [Article title] for more information. (A conditional clause comes before the instruction.)

### 7.2 Link rules

- Never write link text such as "here" or "this article".
- When several solutions have articles with the same name, check that the link points to the article of the solution you are documenting.
- In a SUMMARY.md file, never link to an article outside the summary's parent folder.
- Order table-of-contents entries by what suits the folder: alphabetically for country lists, in process order for **Getting Started**, and otherwise in the order the reader needs the articles.

<!-- GAP: the source does not define the link-target syntax for internal articles (paths or IDs). Use a relative markdown link to the article file: `[Article title](relative/path/article-filename.md)`. Human review needed. -->

### 7.3 Permalinks

Permalinks are for Business Central, Learn, and Marketing. For links between Docs articles, use internal links.

Syntax: `http://go.continia.com/docs/[language code]/[solution code]/linkid=[article ID]`

**Example:** `http://go.continia.com/docs/en-us/cb/linkid=cb-134`

The language code and solution code are listed in section 1.4. The article ID is lowercase in the permalink.

### 7.4 Related information section

<!-- GAP: the source refers to a "Related information" section at the end of articles but does not define its structure or contents. Do not put Continia Learn links in it. Human review needed. -->
<!-- GAP: no verbatim example available — supply from corpus -->

---

## 8. Tables, lists, and footnotes

### 8.1 List form decision table

| Content | Form | Example |
|---|---|---|
| Three or fewer items in running text | Comma-separated list. Use an Oxford comma at three items. | raindrops on roses, whiskers on kittens, and bright copper kettles |
| Steps in a required order | Ordered (numbered) list | 1. Search (icon) for and select **Document Categories**. 2. Click the **PURCHASE** code. |
| Non-sequential items: actions, features, options | Unordered list | `* **Show Document Card** - opens the document card of the selected document.` |
| More than five items, or items compared across attributes | Table | Reference overviews, configuration options, UI actions |

<!-- CONFLICT: the source says to use tables for unordered lists of "four or greater" items, but its decision table says "more than five items". Rule applied: more than five items, or comparisons. Human review needed. -->

### 8.2 List punctuation

| List content | Punctuation | ✅ | ❌ |
|---|---|---|---|
| Full sentences | End every item with a period. | `* Opens the document card.` | `* Opens the document card` |
| Phrases | No end punctuation on any item. | `* Document card` | `* Document card.` |
| Mixed | Rewrite so all items are the same kind, then punctuate all or none. | n/a | One item punctuated, the others not |

Unordered "action" list pattern:

```
* **[UI element]** - [description starting with a lowercase verb].
```

### 8.3 Tables

- Use sentence case for column headings.
- Abbreviations of solution names (DC, EM, PM, and so on) are allowed in tables only.

### 8.4 HTML in articles

When an article needs raw HTML (for example, table filters), put each HTML tag block in its own ` ```html ` code block. Write the content between the blocks as normal markdown. Close every opened tag in its own code block.

**Example (country table with search filter):**

````
```html
<div
  data-alphabetical-sort
  data-filters='[
    {"type": "search", "col": 1, "label": "{dictionary.tableFilters.countryTable.search}", "classNames": "full-width"}
  ]'
>
```

| Country | [Column] |
|---|---|
| [Value] | [Value] |

```html
</div>
```
````

### 8.5 Footnotes

Use footnotes in tables to add information without cluttering the table. Do not use GitBook's built-in footnotes. Use this HTML approach:

````
| Item | Note |
|---|---|
| An item with a footnote <sup><a class="footnote-ref" href="#fn-1">1</a></sup> | [Value] |
| Another item with a footnote <sup><a class="footnote-ref" href="#fn-2">2</a></sup> | [Value] |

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

1. Put the `<div>` section in a code block.
2. Place that code block directly below the list or table that contains the footnote links. Otherwise the footnotes render elsewhere.
3. Close the `<div>` at the end of the block. Otherwise the entire article breaks.
4. Each footnote needs a unique `id` (`fn-1`, `fn-2`, …) that matches its link `href`.

---

## 9. Vocabulary, grammar, and phrasing

### 9.1 Global writing rules

| Rule | Instruction |
|---|---|
| Spelling | Write US English. Use Merriam-Webster to settle a term. |
| Voice | Use the active voice. Exception: use the passive only when the actor is unknown or irrelevant. |
| Person | Address the reader as "you". Never use "we". |
| Terminology | Use one term for one concept, consistently. Align with Microsoft Business Central terminology. Where Microsoft and this guide differ, this guide wins. |
| Audience | Write for non-native speakers of English. Use plain, literal, unambiguous sentences. |
| Concision | Remove adverbs, adjectives, and extra sections if the sentence or article is clear without them. |
| Conditionals | Put a conditional clause before the instruction. ✅ For more information, see Software lifecycle policy. ❌ See Software lifecycle policy for more information. |
| Pronouns | Repeat the noun. Do not replace it with a pronoun. ✅ By connecting your data to the correct emission type, you can enrich your data. ❌ …you can enrich it. |
| Tense | Use the present tense. Never write "will" or "would". ✅ When enabled, Continia automatically assigns… ❌ When enabled, Continia will automatically assign… |
| Exclamation marks | Never use them. |
| All caps | Never write in all caps, even when the UI element is in all caps. Exception: codes such as EMPL-RECON and PURCHASE. |
| Pre-announcing | Never mention unreleased features (section 3.1). |

<!-- GAP: the source goals mention standardizing "website vs. web site" and "3 PM vs. 15:00" but state no rule for either. Time format and "website" spelling are unspecified. Human review needed. -->

### 9.2 Words to remove or replace

| Do not write | Write | Reason |
|---|---|---|
| in order to | to | Redundant |
| whether or not | whether | Redundant |
| you can select | select | Redundant |
| create new | create | Pleonasm |
| specify exactly | specify | Pleonasm |
| add additional | add | Pleonasm |
| and then | write the next step or action as its own sentence or step | Pleonasm |
| easily, just, quickly, simply | delete | Adverbs are banned |
| Plural markers such as `solution(s)` | `solutions`, or `one or more solutions` | Never add "(s)". ✅ To add one or more rows or columns to a table. ❌ To add row(s) to a table. |

### 9.3 Contractions

Allowed (use these):

| | | | |
|---|---|---|---|
| You'll | Won't | It's | Can't |
| It'll | You're | That's | Aren't |
| Hasn't | Doesn't | Haven't | Don't |

Not allowed: There'd, They'd, You'd, It'd, Ain't.

Any contraction that is on neither list: write the full form.

### 9.4 Latin abbreviations, commas, dashes

| Topic | Rule | ✅ | ❌ |
|---|---|---|---|
| Latin abbreviations (e.g., i.e., et al., etc.) | Do not use them. Write "for example" or "that is". Exception: if an abbreviation is unavoidable, follow it with a colon, never a comma. | for example, a different VAT | e.g., a different VAT |
| Lists of three or more items in a sentence | Use an Oxford comma. | A, B, and C | A, B and C |
| Dashes | Never use em dashes (—). If a dash is needed, use an en dash (–). Restructure the sentence to avoid a dash where possible. | one option – the default | one option — the default |

### 9.5 Numbers, dates, plurals

| Situation | Rule | ✅ | ❌ |
|---|---|---|---|
| Whole numbers zero to ten | Spell out. | three options | 3 options |
| 11 or greater | Use numerals. | 12 days | twelve days |
| A list in which one item needs a numeral | Use numerals for every item in the list. | 9 ladies dancing, 10 lords a-leaping, 11 pipers piping | nine ladies dancing, 10 lords a-leaping |
| Two adjacent numbers that refer to different things | Spell out the first and use a numeral for the second. | six 80-liter tanks | 6 80-liter tanks |
| Start of a sentence | Never start with a numeral. Spell the number out or rewrite the sentence. | Twelve days remain. | 12 days remain. |
| Body-text dates | `Month day, year`. | July 4, 1776 | 4 July 1776 |
| `meta` `date` field | `dd-mm-yyyy`. | 31-12-2025 | December 31, 2025 |

For further number cases, see [Numbers](https://learn.microsoft.com/en-us/style-guide/numbers) (Microsoft article).

### 9.6 Proper nouns, solutions, and versions

All proper nouns are written in title case.

**Solution names:**

| Type | 1st mention | 2nd mention | Abbreviation |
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
| Module | Continia Payment Approval | Payment Approval | none |

Rules:

- On the first mention in the article body, write the full name. This rule does not apply to the title, `meta` title, or `meta` description (section 1.3).
- From the second mention, use the short form. Exception: *Continia Banking* and *Continia Finance* are always written in full.
- Use abbreviations only in tables. Otherwise write the name.
- Never alter a solution name.
- Write environment names (cloud, online, on-premises) in sentence case.

**Referring to versions of Continia solutions:**

| Mention | Pattern | Example |
|---|---|---|
| 1st | Continia [Solution] [year] R[n] (v[nn]) | Continia Document Capture 2025 R2 (v27) |
| 2nd | [Solution] [year] R[n] | Document Capture 2025 R2 |
| 2nd, service pack | [Solution] [year] R[n] Service Pack [n] | Document Capture 2025 R1 Service Pack 2 |
| 2nd, hotfix | [Solution] [year] R[n] Service Pack [n], hotfix [n] | Document Capture 2025 R1 Service Pack 2, hotfix 3 |

**Business Central and NAV:**

- Documentation targets the latest Business Central version. Write "Business Central", never "NAV" or "Business Central/NAV". Exception: write NAV only when the article is relevant only to a NAV installation (for example, updating an old version).

| 1st mention | 2nd mention | Abbreviation |
|---|---|---|
| Microsoft Dynamics 365 Business Central | Business Central | BC |
| Microsoft Dynamics NAV | Dynamics NAV | NAV |

<!-- GAP: the source lists the BC and NAV abbreviations but states no usage rule. Default applied: write the abbreviations only in tables and in the version patterns below. Human review needed. -->

**Referring to Business Central versions:**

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

<!-- GAP: the source gives no rule for when to use each column. Default applied: long name on first mention, short name afterward. Human review needed. -->

### 9.7 Product-specific names and spellings

**Continia Expense Mobile App** (the mobile app for Expense Users):

- First mention on a page or article: "Continia Expense Mobile App". You can then write "Expense Mobile App".
- Never drop "Mobile". Dropping it risks confusion with the EM app for Business Central.
- Always capitalize every word.

**Peppol:**

- ✅ Peppol ❌ PEPPOL
- Network name: Peppol eDelivery Network.
- Standards: Peppol BIS3.

**Miscellaneous spellings:**

| Term | Rule | ✅ | ❌ |
|---|---|---|---|
| eBilling, eDocument, eInvoicing, eOrder | Lowercase "e" followed by an uppercase letter, no hyphen. | eInvoicing | e-Invoicing, Einvoicing |
| email | One word, no hyphen. | email | e-mail |
| ID | Uppercase. | ID | id, Id |
| once | Never use as a synonym for "when" or "after". | After the import finishes, … | Once the import finishes, … |
| on premises / on-premises | Adverb (after a verb): "on premises". Adjective (before a noun): "on-premises". In article titles, always "on-premises". | If you're using OCR on premises; For the on-premises version | on premise |
| postal code | Always "postal code". | postal code | postcode, post code |
| into / in to | "Import into". "Log in to". | Import the file into Business Central. Log in to the portal. | Log into the portal. |

---

## 10. Sentence-pattern library

Copy these patterns. Replace bracketed slots.

| Purpose | Pattern |
|---|---|
| Link to an article | For more information, see [Article title]. |
| Link to an article (with "article") | For more information, see the [article name] article. |
| Link to Microsoft content | For more information, see [Title] (Microsoft article). |
| Link to a PDF | For more information, see [Title] (PDF). |
| Link to Continia Learn | For more information on this, including a practical scenario, see the [Continia Learn](https://learn.continia.com/) unit on [topic](URL). |
| Link to a released feature (release plan) | To learn more about the [feature name] feature, see [Article title]. |
| Introduce a table | The following table describes [subject]. |
| Open a page or list | Search (`<i class="fa-magnifying-glass">:magnifying-glass:</i>`) for and select **[Page or list name]**. |
| Container: window | In the **[UI element]** window, … |
| Container: FastTab | On the **[UI element]** FastTab, … |
| Container: page | On the **[UI element]** page, … |
| Container: card | On the **[UI element]** card, … |
| Container: dropdown menu | In the **[UI element]** dropdown menu, … |
| Container: dialog box | In the **[UI element]** dialog box, … |
| Action bar path | On the action bar, click **[UI element]** > **[another UI element]**. |
| Field action | In the **[Field name]** field, enter [value]. |
| Toggle action | To [goal], enable the **[Toggle name]** toggle. |
| Checkbox action | Select the **[Name]** checkbox. |
| Mobile app action (Expense Mobile App) | Tap **[UI element]**. |
| Procedure opener | To [verb] [object]: |
| Present-tense behavior | When enabled, Continia automatically assigns [object]. |
| Menu path | Click **[A]** > **[B]** > **[C]**. |

---

## 11. Images, media, and template variables

### 11.1 Image rules

| Rule | Instruction |
|---|---|
| When to add an image | Add a screenshot only when it is crucial for understanding the information. Screenshots lower maintainability. |
| Role | The image supports the text. It never replaces the text. |
| Format | PNG. |
| Alt text | Always provide alt text. |
| Filename | Hyphens between words and a `yyyymmdd` timestamp. Example: `Sales-orders-outstanding-orders-20230601.png`. |
| CDN URL case | Use the exact filename case as stored in the CDN. ✅ `https://xaznkhxfsb.cloudimg.io/Docs/Moon.jpg` ❌ `…/Docs/Moon.JPG` ❌ `…/docs/moon.jpg` |
| CDN URL suffix | Remove everything from `?` onward. ✅ `https://xaznkhxfsb.cloudimg.io/Docs/EN-US/DO/Scenario%20flow%20diagram.png` ❌ `…diagram.png?vh=ae4f3d` |

Markdown syntax (default):

```markdown
![The Moon](https://xaznkhxfsb.cloudimg.io/Docs/Moon.jpg)
```

HTML syntax (use only when the image must link to itself):

```html
<figure><img src="https://xaznkhxfsb.cloudimg.io/Docs/Moon.jpg" alt="Also the Moon."><figcaption></figcaption></figure>
```

<!-- GAP: the source states that HTML lets you link an image to itself but does not show that syntax. Human review needed. -->

### 11.2 Video embeds

Syntax:

```
{% embed url="https://player.vimeo.com/video/[id]?h=[hash]" %}
```

Before inserting a video URL, remove everything after the `h=[hash]` parameter (all `&badge=…`, `&autopause=…`, `&player_id=…`, `&app_id=…` and trailing characters).

- ✅ `https://player.vimeo.com/video/1235085959?h=762ac8ea2a`
- ❌ `https://player.vimeo.com/video/1235085959?h=762ac8ea2a&badge=0&autopause=0&player_id=0&app_id=58479`

<!-- CONFLICT: the source's markdown example keeps all parameters (with &amp;), but its GitBook rule strips everything after the hash. The stripped form is used here. Human review needed. -->

### 11.3 StoryLane walkthroughs

StoryLane walkthroughs are embedded interactive demos. They are not Walkthrough articles (section 2.7).

```
{% StoryLaneEmbed url="https://app.storylane.io/share/y7ufk2sr2lfl" %}
```

### 11.4 Reusable content and variables

- Reusable content (formerly "includes") lives at `/.gitbook/includes/name-of-include`. Include filenames are lowercase with hyphens.
- Reference path: one `../` per subfolder between `en-us` and the article file, then `/.gitbook/includes/name-of-include`. Example: an article at `en-us/Continia Document Capture/Setting up Document Capture/Setting up general business functionality/Setting up job queues.md` needs three `../`.
- Heading levels inside reusable content: downgrade every heading by one level. An intended H2 is written as H3.
- If the reusable content contains a variable (such as the product title), define the variable in the article. Put this block above the filename line:

```yaml
---
vars:
  product_title: Document Output
---
```

<!-- GAP: the source does not show the markdown syntax for inserting reusable content ("use the syntax from the example below", but the example is missing). Human review needed. -->
<!-- GAP: the source gives no syntax for using variables in GitBook (placeholder text only). Human review needed. -->
