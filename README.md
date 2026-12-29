# Hasten Nations website

Plain web pages. Nothing to install and nothing to build. Change a file, save it, and the site changes.

## Where things are

| To change | Open |
|---|---|
| The menu | `includes/header.html` |
| The footer | `includes/footer.html` |
| The giving invitation, everywhere | `includes/cta-give.html` |
| The Mission Team invitation, everywhere | `includes/cta-mission-team.html` |
| The "stay in touch" invitation, everywhere | `includes/cta-connect.html` |
| The end of every story | `includes/story-footer.html` |
| Colors, fonts, sizes and spacing | `assets/css/tokens.css` |
| The list of stories | `data/stories.json` |
| Events | `data/events.json` |
| A page's own words | that page's folder, for example `about/index.html` |

## The mission statement

Always use it word for word, capitals included:

> HASTEN the love, hope, and faith of Jesus Christ to the suffering, lost, and unreached NATIONS.

It appears in `index.html` (under the headline and in two description lines near the top), `about/index.html` and `includes/footer.html`.

## See it on your computer

Opening a page by double-clicking will not load the shared menu and footer. Use a small local server instead:

1. Open Terminal.
2. Type `cd `, drag this folder into the window, and press Return.
3. Type `python3 -m http.server 4173` and press Return.
4. Visit `http://localhost:4173/` in your browser.

Press Control and C in Terminal to stop it.

## Add a text story

1. Make a folder in `stories/` with a short name. Use small letters, numbers and dashes only, like `river-baptism`.
2. Copy `_templates/story-text.html` into it and rename the copy `index.html`.
3. Put your photo in `assets/img/`. About 1600 pixels wide is plenty.
4. Open `index.html` and replace everything in CAPITALS. Delete the line marked DELETE THIS LINE.
5. Open `data/stories.json`. Copy one story block, paste it at the top of the list and change it:

```json
{
  "slug": "river-baptism",
  "type": "text",
  "title": "The title",
  "summary": "One sentence.",
  "date": "2099-01-31",
  "topic": "The nations",
  "image": "assets/img/river.jpg",
  "alt": "What the photo shows"
},
```

`slug` must match the folder name exactly. Put a comma between blocks and none after the last one. The home page and Stories page pick it up by themselves, newest first.

No photo? Set `"image": ""` and add `"cover": "Big word"`. The card becomes a green poster.

6. Add the new address to `sitemap.xml` so search engines find it.

## Add a video story

Follow the same steps with `_templates/story-video.html`. In `data/stories.json`, use `"type": "video"` and add `"youtube": "VIDEO-ID"`. The video ID is the 11 characters after `v=` in the YouTube address. Leave `"image": ""` to use the YouTube picture.

## Add an event

Open `_templates/events-example.json`, copy the event block and paste it between the square brackets in `data/events.json`. Change the words and date. When an event has passed, it hides itself. When there are none, the page shows an invitation instead.

## Link to a Planning Center form or giving page

Add `data-open-in-church-center-modal="true"` to the link and it opens in a pop-up:

`<a class="button" href="https://hasten.churchcenter.com/people/forms/570973" data-open-in-church-center-modal="true">Stay in touch</a>`

Every page already loads Planning Center's script. Event links from `data/events.json` get the tag by themselves. On phones, Planning Center opens a new tab instead of a pop-up; that is its own design.

## Change the look

Open `assets/css/tokens.css`. For example, change `--green` once and every green thing on the site changes (`--brown`, `--clay` and `--sand` are the earth tones). The bold green block on `404.html` has its own colors inside that file, because that page has to work anywhere.

- `--grain-strength` controls how grainy the photos are. `0` turns it off.
- `--film-color` controls the faded film look.

## Change a photo

Put the new picture in `assets/img/` and change the `src` on the page. From the home page that is `assets/img/photo.jpg`. One folder down it is `../assets/img/photo.jpg`. Inside a story it is `../../assets/img/photo.jpg`. Always describe the photo in `alt`.

Many photos currently load from hastennations.com and hstn.tv. Before moving either address to this site, copy those photos into `assets/img/` and update the links, or they will stop working.

Before adding a photo of people, be sure they are glad to be in it.

## Graphics

The drawings live in `assets/graphics/`.

| Drawing | Where it shows |
|---|---|
| `surrender.svg`, `serve.svg`, `seek.svg`, `send.svg` | The four prints on `index.html` and `mission-team/index.html` |
| `ridge-divider.svg` | Above the footer, in `includes/footer.html` |
| `sent-from-houston.svg` | "Can't go yourself?" on `mission-team/index.html` |
| `gather.svg` | `events/index.html`, only while there are no events coming up |
| `share-card.svg` | The original of the share card below |

The four emblems and the ridge are pasted into the pages so they can use the site's colors. If you change one of those files, paste the new drawing into the pages listed too.

## The picture people see when a link is shared

The standard card is `assets/images/share-card.png`, 1200 by 630 pixels. Each page names it near the top, in the line with `og:image`. That line needs a full web address, and it is written for `https://hastennations.com/`.

If the site's final address is different, search every file for `https://hastennations.com/` and change it in the `og:image`, `og:url` and `canonical` lines, in the search engine block, and in `sitemap.xml` and `robots.txt`. Leave addresses with `/wp-content/` alone, because those are photos on the current site. Shared links show the card only after the site is online at that address.

## How shared pieces work

A page asks for a shared piece like this:

```html
<csi-include src="includes/footer.html"></csi-include>
```

`data-root` at the top of each page says how many folders down it is: `./` for the home page, `../` for a page like `about/`, and `../../` for a story. Inside shared pieces, write `{{root}}` before links to this site, like `{{root}}give/`.

To make a new shared piece, save an HTML file in `includes/` and ask for it the same way.

## Put it online with GitHub Pages

1. Upload everything in this folder, including `.nojekyll`, to [the website repository](https://github.com/dustanstanley/hastennations.com).
2. In the repository, open Settings, then Pages.
3. Under Source, choose Deploy from a branch. Pick `main` and `/ (root)`, then Save.
4. GitHub shows the site's address after a minute or two.

After that, every change you upload goes live by itself. To use your own domain, add it on the same Pages screen when you are ready.
