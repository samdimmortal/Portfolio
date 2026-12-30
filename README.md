# Portfolio

Portfolio site for Sameer Mishra. Plain HTML, hosted on GitHub Pages at
https://samdimmortal.github.io/Portfolio/

## Structure

- `index.html`, `work.html`, `about.html`, `process.html`, `leadership.html`: main pages
- `case-studies/`: one page per project
- `404.html`: shown for missing pages
- `assets/`: compiled CSS, shared script, images

## Editing

Text and links can be edited straight in the HTML. If you add or change Tailwind
classes, rebuild the stylesheet and commit the result:

```bash
npm install
npm run build
```

## Hosting

In the repository settings, open **Pages**, choose **Deploy from a branch**, then
pick `main` and `/ (root)`. Every push to `main` republishes the site.
