// ============================================================
// App — root component.  Renders the 3D Scene and all UI
// overlays: main menu, pause menu, inventory, tasks, HUD.
//
// Uses original assets extracted from the Mine Clone Unity build.
// ============================================================

import { useEffect, useState, useCallback, memo } from 'react';
import { Scene } from './components/Scene';
import { useStore } from './store/useStore';
import type { GameScreen } from './store/useStore';
import { BLOCK_TYPES } from './types';
import type { BlockType } from './types';
import { listWorlds, createWorld, getWorld } from './api';
import type { WorldMeta, WorldPayload } from './api';
import './index.css';

const BLOCK_ICON: Record<BlockType, string> = {
  grass: '/textures/grass_top.png',
  dirt: '/textures/dirt.png',
  stone: '/textures/stone.png',
  wood: '/textures/wood_side.png',
  glass: '/textures/glass.png',
  leaves: '/textures/leaves.png',
  sand: '/textures/sand.png',
};

// ---- HUD component ------------------------------------------

const HUD = memo(function HUD() {
  const activeBlockType = useStore((s) => s.activeBlockType);
  const setActiveBlockType = useStore((s) => s.setActiveBlockType);
  const health = useStore((s) => s.health);
  const hunger = useStore((s) => s.hunger);
  const worldName = useStore((s) => s.worldName);

  const handleSlotClick = useCallback(
    (type: BlockType) => setActiveBlockType(type),
    [setActiveBlockType],
  );

  return (
    <div className="hud">
      <div className="crosshair" />

      <div className="hud-top-left">
        <div className="world-name">{worldName}</div>
        <div className="bars">
          <div className="bar-row">
            {Array.from({ length: 10 }).map((_, i) => {
              const v = health - i;
              const icon = v >= 1 ? '/ui/heart.png' : v >= 0.5 ? '/ui/heart-half.png' : '/ui/heart-empty.png';
              return <img key={`h${i}`} src={icon} alt="" className="bar-icon" />;
            })}
          </div>
          <div className="bar-row">
            {Array.from({ length: 10 }).map((_, i) => {
              const v = hunger - i;
              const icon = v >= 1 ? '/ui/hunger.png' : v >= 0.5 ? '/ui/hunger-half.png' : '/ui/hunger-empty.png';
              return <img key={`f${i}`} src={icon} alt="" className="bar-icon" />;
            })}
          </div>
        </div>
      </div>

      <div className="toolbar">
        {BLOCK_TYPES.map((type: BlockType, i: number) => (
          <button
            key={type}
            className={`toolbar-slot${activeBlockType === type ? ' active' : ''}`}
            onClick={() => handleSlotClick(type)}
          >
            <img src={BLOCK_ICON[type]} alt={type} className="toolbar-block-img" />
            <span className="toolbar-key">{i + 1}</span>
            <span className="toolbar-label">{type}</span>
          </button>
        ))}
      </div>

      <div className="controls-hint">
        <p><b>WASD</b> Move &nbsp;|&nbsp; <b>Space</b> Jump &nbsp;|&nbsp; <b>Shift</b> Sneak</p>
        <p><b>Left-click</b> Break &nbsp;|&nbsp; <b>Right-click</b> Place &nbsp;|&nbsp; <b>E</b> Inventory &nbsp;|&nbsp; <b>F</b> Tasks &nbsp;|&nbsp; <b>Esc</b> Menu</p>
      </div>
    </div>
  );
});

// ---- Main menu ----------------------------------------------

function MainMenu({ onPlay }: { onPlay: () => void }) {
  return (
    <div className="menu-overlay dirt-bg">
      <img src="/ui/title.png" alt="Mine Clone" className="menu-title" />
      <div className="menu-buttons">
        <button className="mc-button" onClick={onPlay}>Play Game</button>
      </div>
      <p className="menu-subtitle">Original textures extracted from the Mine Clone Unity build</p>
    </div>
  );
}

// ---- Pause menu ---------------------------------------------

function PauseMenu({
  onResume,
  onSave,
  onLoad,
  onExit,
}: {
  onResume: () => void;
  onSave: () => void;
  onLoad: () => void;
  onExit: () => void;
}) {
  return (
    <div className="menu-overlay dirt-bg">
      <h2 className="menu-heading">Game Menu</h2>
      <div className="menu-buttons">
        <button className="mc-button" onClick={onResume}>Back to Game</button>
        <button className="mc-button" onClick={onSave}>Save World</button>
        <button className="mc-button" onClick={onLoad}>Load World</button>
        <button className="mc-button" onClick={onExit}>Exit to Main Menu</button>
      </div>
    </div>
  );
}

// ---- Inventory panel ----------------------------------------

