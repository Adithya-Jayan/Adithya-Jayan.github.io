# Adithya Jayan’s portfolio

[adithyajayan.in](https://adithyajayan.in/) is a Jekyll site. Use `bundle install` and `bundle exec jekyll serve` to preview it locally. Build with `bundle exec jekyll build`. Avoid editing generated files in `_site/`.

## Adding work

- Add academic project titles, descriptions and GitHub repository names to `_data/academic.yml`. Reference the same repository name in a résumé highlight with `repo` and `summary`.

- Copy `_projects/myrepertoire-app.md` to a new slug. Update its title, description, thumbnail, tags, website, GitHub link and Markdown body. The project index lists the collection automatically.
- Copy `_models/white-zinnia.md` for a model. Use a new filename, title, description, tags and Sketchfab ID. Set `thumbnail` to a preview image and optionally include `gumroad_url`. Sketchfab previews load automatically on the model index and detail pages. The model index reads the collection directly. The old models CSV is unused.
- Add artwork to `_data/art.csv`. Each row needs a unique title in `description`, descriptive alt text, thumbnail URL, full URL, medium tags and a caption. Use `mfp-image` for images and `mfp-iframe` for YouTube watch links. Tags include `2D`, `3D`, `Tutorial` and `Video`. Captions support trusted HTML links.
- The home selection in `index.html` is curated separately. Keep the first slide and its responsive image URLs synchronized with the carousel in `assets/js/script.js`.

## Site controls

Set the shared contact form URL in `_config.yml`. Instagram posts use the IDs and credits in `art.md`.

The shared layout loads `assets/css/portfolio.css`, `assets/js/script.js` and `assets/js/vines.js`. The theme choice persists in local storage. The vine state and artwork selection last for the current tab. Test a fresh session, reduced motion, keyboard navigation and a narrow phone layout before publishing.

The `Anirudh/` folder is an independent portfolio. Preserve it at the root and keep it separate from the collections.


On desktop, the bee appears after 400 px of scrolling on 1% of page loads. Preview it on a local server with `/?bee#About`. The override is ignored on the public site. The portrait uses two WebP sizes. Keep the original PNG for future exports.
