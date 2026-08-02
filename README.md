# Mine Clone

A browser-based voxel game inspired by the **CrazyGames Mine Clone** Unity game. It uses React, Three.js and the original Mine Clone textures extracted from the Unity WebGL build.

## Architecture

- `frontend` – Vite + React + TypeScript + `@react-three/fiber` voxel engine (based on the open-source `StarKnightt/MineCraft` starter).
- `server` – Node/Express + `pg` REST API for saving/loading worlds to a local PostgreSQL database.

## Quick start (local)

1. Start PostgreSQL:

```bash
docker compose up -d
```

2. Install and start the backend:

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

3. Install and start the frontend (new terminal):

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Controls

- `WASD` – move
- `Space` – jump
- `Shift` – sneak
- `Left click` – break block
- `Right click` – place block
- `1-7` – hotbar slots
- `E` – inventory
- `F` – tasks
- `Esc` – game menu

## Save / Load

Use `Save World` in the pause menu to persist the current world, player position and tasks to Postgres. Use `Load World` to restore a saved world.

## Original assets

The textures in `public/textures/`, `public/ui/` and `public/entities/` were extracted from the original Mine Clone Unity WebGL build (`mineclone.data`) using `UnityPy`. They remain the property of the original game authors and are included here only for this personal clone project.

## License

The underlying voxel engine code is MIT licensed (see `LICENSE`). Original game assets belong to their respective owners.
