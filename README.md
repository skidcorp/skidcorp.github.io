not done right now. wip


# skidcorp.github.io

[Astro](https://astro.build) site, deployed to <https://skidcorp.github.io> by
GitHub Actions on every push to `main` (see `.github/workflows/deploy.yml`).

The home page lists the org's public repositories. Each one links to its own page under
`/projects/`, which shows the repository's README and a button to GitHub. All of it is fetched from the GitHub
API at build time and refreshed by a daily rebuild; to refresh it sooner, run the
workflow manually from the Actions tab.

The design follows [`Glass.md`](Glass.md). Its theme lives in `src/styles/global.css`;
change `--hue` there to change the accent color.

## Commands

| Command           | Action                                      |
| :---------------- | :------------------------------------------ |
| `npm install`     | Installs dependencies                       |
| `npm run dev`     | Starts local dev server at `localhost:4321` |
| `npm run build`   | Builds the production site to `./dist/`     |
| `npm run preview` | Previews the build locally                  |
