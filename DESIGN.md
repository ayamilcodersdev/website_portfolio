# Ayamil Coders portfolio redesign

## Scope and starting point

The archive supplied one public portfolio interface, 52 demo URLs in four categories, and 21 planned categories. The separate demo websites are hosted outside this repository. The supplied test files were empty.

In the original 1,360 × 950 view, the top bar, introduction, illustration, disclosure and second heading pushed all project tiles below the fold. Numbered blocks offered little help when comparing projects. Each tile repeated a category count and two similarly prominent links. The category selector hid the available choices. A failed search left a short status message with little guidance.

The new page brings the first covers into the initial desktop view. The project name and cover open details, while the Live link opens the demo directly. The viewer includes the category gallery, source description, affiliation disclosure and copy-link action. The About section keeps the collection-wide disclosure visible on the page. Artwork illustrates the brief for each project. See [artwork and photo sources](ARTWORK.md).

## Research and decisions

| Source reviewed | Observation and application |
| --- | --- |
| [Awwwards portfolio gallery](https://www.awwwards.com/websites/portfolio/) | Memorable entries pair one clear visual subject with a confident headline. An original ribbed loop gives Ayamil Coders a signature form. A compressed still with subtle pointer response keeps it lightweight. |
| [Framer Gallery](https://www.framer.com/gallery/) | Industry categories and consistent preview proportions make very different websites easy to compare. Four visible filters fit the collection here. |
| [Behance interaction design](https://www.pinterest.com/behance/interaction-design/) and [graphic design](https://www.pinterest.com/behance/graphic-design/) on Pinterest | Repeated shapes and controlled art direction can unify different media. The covers use a shared frame, with condensed lettering for sport, serif type for property and education, and a distinct green palette for pharmacies. |
| [Dribbble UI and UX inspiration on Pinterest](https://www.pinterest.com/dribbble/uiux-inspiration/) | Small controls work best when the selection stands out. The active category and view use blue fills. Each toggle exposes its state to assistive technology. |
| [Awwwards on Pinterest](https://www.pinterest.com/awwwards/) | Studying board-sized images informed the decision to keep cover lettering short and repeat full names in accessible text below. |
| [Linear](https://linear.app/) and [Stripe](https://stripe.com/) | Linear’s compact navigation informed the view switch and search shortcut. Stripe’s pairing of clear type with distinctive artwork informed the balance of the introduction. |

Direct requests to Behance and Dribbble did not return usable gallery pages. The review used the collections those services curate on Pinterest. No reference artwork was reused.

## Design system

The AC mark in the header, footer and browser tab is an SVG redrawn from the supplied reference. It preserves the three white arcs, solid A, outlined C and blue rounded square. The approximation keeps the corners transparent at small sizes. The sculpture was rendered again in blue with the original 3D geometry and studio lighting.

The interface uses cool white for the canvas, dark navy for reading and a saturated blue for actions, active controls and the title accent. Individual covers keep their category art direction. Controls expose their state programmatically, and saved bookmarks also change from an outline to a solid shape. Fonts and artwork are hosted locally.

| Use | Color | Contrast on #FBFCFF |
| --- | --- | --- |
| Primary type | #10192B | 17.1 to 1 |
| Introductory copy | #465671 | 7.2 to 1 |
| Secondary type | #55647B | 5.9 to 1 |
| Search placeholder | #5B6980 | 5.4 to 1 |
| Focus outline | #0C4CC4 | 7.2 to 1 |
| Primary actions | #0758DF | 5.9 to 1 |

DM Sans carries interface text. Newsreader and Anton are reserved for editorial artwork. Grid layouts change from three columns to two at 1,000 CSS pixels and to one at 600. On smaller screens, search precedes the wrapped filters and the project viewer stacks vertically. At the narrowest widths, the list prioritizes names and actions.

## Usability findings and changes

| Finding | Change | How to check |
| --- | --- | --- |
| People had to hover to discover the save control. | The bookmark stays visible on each card and in the list. | Save a project, reload and open Saved. |
| The external arrow looked like the details control. | The arrow now has a visible Live label. | Use a title to read the details. Use Live to open the demo in a new tab. |
| Alsharif returned no results for Al-Sharif. | Search also checks a compact spelling of the project name. | Compare Alsharif and Al-Sharif. |
| Project changes did not update the address bar. | The viewer adds a history entry. Previous and next update that entry. | Search for gym, open one result, advance and use browser Back. The search remains active. Forward reopens the viewer. |
| Saved still showed the label All projects. | Saved has its own label, count, empty state and filter reset. | Filter Saved to zero results and select Show all saved. |
| Switching collections lost the previous query. | The page remembers the portfolio search, category and number loaded while visiting Saved. | Return using Portfolio. |
| Removing the last saved item in the viewer could leave focus on the page body. | Focus returns to an available project or the empty-state button. | Remove the last item, close details and use the keyboard. |
| Filters were a long scroll away. A floating shortcut could overlap a bookmark. | Larger screens keep the toolbar at the top. Compact screens show a single row with context and a return link after scrolling. | Scroll several projects down, return to filters and change category. |
| The mobile project viewer could require repeated scrolling to reach navigation. | The close control and pager stay within reach on small screens. | Open a long title, scroll and advance. |
| A failed clipboard request interrupted browsing. | A selectable address appears inside the dialog. | Disable clipboard access and use Copy project link. |

## Verification

- Swept 34 viewport widths from 320 to 2,560 CSS pixels in both Chromium and Firefox. Checked the grid and list at each width for overlap between the title, bookmark and live link, and for clipped covers. Observed no horizontal page overflow. Reviewed desktop, tablet, narrow phone, touch, full gallery, viewer and list captures.
- Checked all 52 project details against their titles and both destinations. All 52 live demo URLs and four category URLs returned HTTP 200 during the check. This establishes reachability only. The external sites have their own content and release cycles.
- Exercised every category, combined search, no results, reset, pagination through all 52 items, both views, bookmarking and removal, browser reload, deep links, clipboard, Escape and arrow keys. Tested touch input, missing cover artwork, reduced motion and browsing with JavaScript disabled.
- Axe-core reported no violations in the tested grid, project viewer, empty search, empty saved collection and compact list states under the selected WCAG A/AA and best-practice rules. This automated check does not establish full accessibility conformance. Physical devices, Safari and screen-reader usability were not tested.
- Corrected a clipped search field, a missing heading level, an active-view hover contrast issue, hidden list bookmarks and a press-state transform that interfered with cover clicks. Reran the interaction checks after corrections.
- WebP covers load lazily beyond the first row. The hero render is approximately 248 KiB. The site requires no runtime framework, third-party font request, analytics, account or database. Bookmarks and view preferences are local to the browser.
