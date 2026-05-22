# Messy Room Cleaning Game

A drag-and-drop browser game where players sort scattered objects from a messy room
into the correct storage zones (toy box, bookshelf, laundry, shoe rack, trash, bed).

## Files

- `public/index.html` – page layout (room + zones + HUD + win overlay)
- `public/style.css` – styling and animations
- `public/script.js` – item scattering, drag-and-drop, scoring, timer
- `Dockerfile` – nginx-alpine container that serves the static files
- `nginx.conf` – nginx site config with gzip and asset caching
- `docker-compose.yml` – maps host port 8080 to the container's port 80

Object images are loaded from the Twemoji CDN (real SVG image files served by
jsdelivr), so the container itself stays small and image-free.

## Run locally without Docker

Open `public/index.html` directly in a browser, or serve the folder:

```bash
cd public && python3 -m http.server 8080
```

Then visit http://localhost:8080.

## Build and run the container

```bash
docker build -t messy-room-game .
docker run --rm -p 8080:80 messy-room-game
```

Or with compose:

```bash
docker compose up --build
```

Then open http://localhost:8080.

## Gameplay

- Items spawn at random rotations and positions in the room.
- Drag any item onto a zone:
  - Correct zone → item disappears, +10 points, green flash.
  - Wrong zone → item bounces back, –2 points, red shake.
- Clear all items to win. A time bonus is added on victory.
- "Reset" or "Play Again" reshuffles the items.
