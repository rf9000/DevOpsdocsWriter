# Continia Documentation Style Guide (Agent Reference)

This file is the machine-optimized style reference for the Continia docsWriter agent. It was generated from the human-written Continia Docs style guide and re-compiled into one rule per decision, each with an explicit default, exception, and example. It covers all Continia products. The human guide is the source of truth. Changelogs and UI copy have separate style guides and are out of scope here. Examples labeled **Example:** are illustrative, not quoted from published articles. `<!-- GAP -->` and `<!-- CONFLICT -->` comments mark places where the source guide is silent or contradicts itself.

## Table of contents

1. [Metadata, filename, and headings](#1-metadata-filename-and-headings)
2. [Choosing the article type and template](#2-choosing-the-article-type-and-template)
3. [Writing introductions](#3-writing-introductions)
4. [Writing procedures](#4-writing-procedures)
5. [Formatting UI references](#5-formatting-ui-references)
6. [Callouts](#6-callouts)
7. [Links and cross-references](#7-links-and-cross-references)
8. [Tables, lists, and footnotes](#8-tables-lists-and-footnotes)
9. [Vocabulary, grammar, and phrasing](#9-vocabulary-grammar-and-phrasing)
10. [Sentence-pattern library](#10-sentence-pattern-library)
11. [Images, media, files, and template variables](#11-images-media-files-and-template-variables)

---

## 1. Metadata, filename, and headings

### 1.1 File skeleton

Write every article file in this order, top to bottom:

1. Optional `vars` block (only when the article uses reusable content that has variables; see section 11.5).
2. The filename as an h1.
3. The `meta` block.
4. The article title as an h2.
5. Body headings (h3 and h4 only).

````markdown
---
vars:
  [variable_name]: [Variable content]
---
# [filename-in-lowercase-with-hyphens]

```meta
title: [Article title in sentence case]
date: [dd-mm-yyyy]
description: [A few words on what the article is about.]
id: [PREFIX]-###
lang: en
```

## [Article title in sentence case]

### [Section or procedure heading]

#### [Sub-section or procedure heading]
````

<!-- GAP: the human guide does not state where the h2 title sits relative to the meta block; the skeleton places it directly after the meta block -->

<!-- CONFLICT: human guide says in the metadata section to use a meta fence (title/date/description/id/lang) but in the translation section refers to "YAML front matter" with title and description keys; resolved as the meta fence for the article metadata; the --- block is used only for vars — human review needed -->

<!-- CONFLICT: human guide says the filename is an h1 and the title is an h2, with h3/h4 for other headings (Typora section), but says the title is also an h1 with h2–h4 for other headings (GitBook section); resolved as the Typora file convention because the agent writes markdown files — human review needed -->

| Level | Use | Example |
|---|---|---|
| `#` (h1) | Filename only: lowercase, hyphens instead of spaces, no other text | `# basic-concepts-in-expense-management` |
| `##` (h2) | Article title only | `## Basic concepts in Expense Management` |
| `###` (h3) | Main sections and procedure headings | `### Working with documents` |
| `####` (h4) | Sub-sections and procedure headings under an h3 | `#### To import a document` |

Rules:

- Do not use h5 or deeper.
- ✅ `# basic-concepts-in-expense-management` ❌ `# Basic Concepts in Expense Management`
- Write all titles and headings in sentence case. Capitalize proper nouns (solution names, Business Central). ✅ `Understanding data responsibility in Continia Banking` ❌ `Understanding Data Responsibility In Continia Banking`
- Write procedure headings as `To [verb] [object]`. ✅ `To apply entries for a customer association`
- Title patterns per article type are in section 2.
- When the title applies to several solutions, include the solution name in the title. ✅ `Requesting events and external functions in Continia Expense Management`
- Add "Continia" before a solution name in a title only when the title has room. Do not apply the first-mention full-name rule (section 9.4) to titles, metadata titles, or metadata descriptions.

### 1.2 Meta fields

| Field | Rule | Example |
|---|---|---|
| `title` | Same wording as the article title. Optional exception: append `in [solution name]` to the metadata title only. | Title: `Enhanced line recognition`; metadata title: `Enhanced line recognition in Document Capture` |
| `date` | Date of the last update and publication. Format `dd-mm-yyyy`. Use the date supplied with the task; otherwise use the current date. This is the only place where a date is not written in American format. | `31-12-2025` |
| `description` | One short phrase or sentence stating what the article is about. End with a period. | `How to request external functionality and events that are currently missing.` |
| `id` | `[PREFIX]-###` from the table in 1.3. | `CB-123` |
| `lang` | Two-letter language code. Write `en` for every English article. | `en` |

Language codes: Danish `da`, English `en`, German `de`.

<!-- GAP: the human guide defines no description pattern per article type; only the example "How to request ..." is given (procedural-style). Use the generic description rule above for every type -->

### 1.3 Article IDs and product prefixes

- Every article has an ID in its meta block. IDs generate permalinks to the article from Docs, Business Central, Learn, and other channels.
- IDs are sequential per product: the next ID is the previous ID plus one (DO-145 follows DO-144; EM-76 follows EM-75).
- Do not invent an ID. Use the ID supplied with the task.

<!-- GAP: the human guide assigns IDs from an Article IDs spreadsheet that the agent cannot access and defines no fallback when no ID is supplied; flag a missing ID to a human instead of guessing -->

| Product | 1st-mention name | ID prefix | Permalink solution code |
|---|---|---|---|
| Document Capture | Continia Document Capture | `DC` | `dc` |
| Expense Management | Continia Expense Management | `EM` | `em` |
| Continia Banking | Continia Banking | `CB` | `cb` |
| Continia Finance | Continia Finance | `CF` | not specified |
| Document Output | Continia Document Output | `DO` | `do` |
| Payment Management | Continia Payment Management | `PM` | `pm` |
| OPplus | Continia OPplus | `COPP` | `copp` |
| Collection Management | Continia Collection Management | `CM` | `cm` |
| Continia Delivery Network | Continia Delivery Network | not specified | not specified |

<!-- GAP: the human guide lists a CF article-ID sheet but gives no CF permalink code, and gives no ID prefix or permalink code for Continia Delivery Network; the COPP prefix is inferred from the permalink example copp-501 -->

Permalink syntax is in section 7.4.

---

## 2. Choosing the article type and template

Scope: write the types below. Changelog articles follow a separate changelog style guide.

### 2.1 Type selection

| Situation | Article type | Title pattern | Example title |
|---|---|---|---|
| The reader performs one task or reaches one business goal | Procedural | Gerund (-ing verb) + object | Adding a payment service provider |
| The reader needs background, the why, core principles, or a mental model before procedures | Conceptual | Gerund, preferably "Understanding [concept]" or "Working with [objects]" | Working with payment service providers; Understanding Continia Core |
| A folder is complex enough to need orientation and introduction | Overview (a conceptual article, topmost in the folder) | Name of the folder or an alternative. Never contain the word "Overview". ToC entry name: `Overview`. | Setting up [solution name] |
| The content is a list of functions, properties, definitions, permissions, or specifications | Reference | Starts with a noun | Billing, consumption, and transactions; Release plan for [solution name] |
| The reader performs several related tasks that depend on each other and together reach one broader goal | Walkthrough | `Walkthrough: [task in gerund form]` | Walkthrough: Setting up a new approval workflow |
| A question is asked frequently and has a short answer | FAQ | See the GAP in 2.6 | — |
| Tasks are related but not dependent on each other | Procedural article with multiple procedure headings (not a walkthrough) | Gerund + object | — |
| A question is complex | Dedicated article of the matching type (not an FAQ entry) | Per that type | — |

<!-- CONFLICT: human guide gives the identical title pattern ("starts with a verb in the 'ing' form") for procedural and conceptual articles; resolved by distinguishing them with the verb: task verbs for procedural, "Understanding"/"Working with" for conceptual — human review needed -->

Overview rules:

- Do not create an overview for a standalone, single-concept folder.
- Create an overview only when the folder content is complex enough to need orientation.
- Do not add a table that links to every article in the folder. Describe core concepts, capabilities, and features, and link to the dedicated article for each.
- ✅ Title `Setting up Continia Banking` ❌ Title `Continia Banking overview`

### 2.2 Procedural template

````markdown
# [filename-in-lowercase-with-hyphens]

```meta
title: [Gerund + object]
date: [dd-mm-yyyy]
description: How to [verb] [object].
id: [PREFIX]-###
lang: en
```

## [Gerund + object]

[Introduction: the goal of the article and the key learning points.]

### To [verb] [object]

[Context paragraph: what the task is, when and why the reader does it.]

To [verb] [specific object]:

1. Search (<i class="fa-magnifying-glass">:magnifying-glass:</i>) for and select **[Page name]**.
2. On the **[Page name]** page, in the **[Field name]** field, [enter/select] [value].
3. Click **[Button name]**.

### Related information

[Links to related articles.]
````

Rules for this type:

- Place a context paragraph before the steps. People skip sections, so the context paragraph carries the goal.
- Write the introductory sentence as `To [verb] [object]:` ending with a colon.
- Do not copy the heading wording into the introductory sentence; rephrase it.
- Steps follow the rules in section 4.
- Describe what the reader can use the functionality for through a procedure, not through a list of features.

<!-- GAP: no verbatim example available — supply from corpus -->

<!-- GAP: the human guide mentions a Related information section at the end of articles but defines no heading level or content format for it; the template uses h3 -->

### 2.3 Conceptual template

````markdown
# [filename-in-lowercase-with-hyphens]

```meta
title: [Gerund, e.g. Understanding / Working with + concept]
date: [dd-mm-yyyy]
description: [A few words on the concept covered.]
id: [PREFIX]-###
lang: en
```

## [Gerund, e.g. Understanding / Working with + concept]

[Introduction: what the concept is and why the reader finds it useful.]

### [Core principle or mental model]

[Theoretical background, core principles, mental models.]

### Related information

[Links to the procedural articles that apply the concept.]
````

Rules for this type:

- Explain why the functionality is useful and give the theoretical background before any procedure.
- Link to procedures instead of repeating them.
- Add an example or scenario when the concept is too complex to explain without one (section 3.3).

<!-- GAP: no verbatim example available — supply from corpus -->

### 2.4 Overview template

````markdown
# [filename-in-lowercase-with-hyphens]

```meta
title: [Folder name or alternative; never contains "Overview"]
date: [dd-mm-yyyy]
description: [A few words on what the folder covers.]
id: [PREFIX]-###
lang: en
```

## [Folder name or alternative, e.g. Setting up [solution name]]

[Introduction: orientation for the folder.]

### [Core concept or capability]

[Short description. For more information, see [Article title].]
````

Rules for this type:

- The ToC entry for this article is `Overview`.
- Describe each core concept, capability, and feature in a short paragraph that links to its dedicated article.

<!-- GAP: no verbatim example available — supply from corpus -->

### 2.5 Reference template

````markdown
# [filename-in-lowercase-with-hyphens]

```meta
title: [Noun-led title]
date: [dd-mm-yyyy]
description: [A few words on what the reference lists.]
id: [PREFIX]-###
lang: en
```

## [Noun-led title]

The following table describes [subject].

| [Column] | [Column] | [Column] |
|---|---|---|
| [value] | [value] | [value] |
````

Release plan variant:

````markdown
## Release plan for [solution name]

* [Noun or -ing phrase describing the update]
* [Noun or -ing phrase describing a released feature]

  To learn more about the [feature name] feature, see [Article title].
````

Rules for this type:

- Present detailed facts or specifications as a table or bulleted list.
- In a release plan, describe each update with a noun phrase or an -ing phrase, never a full sentence, so the text does not become outdated. ✅ `Support for direct communication with Eika` ✅ `Displaying embedded PDF files in the Document Viewer`
- For every released feature, add the link to the article that describes it as the last line of that feature's text. ✅ `To learn more about the Payment Approval feature, see Setting up payment approval.`
- Do not use the release-plan variant for changelogs; changelogs follow their own guide.

<!-- GAP: no verbatim example available — supply from corpus -->

### 2.6 FAQ template

````markdown
# [filename-in-lowercase-with-hyphens]

```meta
title: [Theme of the questions] FAQ
date: [dd-mm-yyyy]
description: [A few words on the questions covered.]
id: [PREFIX]-###
lang: en
```

## [Theme of the questions] FAQ

### [Question]

[Concise answer. For more information, see [Article title].]
````

Rules for this type:

- Include a question only when it is asked frequently and its answer is short. For a complex question, write a dedicated article.
- Group questions by theme and position the FAQ article last in its folder.
- Keep every answer concise and link each question to the main article that holds the detail. If no article covers the question, write the answer without a link.
- Do not use an FAQ as a substitute for main articles.
- Answer errors that customers cause by their own actions. Do not document error messages caused by bugs.
- When editing an FAQ, remove outdated answers.
- Place the Troubleshooting and FAQs folders under the Getting Started section.
- Reference FAQ articles: https://learn.microsoft.com/en-us/dynamics365/business-central/ui-search-filter-faq (Microsoft); https://staging-docs.continia.com/en-us/continia-payment-management/business-functionality/reconciling-bank-accounts/reconciliation-faq (PM); https://staging-docs.continia.com/en-us/continia-payment-management/getting-started/troubleshooting-and-faq/faq (PM).

<!-- GAP: the human guide gives no FAQ title pattern or question-heading format; the title "[Theme] FAQ" is inferred from published filenames such as reconciliation-faq, and the h3-per-question format is a placeholder — confirm -->

<!-- GAP: no verbatim example available — supply from corpus -->

### 2.7 Walkthrough template

````markdown
# [filename-in-lowercase-with-hyphens]

```meta
title: Walkthrough: [task in gerund form]
date: [dd-mm-yyyy]
description: [A few words on the overall process.]
id: [PREFIX]-###
lang: en
```

## Walkthrough: [task in gerund form]

[Short introduction: what the included procedures cover, what the reader achieves, and why it matters.]

* [Procedure 1 task topic]
* [Procedure 2 task topic]
* [Procedure 3 task topic]

### [Task title for procedure 1]

[Introduction: what the task is and why it is needed.]

To [verb] [object]:

1. [One action.]
2. [One action.]

### [Task title for procedure 2]

[...]
````

Rules for this type:

- Use a walkthrough only when the tasks are sequential and contribute to one broader goal. If the tasks are related but independent, write a procedural article with multiple headings.
- Use a walkthrough when the reader needs an end-to-end understanding, multiple steps depend on one another, or the why behind each step reinforces learning.
- List each procedure as a bullet in the order it appears.
- Give each task a heading, an introduction (what and why), and numbered steps, each describing one action.
- Put scenario context in the introduction. Optionally add examples after relevant steps. Keep scenario context separate from the procedural instructions.
- With five or more procedures, apply one of the options below.

| Option | Use when |
|---|---|
| Group procedures under subheadings (default) | The task does not specify another option |
| Break the content into multiple walkthroughs that reference each other | The procedures form distinct phases |
| Convert some procedures into standalone topics and link to them from a `Related tasks` section | The procedures can stand alone |

<!-- GAP: no verbatim example available — supply from corpus -->

---

## 3. Writing introductions

### 3.1 Required content

- State the goal of the article and the key learning points before the first procedure.
- Procedural: add the context paragraph (what the task is, when and why the reader does it) before the steps.
- Conceptual: state why the reader finds the functionality useful.
- Walkthrough: outline the included procedures and state what the reader achieves and why it matters.
- Write for readers who are not native English speakers. Use plain, direct sentences. Do not use flowery language.
- Remove any adverb, adjective, or section that the text is clear without.

### 3.2 Content limits

- Never pre-announce. Do not mention a feature that is not yet developed or released. Exception: roadmap articles (such as a release plan).
- Link to an existing article instead of repeating its content (section 7).

### 3.3 Examples and scenarios

Use an example or a scenario when a concept is too complex to describe without one.

| Element | Scope | Use it to | Example |
|---|---|---|---|
| Example | Narrow; one task or procedure | Illustrate how to use a specific feature or function | `Occasionally, you may need to cancel all or part of an invoice that has already been issued. For example, a customer returned an item, or you made a mistake on the invoice.` |
| Scenario | Broad; end to end; may involve several steps, features, or user roles | Show how a customer reaches a broader goal | Titles such as `Advanced approval scenarios`, `Four-eye approval scenarios` |

### 3.4 Continia Learn

- When a Learn lesson or module covers the topic, link to it from the article.
- Write the Learn link as an in-sentence, descriptive link. Do not add it under Related information.

**Example:**

```markdown
For more information on this, including a practical scenario, see the [Continia Learn](https://learn.continia.com/) unit on [delegating expense user tasks](https://learn.continia.com/module/set-up-users-in-EM/delegate-expense-user-tasks).
```

---

## 4. Writing procedures

For edge cases, see [Writing step-by-step instructions](https://learn.microsoft.com/en-us/style-guide/procedures-instructions/writing-step-by-step-instructions) (Microsoft article).

| Rule | Do | Do not |
|---|---|---|
| Step list form | Number every step list. | Do not use bullets for multi-step procedures. |
| Step count | Limit a procedure to nine steps. If the task needs more, split it into consecutive procedures, each with its own `To [verb] [object]` heading. | Do not write a procedure of ten or more steps. |
| One step only | Write a single bullet. | Do not write a numbered list of one item. |
| One action per step | Describe one action in each step. | Do not combine several actions with "and then". |
| Introductory sentence | Start with `To` + infinitive, end with a colon, and differ in wording from the heading. | Do not copy the heading text. |
| Location | Name where the reader is in the UI before the action: container, then element, then verb. | Do not give only the object ("Select the PSP agreement."). |
| Menu paths | Abbreviate simple sequences with right-angle brackets, a space before and after each bracket, brackets not bold. | Do not bold the brackets. Do not use brackets for folder-structure paths. |
| Starting at a page | Use the Search pattern (section 10). | Do not describe navigation in another phrasing. |

✅ `In the **Import Payments** dialog box, in the **PSP Agreement** field, select the PSP agreement you want to import payments for.`
❌ `Select the PSP agreement you want to import payments for.`

✅ `Click **Accounts** > **Other accounts** > **Add an account**.`
❌ `Click **Accounts** **>** **Other accounts** **>** **Add an account**.`

---

## 5. Formatting UI references

### 5.1 What gets bold

| Element | Format | ✅ Example | ❌ Example |
|---|---|---|---|
| Name of a page, list, card, dialog, FastTab, field, box, button, cue, action, menu item, or option | Bold the exact UI caption | `**Document Capture Setup**`, `**Posting Reconciliation Job Queue Setup**`, `**Expense Reminder Code**` | `Document Capture Setup` |
| The terms From and To when they name a UI element | Bold | `In the **From** field.` | `In the From field.` |
| Generic element-type words: FastTab, FactBox, document journal, document card, page, card, window, dialog box, dropdown menu, toolbar, action bar | Plain text | `on the **Posting** FastTab` | `on the **Posting FastTab**` |
| UI caption written in all caps in the UI | Sentence case, bold. Do not write in all caps. | `**Document categories**` | `**DOCUMENT CATEGORIES**` |
| Codes | Keep all caps and bold | `Click the **PURCHASE** code.`, `EMPL-RECON` | `Click the **Purchase** code.` |
| Keyboard keys | `<kbd>` tags, not bold | `<kbd>Enter</kbd>`, `<kbd>Ctrl</kbd>` | `**Enter**` |

<!-- CONFLICT: human guide says "use sentence case" for UI elements but its own examples (Document Capture Setup, Expense Reminder Code) are title case matching the UI; resolved as: reproduce the UI capitalization exactly, and convert to sentence style only when the UI caption is all caps — human review needed -->

When a UI element has no tooltip or an unclear tooltip, describe the element in the article and add an example.

### 5.2 Interaction verbs

| Situation | Verb | Example |
|---|---|---|
| Button, link, or single UI element with a mouse or trackpad (default) | click | `Click **OK**.` `Click **Apply**.` |
| Same, on a mobile device with touch or stylus (Continia Expense Mobile App steps) | tap | `Tap **Settings**.` `Tap **Notifications** to view updates.` |
| Pick from a list, menu, or group of options | select | `Select **Open in new tab**.` `Select a preset.` |
| Decide between alternatives | choose | `Choose your installation method.` |
| Type a value into a field or box | enter | `In the search box, enter ...` |
| Toggle | enable / disable | `To keep all applied filters, enable the **Pass all filters** toggle.` |
| Checkbox | select / clear | `Select the **[Name]** checkbox.` `Clear the **[Name]** checkbox.` |

Rules:

- Never use "toggle" as a verb. ✅ `Enable the **Pass all filters** toggle.` ❌ `Toggle **Pass all filters**.`
- Write "checkbox" as one word. Never write check, tick, uncheck, or deselect for checkboxes.
- Expense Management: the human guide names Expense Management as the exception to "click" because most of its users work in the mobile app. Use "tap" for Continia Expense Mobile App steps and "click" for desktop and Business Central steps.

<!-- CONFLICT: human guide states the "tap" exception for "Expense Management" as a whole product, without distinguishing mobile-app steps from Business Central desktop steps; resolved as tap for mobile-app steps only — human review needed -->

### 5.3 Prepositions for UI containers

| Container | Preposition | Example |
|---|---|---|
| FastTab | on | `on the **General** FastTab` |
| Page | on | `on the **[Name]** page` |
| Card | on | `on the **[Name]** card` |
| Action bar | on | `On the action bar, click ...` |
| Toolbar | on | `on the **Standard** toolbar` |
| Tab, taskbar, ruler, desktop, network, hardware platform, the Web | on | `on the **Stop position** tab` |
| Window | in | `In the **[Name]** window` |
| Dialog box | in | `in the **Save As** dialog box` |
| Field or box that takes data | in | `In the **Deployment script name** box, enter a name for this script.` |
| Dropdown menu | in | `in the **[Name]** dropdown menu` |
| Action menu | in | `in the **[Name]** action menu` |
| FactBox, FactBox pane | in | `in the **[Name]** FactBox` |
| Cue, cue group, action tiles | in | `in the **[Name]** cue group` |

<!-- CONFLICT: human guide says "on" goes with menus, but its element table assigns "in" to the action menu and the standard phrases use "in the dropdown menu"; resolved by the specific rows above (action menu and dropdown menu use "in") — human review needed -->

<!-- CONFLICT: human guide's procedure example writes "On the Import Payments dialog" but its in/on rule and standard phrases place dialogs and windows under "in"; resolved as "in the [Name] dialog box" — human review needed -->

### 5.4 Business Central element names

Spell and case these names exactly as shown.

| Name | Definition | Preposition | Microsoft reference |
|---|---|---|---|
| FastTab | A section on a task page that collapses and expands. | on | https://docs.microsoft.com/en-us/dynamics365/business-central/dev-itpro/developer/devenv-arranging-fields-on-fasttab |
| FactBox pane | The section that appears when users click the i at the top right corner of a page. | in | — |
| FactBox | An individual element in the FactBox pane with the grey background color. | in | https://docs.microsoft.com/en-us/dynamics365/business-central/dev-itpro/developer/devenv-adding-a-factbox-to-page |
| Cue / Cue group / Action tiles | The elements on the Role Center page. | in | https://docs.microsoft.com/en-us/dynamics365/business-central/dev-itpro/developer/devenv-cues-action-tiles |
| action bar | The section directly below the page or card title, where the action menus are. | on | https://docs.microsoft.com/en-us/dynamics365/business-central/dev-itpro/developer/devenv-actions-overview |
| action menu | An individual menu within the action bar. | in | — |

### 5.5 Icons

Insert icons inline with these codes:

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

Parenthesis rule:

- Put the icon in parentheses when the icon is not the direct object of the instruction. ✅ `Search (<i class="fa-magnifying-glass">:magnifying-glass:</i>) for and select **Continia Solution Management**.`
- Do not use parentheses when the instruction acts on the icon directly. ✅ `Click <i class="fa-ellipsis-vertical">:ellipsis-vertical:</i> > **Edit** to open the template card.`

---

## 6. Callouts

### 6.1 Type selection and syntax

| Type | Syntax style | Color (light/dark) | Use when |
|---|---|---|---|
| Info (also called Note) | `info` | Purple | The information is something users must take into account, even when skimming. |
| Important (also called Danger) | `danger` | Blue | The information is crucial for users to succeed. |
| Warning | `warning` | Yellow | The content is critical and demands immediate attention because of potential risks. |
| Success (also called Tip) | `success` | Green | The information is optional and helps the user be more successful. |

**Example:**

````markdown
{% hint style="info" %}
Text of the callout.
{% endhint %}
````

Replace `info` with `danger`, `warning`, or `success` for the other types. Write callouts only with `{% hint %}`.

<!-- CONFLICT: the human guide's translation section lists GitHub-style callout keywords ([!NOTE], [!TIP], [!IMPORTANT], [!WARNING]) while the callout section defines {% hint %}; resolved as {% hint %} only — human review needed -->

### 6.2 Rules

- Use a callout only when the content matches a trigger in the table above. Do not use callouts for ordinary information.
- Do not place two callouts of the same type next to each other. Adjacent callouts must differ in type.
- Do not put tables, procedures, bullet lists, or images inside a callout. Place them outside, next to it.
- Inside an ordered or unordered list, put an empty line between the list item and the callout, and indent the callout to the start of the list item's text. Wrong indentation breaks the numbering.
- When stacking two callouts, put an empty line between the end of the first and the start of the second.

**Example:**

````markdown
1. First step.
2.  Second step.

    {% hint style="info" %}
    Callout text.
    {% endhint %}
3. Third step.
````

<!-- CONFLICT: human guide says ordered lists inside an unordered list in a callout "don't work", but its own live example then shows that case working ("It didn't use to work, but now it does"); resolved by the stricter rule that callouts hold no lists at all — human review needed -->

---

## 7. Links and cross-references

### 7.1 Link form decision table

| Target | Form | Suffix after the link | Example |
|---|---|---|---|
| Another Continia Docs article | `[Article title](file-name.md)` | none | `[Basic concepts in Document Capture](basic-concepts-in-document-capture.md)` |
| A heading in the same article | `[Text](#anchor-of-heading)` | none | `[Create a custom template](#to-create-a-custom-statement-description-template)` |
| Microsoft article | `[Title](https://learn.microsoft.com/...)` | ` (Microsoft article)` | `[Keyboard shortcuts](https://learn.microsoft.com/en-us/dynamics365/business-central/keyboard-shortcuts) (Microsoft article)` |
| PDF | `[Document name](URL)` | ` (PDF)` | `For more information, see [name of the document] (PDF).` |
| GitBook documentation | `[Title](URL)` | ` (GitBook Docs)` | `[Reusable content](https://gitbook.com/docs/creating-content/reusable-content) (GitBook Docs)` |
| Continia Learn lesson or module | In-sentence descriptive link (section 3.4) | none | section 3.4 |
| Link consumed by Business Central, Learn, or Marketing | Permalink (7.4) | none | section 7.4 |

### 7.2 Rules

- Use descriptive link text. ✅ `For more information, see [Setting up payment approval].` ❌ `You can read more about this here.`
- Mark every link to a resource outside Continia Docs, or to a medium other than a webpage, with the suffix from the table.
- When a linked article exists, link to it instead of repeating its content.
- Put the lead-in before the instruction: `For more information, see [Article title].` Do not write `See [Article title] for more information.`
- Use either `For more information, see [Article title].` or `For more information, see the [Article title] article.` Use one form consistently within an article.
- When the same article title exists in several solutions, confirm the link points to the article of the correct solution.

### 7.3 Summary (table of contents) files

- Never link from a summary file to an article outside the summary file's parent folder.
- Write each entry's link text to match the target article's title. For an overview article, write the entry as `Overview`.
- Order entries by what fits the folder: country lists alphabetically; Getting Started entries in the order the reader performs the processes; any other folder in the order the reader needs the topics.

### 7.4 Permalinks

Syntax:

```
http://go.continia.com/docs/[language code]/[solution code]/linkid=[article ID]
```

- Write the language code as `en-us` for English.
- Write the article ID in lowercase (`cb-134`); the meta `id` is uppercase (`CB-134`).
- Solution codes are in the table in 1.3.
- Use permalinks when the link is for Business Central, Learn, or Marketing. Use relative `.md` links between Docs articles.

| Product | Permalink example |
|---|---|
| CB | http://go.continia.com/docs/en-us/cb/linkid=cb-134 |
| CM | http://go.continia.com/docs/en-us/cm/linkid=cm-1 |
| DC | http://go.continia.com/docs/en-us/dc/linkid=dc-38 |
| DO | http://go.continia.com/docs/en-us/do/linkid=do-58 |
| EM | http://go.continia.com/docs/en-us/em/linkid=em-38 |
| OPplus | http://go.continia.com/docs/en-us/copp/linkid=copp-501 |
| PM | http://go.continia.com/docs/en-us/pm/linkid=pm-38 |

---

## 8. Tables, lists, and footnotes

### 8.1 List form decision table

| Situation | Use | Example |
|---|---|---|
| Three or fewer items in running text | Comma-separated list. Two items: `A and B`. Three items: Oxford comma. | `Features include A, B, and C.` |
| Steps that must be taken in a specific order | Ordered list | `1. Search (...) for and select **Document Categories**.` `2. Click the **PURCHASE** code.` |
| Four or five non-sequential items (actions, features, options) | Unordered list | `* **Show File** - opens the related document using your default application associated with the file type.` |
| More than five items, or items that need comparing | Table (common in reference articles) | Reference overviews, configuration options, UI actions |

<!-- CONFLICT: human guide says "use tables when the number of items in an unordered list is four or greater" (Tables section) but its decision table says tables are for "more than five items" (Lists table); resolved as table above five items — human review needed -->

### 8.2 List formatting

- Write an unordered item that has a term and a description as `**Term** - description.` with a spaced hyphen. This is the only permitted hyphen-as-dash use.
- Punctuate list items that are full sentences. Do not punctuate list items that are phrases.
- Punctuate every item in a list the same way: if one item ends with punctuation, all do. Do not mix sentences and phrases in one list; rewrite the items to match.
- Use an Oxford comma in short, non-bulleted lists of three or more items.

✅ `raindrops on roses, whiskers on kittens, and bright copper kettles`
❌ `raindrops on roses, whiskers on kittens and bright copper kettles`

### 8.3 Footnotes in tables

- Use footnotes only in tables and lists, to add information without cluttering the table.
- Do not use native GitBook footnotes. Write the HTML form below.
- Put the footnote block directly below the list or table that carries the footnote links.
- Write the footnote `div` inside an `html` code block and close the `div`. An unclosed `div` breaks the article.

**Example:**

````markdown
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

### 8.4 HTML wrappers for complex tables

- For complex tables with filters, put each block-level HTML tag in its own `html` code block. Write the opening tag, then the non-HTML content, then the closing tag.
- Keep inline HTML (`<i>`, `<kbd>`, `<sup>`) inline; do not fence it.

**Example:**

````markdown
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

---

## 9. Vocabulary, grammar, and phrasing

### 9.1 Voice and tone

| Rule | Do | Do not |
|---|---|---|
| Language | Write US English. Settle spelling questions with Merriam-Webster (https://www.merriam-webster.com/). | Do not use British spellings. |
| Voice | Use active voice. Exception: passive when the actor is unknown or irrelevant ("Three new fields have been added ..."). | Do not hide the actor when it matters. |
| Person | Address the reader as "you". | Do not use "we". |
| Terminology | Use one term for one concept, consistently. Align with Microsoft Business Central terminology. Where Microsoft and this guide disagree, follow this guide. | Do not use synonyms for the same concept. |
| Tense | Use the present tense. ✅ `When enabled, Continia automatically assigns ...` | Do not use "will" or "would". ❌ `When enabled, Continia will automatically assign ...` |
| Pronouns | Repeat the noun. ✅ `By connecting your data to the correct emission type, you can enrich your data` | Do not replace the noun with "it". ❌ `... you can enrich it` |
| Exclamation marks | None. | Do not write `!` in prose. |
| Adverbs | Delete them. | Do not use easily, just, quickly, simply, and similar adverbs. |
| Redundant words | Write the short form (table below). | See the table. |
| Conditional lead-ins | Put the lead-in before the instruction. ✅ `For more information, see Software lifecycle policy.` | ❌ `See Software lifecycle policy for more information.` |
| Plurals | Write the plural or use "one or more". ✅ `Your Continia solutions`; `To add one or more rows or columns to a table` | Do not write `(s)`. ❌ `Your Continia solution(s)` |
| Proper nouns | Write proper nouns in title case. | — |
| Latin abbreviations | Write "for example" and "that is". If an abbreviation is unavoidable, follow e.g. and i.e. with a colon, not a comma. | Do not write `e.g.,` or `i.e.,`. |
| Dashes | Do not use em dashes (—). If a dash is needed, use an en dash (–). Prefer restructuring the sentence over using a dash. | — |

Redundant words:

| ❌ Do not write | ✅ Write |
|---|---|
| in order to configure | to configure |
| whether or not | whether |
| you can select | select |
| create new | create |
| specify exactly | specify |
| add additional | add |
| and then | Use a separate numbered step. |

### 9.2 Contractions

Use the valid contractions. Do not use the invalid ones. Do not use any other contraction ending in `'d` (for example, he'd, we'd, I'd). Other contractions are permitted.

| Valid (use) | Invalid (do not use) |
|---|---|
| You'll | There'd |
| Won't | They'd |
| It's | You'd |
| Can't | It'd |
| It'll | Ain't |
| You're | |
| That's | |
| Aren't | |
| Hasn't | |
| Doesn't | |
| Haven't | |
| Don't | |

### 9.3 Dates and numbers

**Dates.**

- Write dates in running text in American format: month day, year. ✅ `July 4, 1776` ❌ `4 July 1776`
- Exception: the meta `date` field uses `dd-mm-yyyy`.

<!-- GAP: the human guide's goals name "3 PM vs. 15:00" as a case needing a standard but states no rule; no time format is defined here -->

**Numbers.**

| Situation | Rule | ✅ | ❌ |
|---|---|---|---|
| Whole numbers zero through ten | Spell out | non-zero possibility; three options | 3 options |
| 11 or greater | Numerals | 12 days of Christmas | twelve days of Christmas |
| A list in which one item needs a numeral | Numerals for every item in the list | 9 ladies dancing, 10 lords a-leaping, 11 pipers piping | nine ladies dancing, 10 lords a-leaping, 11 pipers piping |
| Two numbers that refer to different things appear together | One numeral, the other spelled out, regardless of the general rule | six 80-liter tanks | 6 80-liter tanks |
| Start of a sentence | Never start with a numeral; spell it out or reword | `The deadline is in 12 days.` | `12 days remain.` |

For further number cases, see [Numbers](https://learn.microsoft.com/en-us/style-guide/numbers) (Microsoft article).

### 9.4 Solution and module names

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
| Module | Continia Payment Approval | Payment Approval | — |

Rules:

- Write the complete name on the first mention in the body of the article. Titles, metadata titles, and metadata descriptions are exempt from this rule (see 1.1).
- Use the 2nd-mention form from the second mention on.
- Exception: always write Continia Banking and Continia Finance in full.
- Use abbreviations only in table cells. Do not use them in running text, headings, titles, or metadata.
- Never alter a solution name.
- Write environment words (cloud, online, on-premises) in sentence case.
- In this guide, "CDN" in the table is Continia Delivery Network; "CDN" in section 11 is the content delivery network for images.

### 9.5 Referring to versions of Continia solutions

| Mention | Pattern | Example |
|---|---|---|
| 1st | `Continia [Solution] [year] R[n] (v[BC version])` | Continia Document Capture 2025 R2 (v27) |
| 2nd | `[Solution] [year] R[n]` | Document Capture 2025 R2 |
| 2nd, service pack | `[Solution] [year] R[n] Service Pack [n]` | Document Capture 2025 R1 Service Pack 2 |
| 2nd, hotfix | `[Solution] [year] R[n] Service Pack [n], hotfix [n]` | Document Capture 2025 R1 Service Pack 2, hotfix 3 |

### 9.6 Business Central and NAV

- Document the latest Business Central version. Write "Business Central", not NAV and not "Business Central/NAV".
- Exception: write NAV when the content applies only to a NAV installation (for example, updating an old version).

| 1st mention | 2nd mention | Abbreviation |
|---|---|---|
| Microsoft Dynamics 365 Business Central | Business Central | BC |
| Microsoft Dynamics NAV | Dynamics NAV | NAV |

Version names:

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

<!-- GAP: the human guide's version table ends at BC17; later Business Central versions are not listed -->

### 9.7 Continia Expense Mobile App and Peppol

- Name the mobile app for Expense Users "Continia Expense Mobile App". Always write every word in title case.
- After the first mention on a page or article, write "Expense Mobile App". Drop "Continia" only; never drop "Mobile", because the name would be confused with the EM app for Business Central.
- Write Peppol, not PEPPOL, when referring to the delivery network.
- Write the network name as Peppol eDelivery Network. Write Peppol standards like this: Peppol BIS3.

### 9.8 Fixed spellings and terms

| Term | Write | Do not write | Notes |
|---|---|---|---|
| e-prefixed terms | eBilling, eDocument, eInvoicing, eOrder | e-Billing, E-Invoicing | Lowercase "e", then an uppercase letter, no hyphen |
| email | email | e-mail | |
| ID | ID | id, Id | |
| once | when, after | once (as a synonym of "when" or "after") | ✅ `After you save the document, the status changes.` ❌ `Once you save ...` |
| on premises / on-premises | `on premises` as an adverb; `on-premises` as an adjective; always `on-premises` in titles and headings | — | ✅ `Business Central on premises`; `If you choose on-premises OCR` |
| postal code | postal code | postcode, post code | |
| into / in to | `import into`; `log in to` | `log into` | One imports from somewhere and into somewhere else. One logs in to something. |
| website | website | web site | Merriam-Webster form |
| checkbox | checkbox | check box | |

---

## 10. Sentence-pattern library

Copy these patterns verbatim and fill the bracketed slots.

| Purpose | Pattern |
|---|---|
| Link to an article | `For more information, see [Article title].` or `For more information, see the [article name] article.` |
| Link to a Microsoft article | `For more information, see [Article title](URL) (Microsoft article).` |
| Link to a PDF | `For more information, see [Document name](URL) (PDF).` |
| Link to a Learn lesson | `For more information on this, including a practical scenario, see the [Continia Learn](https://learn.continia.com/) unit on [lesson name](URL).` |
| Link to a released feature's article | `To learn more about the [Feature name] feature, see [Article title].` |
| Introduce a table | `The following table describes [subject].` |
| Introduce a procedure | `To [verb] [object]:` |
| Open a page by Search | `Search (<i class="fa-magnifying-glass">:magnifying-glass:</i>) for and select **[Page or list name]**.` |
| Menu path | `Click **[A]** > **[B]** > **[C]**.` |
| Action bar | `On the action bar, click **[UI element]** > **[another UI element]**.` |
| Window | `In the **[UI element]** window, ...` |
| FastTab | `On the **[UI element]** FastTab, ...` |
| Page | `On the **[UI element]** page, ...` |
| Card | `On the **[UI element]** card, ...` |
| Dialog box | `In the **[UI element]** dialog box, ...` |
| Dropdown menu | `In the **[UI element]** dropdown menu, ...` |
| Field with data entry | `In the **[Field name]** field, enter [value].` |
| Icon menu | `Click <i class="fa-ellipsis-vertical">:ellipsis-vertical:</i> > **[Action]**.` |
| Toggle | `To [goal], enable the **[Toggle name]** toggle.` |
| Checkbox | `Select the **[Name]** checkbox.` / `Clear the **[Name]** checkbox.` |
| Key press | `Press <kbd>[Key]</kbd>.` |
| Example lead-in | `For example, [specific case].` |

---

## 11. Images, media, files, and template variables

### 11.1 Images

| Rule | Do | Do not |
|---|---|---|
| Necessity | Add a screenshot only when the article cannot be understood without it. Screenshots reduce maintainability. | Do not add decorative screenshots. |
| Role | Let the image support the text. | Do not use an image to replace text. |
| Format | Use PNG. | Do not use JPG for screenshots. |
| Alt text | Always write alt text. | Do not omit it. |
| Filename | Use hyphens between words and end with a `yyyymmdd` timestamp. ✅ `Sales-orders-outstanding-orders-20230601.png` | Do not use spaces or omit the timestamp. |
| URL | Use the exact filename case as on the CDN. ✅ `https://xaznkhxfsb.cloudimg.io/Docs/Moon.jpg` | ❌ `https://xaznkhxfsb.cloudimg.io/Docs/Moon.JPG`, ❌ `https://xaznkhxfsb.cloudimg.io/docs/moon.jpg` |
| URL suffix | Remove everything after the file extension. ✅ `https://xaznkhxfsb.cloudimg.io/Docs/EN-US/DO/Scenario%20flow%20diagram.png` | ❌ `...diagram.png?vh=ae4f3d` |

Markdown form (alt text, no self-link):

```markdown
![The Moon](https://xaznkhxfsb.cloudimg.io/Docs/Moon.jpg)
```

HTML form (use only when the image must link to itself):

```html
<figure><img src="https://xaznkhxfsb.cloudimg.io/Docs/Moon.jpg" alt="Also the Moon."><figcaption></figcaption></figure>
```

### 11.2 StoryLane walkthroughs

StoryLane walkthroughs are interactive demos, not walkthrough articles.

```
{% StoryLaneEmbed url="https://app.storylane.io/share/y7ufk2sr2lfl" %}
```

### 11.3 Videos

- Write videos with `{% embed url="..." %}`.
- Remove the URL suffix: keep the `?h=[hash]` parameter and delete everything after it (from the first `&`).

✅
```
{% embed url="https://player.vimeo.com/video/865548640?h=e083c6692e" %}
```
❌ `...?h=762ac8ea2a&badge=0&autopause=0&player_id=0&app_id=58479`

<!-- CONFLICT: the human guide's embed example keeps the "&badge=0&autopause=0..." suffix while the rule beside it says to remove everything after the file extension; resolved by following the rule and cleaning the example — human review needed -->

### 11.4 Files

Add a downloadable file with a link at the bottom of the article:

```markdown
{% file src="../assets/[your_file].[your_file_extension]" %}
```

### 11.5 Reusable content and variables

- Name reusable-content files in lowercase with hyphens instead of spaces.
- Point to a reusable-content file with a relative path ending in `/.gitbook/includes/[name-of-include]`. Write one `../` for each subfolder between the language folder and the article. Example: an article three subfolders below the language folder needs three `../`.
- Inside the text of a reusable-content file, write every heading one level lower than intended (intended h2 becomes h3). This is a workaround for a GitBook bug.
- When reusable content uses a variable, define the variable in a `vars` block above the filename h1.

```yaml
---
vars:
  product_title: Document Output
---
```

<!-- GAP: the human guide's "To add reusable content in Typora" section announces an include syntax but omits the example; the only include syntax visible in the guide is the translation-section example {{include "standard-codes-and-units-of-measure" "eDocuments"}}; confirm the include syntax before writing one -->

<!-- GAP: the human guide gives no syntax for referencing a defined variable in the article body (the "To add a variable on GitBook" section is an unfilled placeholder) -->
