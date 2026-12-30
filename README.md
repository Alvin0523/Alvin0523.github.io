# Wong Wei Ming’s robotics portfolio

**Live site: [alvin0523.github.io](https://alvin0523.github.io)**

An Astro site about embodied AI, robot learning and autonomous systems. The homepage introduces Wei Ming and highlights selected robots. Individual project pages contain the technical write-ups, simulations and recordings.

## Structure

- `web/`: the Astro site
- `resume/`: the master résumé (`master.qmd`) and its PDF
- `tools/`: scripts that prepare the demo data

## Run locally

Use Node.js 24 and pnpm, or run `pixi run dev` from the repository root.

```sh
cd web
pnpm install --frozen-lockfile
pnpm dev
```

From `web/`, run `pnpm test` for the Node test suite, `pnpm build` for the static site and `pnpm preview` to serve the build. GitHub Pages builds `main` with Pixi. To check the production address locally, build with `SITE_URL=https://alvin0523.github.io BASE_PATH= pnpm build`. Use `url()` from `src/lib/url.ts` for internal links.

## Update the site

Paths below are relative to `web/`.

- Edit profile links in `src/site.ts` and Markdown collections in `src/content/`. The schemas in `src/content.config.ts` cover projects, experience, notes and publications. Research lists papers marked `visible`.
- Notes work without an API key. To include links to selected public Notion pages, set `NOTION_TOKEN` and comma-separated `NOTION_NOTE_IDS` at build time. Only page titles and public URLs are used. Keep tokens out of Git.
- To refresh the public CV, print `/cv/` to `public/Wei-Ming-CV.pdf` on A4 with 13 mm margins and browser headers off. The master résumé in `../resume/` is separate. Build it with `pixi run resume`.
- For the homepage carousel, add the model key to `featured` in `src/lib/chapters.ts`, provide the matching mesh and `public/scene/home-<model>.webp`, and check the framing in `src/lib/field.js`. Project start dates determine the display order.

## Robot gallery

The Three.js gallery at `/robots/` uses Anime.js for transitions. Add models and project slugs to `chapters`, then update `tour` in `src/lib/chapters.ts`. Add a poster in `public/scene/`, a loader and viewing angle in `src/lib/stage.js`, and picking coordinates in `src/lib/sceneLayout.js` for multi-robot scenes. Check the overview, timeline and fallback posters on a small screen.

The G1 inspector uses the original Unitree URDF and STL meshes. The Waveshare UGV Beast is a reference chassis. The OmniNxt transition follows recorded flight positions. PiPER replays a recorded demonstration. Other display movements are illustrative.

Check [model credits](web/public/models/SOURCES.txt), [demo sources](web/public/lab/SOURCES.txt) and [project images](web/public/projects/SOURCES.txt) for licenses, permissions and approximations. Display poses are for visualization only.

## Optional data preparation

The built site needs no Python backend. Task 1 plans inspection viewpoints in a Web Worker. Task 2 uses recorded checkpoint data. The Waffle demo simulates frontier selection on a grid.

To regenerate selected assets from local source files, run these commands from `web/` with Python, NumPy, SciPy, PyYAML, rosbags and DuckDB installed.

```sh
python ../tools/task2.py /path/to/mdp_ros/src/mdp_bringup/config/task2_routes.json.gz
python ../tools/flight.py /path/to/project1/bag
python ../tools/festival.py /path/to/piper_description.urdf /path/to/agx_arm_ros/ai_film/config/chess.yaml
python ../tools/episode.py /path/to/episode_000033.parquet
```

For the tracked chassis, run `python tools/waveshare.py /path/to/ugv_ws` from the repository root.