function InventoryPanel({ onClose }: { onClose: () => void }) {
  const setActiveBlockType = useStore((s) => s.setActiveBlockType);
  return (
    <div className="panel-overlay" onClick={onClose}>
      <div className="panel" onClick={(e) => e.stopPropagation()}>
        <h2 className="panel-heading">Inventory</h2>
        <div className="inventory-grid">
          {BLOCK_TYPES.map((type) => (
            <button
              key={type}
              className="inv-slot"
              onClick={() => {
                setActiveBlockType(type);
                onClose();
              }}
            >
              <img src={BLOCK_ICON[type]} alt={type} />
              <span>{type}</span>
            </button>
          ))}
        </div>
        <button className="mc-button close-btn" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}

// ---- Tasks panel --------------------------------------------

function TasksPanel({ onClose }: { onClose: () => void }) {
  const tasks = useStore((s) => s.tasks);
  return (
    <div className="panel-overlay" onClick={onClose}>
      <div className="panel" onClick={(e) => e.stopPropagation()}>
        <h2 className="panel-heading">Daily Tasks</h2>
        <ul className="task-list">
          {tasks.map((t) => (
            <li key={t.id} className={t.completed ? 'completed' : ''}>
              {t.completed ? '✓ ' : ''}{t.text}
            </li>
          ))}
        </ul>
        <button className="mc-button close-btn" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}

// ---- Load panel ---------------------------------------------

function LoadPanel({ onLoad, onClose }: { onLoad: (id: number) => void; onClose: () => void }) {
  const [worlds, setWorlds] = useState<WorldMeta[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    listWorlds()
      .then(setWorlds)
      .catch((err: unknown) => alert((err as Error).message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="panel-overlay" onClick={onClose}>
      <div className="panel" onClick={(e) => e.stopPropagation()}>
        <h2 className="panel-heading">Load World</h2>
        {loading ? <p>Loading...</p> : worlds.length === 0 ? <p>No saved worlds.</p> : (
          <ul className="world-list">
            {worlds.map((w) => (
              <li key={w.id}>
                <button className="mc-button world-btn" onClick={() => onLoad(w.id)}>
                  {w.name} <span className="world-date">{new Date(w.updated_at).toLocaleString()}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <button className="mc-button close-btn" onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
}

// ---- App ----------------------------------------------------

export default function App() {
  const screen = useStore((s) => s.screen);
  const setScreen = useStore((s) => s.setScreen);
  const setPaused = useStore((s) => s.setPaused);
  const loadWorld = useStore((s) => s.loadWorld);
  const blocks = useStore((s) => s.blocks);
  const playerPosition = useStore((s) => s.playerPosition);
  const worldName = useStore((s) => s.worldName);
  const tasks = useStore((s) => s.tasks);
  const [loadOpen, setLoadOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const goTo = useCallback((next: GameScreen) => {
    if (next === 'game') {
      setPaused(false);
    } else {
      setPaused(true);
      document.exitPointerLock?.();
    }
    setScreen(next);
  }, [setPaused, setScreen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (screen === 'menu') return;
      if (e.code === 'KeyE') {
        e.preventDefault();
        goTo(screen === 'inventory' ? 'game' : 'inventory');
      } else if (e.code === 'KeyF') {
        e.preventDefault();
        goTo(screen === 'tasks' ? 'game' : 'tasks');
      } else if (e.code === 'Escape') {
        if (screen === 'pause') goTo('game');
        else goTo('pause');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, goTo]);

  const handleSave = useCallback(async () => {
    setSaving(true);
    try {
      const payload: WorldPayload = {
        name: worldName,
        blocks,
        player: playerPosition,
        tasks,
      };
      await createWorld(payload);
      alert('World saved!');
    } catch (err: unknown) {
      alert('Save failed: ' + (err as Error).message);
    } finally {
      setSaving(false);
    }
  }, [blocks, playerPosition, tasks, worldName]);

  const handleLoad = useCallback(async (id: number) => {
    try {
      const data = await getWorld(id);
      loadWorld({
        blocks: data.blocks,
        playerPosition: data.player || undefined,
        name: data.name,
      });
      setLoadOpen(false);
      goTo('game');
    } catch (err: unknown) {
      alert('Load failed: ' + (err as Error).message);
    }
  }, [loadWorld, goTo]);

  return (
    <div className="game-container">
      <Scene />

      {screen === 'menu' && (
        <MainMenu onPlay={() => goTo('game')} />
      )}

      {(screen === 'game' || screen === 'pause' || screen === 'inventory' || screen === 'tasks') && (
        <HUD />
      )}

      {screen === 'pause' && !loadOpen && (
        <PauseMenu
          onResume={() => goTo('game')}
          onSave={handleSave}
          onLoad={() => setLoadOpen(true)}
          onExit={() => goTo('menu')}
        />
      )}

      {screen === 'inventory' && <InventoryPanel onClose={() => goTo('game')} />}
      {screen === 'tasks' && <TasksPanel onClose={() => goTo('game')} />}
      {loadOpen && <LoadPanel onLoad={handleLoad} onClose={() => setLoadOpen(false)} />}

      {saving && <div className="saving-toast">Saving...</div>}
    </div>
  );
}
