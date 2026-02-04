# GameTime3 - Project Documentation

## Overview

**GameTime3** is a web-based game timer and configuration application for managing competitive game modes with team-based scoring, timers, and objective systems. Created by Input Eater Creations.

## Directory Structure

```
GameTime3/
├── index.html              # Main HTML entry point
├── js/
│   ├── gt.js               # Main application (~1500 lines)
│   └── helpers.js          # Helper utilities and prototypes
├── css/
│   ├── styles.css          # Application styles
│   ├── reset.css           # CSS reset
│   └── fonts/              # Font assets
├── lib/
│   ├── fontawesome-free-6.7.2-web/  # Font Awesome icons
│   ├── webbits.css         # Webbits UI framework
│   ├── lz-string.min.js    # String compression
│   └── numeral.min.js      # Number formatting
├── eslint.config.mjs       # ESLint configuration
├── jsconfig.json           # JS compiler options (ES2022)
└── dev-server.bat          # Development server launcher
```

## Technology Stack

- **Frontend:** Vanilla JavaScript (ES2022)
- **UI:** Webbits CSS framework, Font Awesome 6.7.2
- **Storage:** localStorage API
- **Utilities:** lz-string (compression), numeral.js (formatting)
- **Tooling:** ESLint

## Architecture

### Class Hierarchy

```
gtTimer           - Countdown/up timer management
gtUIBinding       - UI abstraction layer with DOM binding
gtComponent       - Timer + UI integration (extends gtUIBinding)
gtModule          - Base class for game mode configs
  ├── gmUniversal - Universal game settings
  ├── gmTDM       - Team Deathmatch
  ├── gmKOTH      - King of the Hill
  ├── gmDisarm    - Bomb Disarm mode
  ├── gm3T        - Trouble in Traitor Town
  └── gmTemplate  - Template for new modes
gtConfigManager   - Preset CRUD, localStorage persistence
gtGameManager     - Game state control (STOPPED/PLAYING/PAUSED)
gtApp             - Top-level application controller
```

### Key Enums & Constants

- **GameState:** STOPPED, PLAYING, PAUSED
- **ObjectiveType:** NONE, TDM, HILLPOST, DISARM, TTT
- **Team:** RED, BLUE
- **AppPage:** LOAD, CONFIG, GAME
- **TriggerType:** START, UPDATECOARSE, UPDATEFINE, BEGINACTION, ENDACTIONSUCCESS, ENDACTIONFAILURE

## Code Patterns & Conventions

### Naming
- Classes: `gt` prefix (base) or `gm` prefix (game mode)
- IDs: camelCase for UI bindings
- Single quotes for strings

### DOM Shortcuts
```javascript
const $ = document.querySelector.bind(document);
const $$ = document.querySelectorAll.bind(document);
const $id = document.getElementById.bind(document);
```

### Extended Prototypes
- `HTMLElement.prototype.show() / .hide()` - Toggle visibility
- `Math.clamp()` - Number clamping
- `Array.prototype.sum()` - Sum values
- `Array.prototype.highestIndexes()` - Find max indices

### Value Extraction Pattern
```javascript
extractObj(obj)      // Extract values from objects with getValue()
setObjData(obj, data)  // Update objects with setValue()
resetObjData(obj)    // Reset to defaults with setToDefault()
```

## Application Flow

```
1. DOMContentLoaded → gtApp.init()
2. Load presets from localStorage → AppPage.LOAD
3. User selects/creates preset → AppPage.CONFIG
4. User clicks Play → AppPage.GAME
5. Game lifecycle: initPlay → play → pause/stop
```

## Preset Structure (JSON)

```javascript
{
  universal: {
    gameName: string,
    gameType: ObjectiveType,
    countdown: [minutes, seconds],
    timeLimit: [hours, minutes, seconds],
    scoreLimit: number
  },
  gametypeSpecific: { /* mode-specific settings */ }
}
```

---

# Completion Plan

## Priority 1: Bug Fixes

### 1.1 Fix UINT validation function
**File:** [gt.js](js/gt.js)
**Issue:** Validation function for UINT is incomplete (missing return statement)
**Task:** Add proper return statement to UINT validation

### 1.2 Fix setNestedValue() function
**File:** [gt.js](js/gt.js)
**Issue:** Function is commented out due to bugs
**Task:** Debug and fix the nested value setter or remove if unused

## Priority 2: Code Cleanup

### 2.1 Remove dev shortcuts from gtApp.init()
**File:** [gt.js](js/gt.js)
**Issue:** Development shortcuts should not be in production code
**Task:** Remove or guard dev-only code with a debug flag

### 2.2 Clean up Alpine.js remnants
**File:** [index.html](index.html)
**Issue:** Alpine.js import is commented out but not removed
**Task:** Remove commented Alpine.js code if not needed

### 2.3 Remove unused Handlebars/render references
**File:** [helpers.js](js/helpers.js)
**Issue:** render() function references template files that don't exist
**Task:** Remove unused render function or add missing templates

## Priority 3: Feature Completion

### 3.1 Complete gmTemplate implementation
**File:** [gt.js](js/gt.js)
**Issue:** gmTemplate is a placeholder for new game modes
**Task:** Either remove template or document its purpose for extensibility

### 3.2 Implement missing game UI features
**Task:** Review each game mode for incomplete UI elements or missing functionality

## Priority 4: Code Quality

### 4.1 Add JSDoc comments to core classes
**Task:** Document public methods and class purposes

### 4.2 Strengthen ESLint configuration
**File:** [eslint.config.mjs](eslint.config.mjs)
**Task:** Add more specific rules for code consistency

### 4.3 Add error handling
**Task:** Add try/catch for localStorage operations and clipboard API

## Priority 5: Testing & Documentation

### 5.1 Create test presets
**Task:** Add example presets for each game mode

### 5.2 Add user documentation
**Task:** Create usage guide or help section in the app

---

## Commands

```bash
# Start development server
dev-server.bat

# Lint code
npx eslint js/
```

## Notes

- Time format array: `[1, 60, 3600, 86400, 604800]` (sec, min, hr, day, week)
- Auto-save uses 1-second debounce
- Presets stored in `localStorage['gtPresets']`
