# GameTime3 - Project Documentation

## Overview

**GameTime3** is a web-based game timer and configuration application designed to facilitate games and objectives for nerf, airsoft, paintball, and similar activities via a physical device running a webapp. Created by Input Eater Creations.

## Directory Structure

```
GameTime3/
├── index.html              # Main HTML entry point
├── manifest.json           # PWA manifest
├── service-worker.js       # Service worker for offline support
├── audio/                  # User-provided announcer audio clips
├── icons/                  # PWA app icons (72x72 to 512x512)
├── js/
│   └── gt.js               # Main application (~4000 lines)
├── css/
│   ├── styles.css          # Application styles
│   ├── reset.css           # CSS reset
│   └── fonts/              # Font assets
├── lib/                    # External libraries (git-ignored)
│   ├── fontawesome-free-6.7.2-web/  # Font Awesome icons
│   ├── webbits.css         # Webbits UI framework
│   ├── lz-string.min.js    # String compression
│   └── numeral.min.js      # Number formatting
├── eslint.config.mjs       # ESLint configuration
├── jsconfig.json           # JS compiler options (ES2022)
├── dev-server.bat          # Development server launcher
└── CLAUDE.md               # This file - project documentation
```

## Technology Stack

- **Frontend:** Vanilla JavaScript (ES2022)
- **UI:** Webbits CSS framework, Font Awesome 6.7.2
- **Storage:** localStorage API
- **PWA:** Service Worker with offline caching, installable as standalone app
- **Utilities:** lz-string (compression), numeral.js (formatting)
- **Tooling:** ESLint

## Architecture

### Class Hierarchy

```
gtAudioQueue      - Sequential audio clip queue for announcer hooks
gtTimer           - Countdown/up timer management
gtUIBinding       - UI abstraction layer with DOM binding
gtComponent       - Timer + UI integration
gtModule          - Base class for game mode configs
  ├── gmUniversal - Universal game settings (teams, timers, scores)
  ├── gmTDM       - Team Deathmatch
  ├── gmKOTH      - King of the Hill / Outpost
  ├── gmDisarm    - Bomb Disarm mode
  └── gm3T        - Trouble in Traitor Town
gtConfigManager   - Preset CRUD, localStorage persistence
gtGameManager     - Game state control (STOPPED/PLAYING/PAUSED)
gtApp             - Top-level application controller
```

### Code Organization ([gt.js](js/gt.js))

The main JavaScript file is organized into sections (see header comment):

- **Section 00** (~lines 10-130): Prototype extensions, DOM shortcuts, helper functions, statics
- **Section 01** (~lines 130-415): Enums, constants, global functions, templates
- **Section 02** (~lines 415-740): Base framework classes (gtTimer, gtUIBinding, gtComponent, gtModule)
- **Section 03** (~lines 740-1060): Specific framework classes (gtConfigManager, gtGameManager)
- **Section 04** (~lines 1060-3975): Implemented game mode classes (gmUniversal, gmTDM, gmKOTH, gmDisarm, gm3T)
- **Section 05** (~lines 4020-4040): Application class (gtApp) and initialization

### Key Enums & Constants

Located in [gt.js](js/gt.js) section 01 (lines ~130-350):

- **GameState:** STOPPED, PLAYING, PAUSED (~line 132)
- **TriggerAction:** STOP (~line 136) - Actions that can be triggered programmatically
- **Team:** RED, BLUE, GREEN, YELLOW (~line 140) - Expandable via single enum edit
- **ObjectiveType:** NONE, TDM, HILLPOST, DISARM, TTT (~line 147)
- **AppPage:** LOAD, CONFIG, GAME (~line 155)
- **UIValueSource:** VALUE, INNERTEXT, CHECKED, MULTIVALUE, MULTIINNERTEXT, MULTICHECKED (~line 159)
- **UIBindingType:** STRING, RANGEDINT, BOOL, SELECT, TIMEMMSS, TIMEHHMMSS, TEAMCHECKBOXES, etc. (~line 169)
- **TriggerType:** START, UPDATECOARSE, UPDATEFINE, BEGINACTION, ENDACTIONSUCCESS, ENDACTIONFAILURE (~line 345)

## Code Patterns & Conventions

### Naming
- Classes: `gt` prefix (base framework) or `gm` prefix (game mode implementation)
- Container IDs: `c_` prefix (e.g., `c_game_name`)
- Element IDs: snake_case (e.g., `game_name`, `points_per_spawn`)
- Single quotes for strings

### DOM Shortcuts
```javascript
const $ = document.querySelector.bind(document);
const $$ = document.querySelectorAll.bind(document);
const $id = document.getElementById.bind(document);
```

### Extended Prototypes
```javascript
HTMLElement.prototype.show()         // Remove 'hide' class
HTMLElement.prototype.hide()         // Add 'hide' class
Math.clamp(val, min, max)           // Number clamping
String.prototype.contains()          // Substring check
Array.prototype.isValidIndex(i)      // Index bounds check
Array.prototype.sum(selector?)       // Sum values (optional selector fn)
Array.prototype.highestIndexes()     // Find indices of max value(s)
```

### Value Extraction Pattern
```javascript
extractObj(obj)        // Extract values from objects with getValue()
setObjData(obj, data)  // Update objects with setValue()
resetObjData(obj)      // Reset to defaults with setToDefault()
```

### UI Binding Templates
Located in `UIBindingTypeTemplate` object. Templates generate HTML strings from params:
```javascript
UIBindingTypeTemplate.STRING(params)         // Text input
UIBindingTypeTemplate.RANGEDINT(params)      // Number input
UIBindingTypeTemplate.BOOL(params)           // Checkbox switch
UIBindingTypeTemplate.SELECT(params)         // Dropdown select
UIBindingTypeTemplate.TIMEMMSS(params)       // MM:SS time input
UIBindingTypeTemplate.TIMEHHMMSS(params)     // HH:MM:SS time input
UIBindingTypeTemplate.TEAMCHECKBOXES(params) // Team checkbox set (auto-populates from Team enum)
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
    countdown: [seconds, minutes],
    timeLimit: [seconds, minutes, hours],
    scoreLimit: number,
    teamsInPlay: string[]  // e.g., ['Red', 'Blue']
  },
  gametypeSpecific: { /* mode-specific settings */ }
}
```

---

# Completion Plan

> **STATUS: COMPLETED** - All phases implemented successfully.

## Phase 1: Core Team System (CRITICAL) - COMPLETED

### 1.1 Expand Team Enum
**File:** [gt.js](js/gt.js) - Team const (~line 145)
**Current:** Hard-coded RED and BLUE only (GREEN/YELLOW commented out)
**Required:** Uncomment to support 4 teams

```javascript
const Team = Object.freeze({
    RED: 'Red',
    BLUE: 'Blue',
    GREEN: 'Green',
    YELLOW: 'Yellow',
});
```

### 1.2 Add Teams In Play Config (Universal)
**File:** [gt.js](js/gt.js) - `gmUniversal.configUI`
**Task:** Add "Teams In Play" checkbox set that determines which teams are active for the game session

**Requirements:**
- Checkbox for each team in Team enum
- Auto-populates from Team enum (no hardcoding)
- Stored as array of team value strings
- All other team-related UI filters based on this selection

### 1.3 Fix/Implement TEAMCHECKBOXES Template
**File:** [gt.js](js/gt.js) - `UIBindingTypeTemplate`
**Status:** Previous CHECKBOXES template was incomplete (binding issues)

**Implementation needs:**
1. Template that generates checkboxes from Team enum
2. `gtUIBinding.getValue()` support for extracting multiple checked values
3. `gtUIBinding.setValue()` support for setting multiple checkboxes
4. CSS class per checkbox for team color styling (e.g., `team-red`, `team-blue`)

```javascript
TEAMCHECKBOXES: (params) => `
    <div id='${params.containerID}' class='line-item'>
        <h4>${params.displayName}</h4>
        <ul id='${params.selfID}'>
        ${Object.values(Team).map(team =>
            `<label class='wb wb-check team-${team.toLowerCase()}'>${team}
            <input type='checkbox' name='${params.selfID}' value='${team}'
            ${params.value.includes(team) ? 'checked' : ''} /></label>`
        ).join('')}
        </ul>
    </div>
`
```

### 1.4 Convert "Usable By Teams" to Filtered Checkboxes
**Files:** `gmKOTH`, `gmDisarm` in [gt.js](js/gt.js)
**Current:** Dropdown with single selection
**Required:**
- Checkbox set allowing multiple team selection
- **MUST filter to only show teams from "Teams In Play"** (universal config)
- Teams not in play should not appear as options

### 1.5 Data Flow for Active Teams
**Decision:** Use helper method on gtGameManager for clean access

```javascript
// In gtGameManager
getActiveTeams() {
    return this.universal.configUI.teamsInPlay.getValue();
}
```

Game modes access via: `this.owner.getActiveTeams()`

---

## Phase 2: Game Mode Implementations - COMPLETED

### 2.1 Timer Only (NONE)
**Status:** ✅ Complete

Simple countdown and/or game timer without scoring or teams. Useful for time-limited rounds or exercises.

### 2.2 Team Deathmatch (TDM)
**Status:** ✅ Complete
**File:** [gt.js](js/gt.js) - `gmTDM` class (~lines 1480-1800)

**Implemented Features:**
- Rolling respawn timer (group spawns at intervals, not individual)
- Respawn wave notifications with visual display and setTimeout cleanup
- Per-team score tracking with +/- buttons
- Respawn wave counter display
- Configurable: respawn interval, points per kill, points per spawn

### 2.3 Hill/Outpost (KOTH)
**Status:** ✅ Complete
**File:** [gt.js](js/gt.js) - `gmKOTH` class (~lines 1800-2420)

**Implemented Features:**
- Filtered team checkboxes for "Usable By Teams" (auto-filters to active teams)
- Starting team dropdown (active teams + "None" option)
- Hold-to-capture mechanic with progress bar
- One capture button per usable team with team color styling
- Cannot capture own objective (buttons disabled when team owns hill)
- Current owner display
- Per-team scoring (+1 point per second while holding objective)
- Configurable: capture time, points per second, starting owner

### 2.4 Disarm
**Status:** ✅ Complete
**File:** [gt.js](js/gt.js) - `gmDisarm` class (~lines 2550-3486)

**Implemented Features:**
- Filtered team checkboxes for "Usable By Teams"
- Hold-to-arm mechanic with progress bar and gradual decay
- Hold-to-disarm mechanic with progress bar and gradual decay
- One ARM button per allowed team (for score tracking)
- DISARM button available only to non-arming teams
- Detonation countdown timer with accelerating tick sound
- Web Audio API integration for tension-building audio feedback
- Device states: UNARMED → ARMING → ARMED → DISARMING → DISARMED/DETONATED
- Score tracking: +1 for successful arm, +1 for successful disarm, +5 for detonation
- Results screen showing attacker/defender scores and win reason
- Configurable: arm time, disarm time, detonation time

### 2.5 Trouble in Traitor Town (3T)
**Status:** ✅ Complete
**File:** [gt.js](js/gt.js) - `gm3T` class (~lines 3486-3975)

**Implemented Features:**
- No team system (individual player roles)
- Fisher-Yates shuffled role assignment (Traitor/Sheriff/Innocent)
- "Hold to View Role" button (mousedown/touchstart shows, mouseup/touchend/mouseleave hides)
- Role persistence across pause/stop (preserved until Reset)
- "Next Player" button advances through player sequence
- Player elimination tracking with "Mark Eliminated" button
- Current player indicator ("Player X of Y")
- Automatic win detection (all traitors eliminated OR all innocents eliminated)
- Results screen showing winner and win reason
- Session-based role shuffling (new shuffle only on Reset, not on replay)
- Configurable: total players, traitor count, sheriff count

---

## Phase 3: Bug Fixes - COMPLETED

### 3.1 Fix UINT Validation Function
**File:** [gt.js](js/gt.js) - `ValidationFunction.UINT`
**Issue:** Missing return statement

```javascript
// Fixed version
UINT: (newValue, oldValue) => {
    let newNumber = ValidationFunction.NUMBER(newValue, oldValue);
    if (newNumber < 0) return 0;
    return Math.round(newNumber);
}
```

### 3.2 Remove setNestedValue()
**File:** [gt.js](js/gt.js)
**Decision:** Remove commented-out function (has bugs, not used)

### 3.3 Clean up Alpine.js remnants
**File:** [index.html](index.html)
**Task:** Remove commented Alpine.js import line

---

## Phase 4: Code Quality - COMPLETED

### 4.1 Add Error Handling
- Wrap localStorage operations in try/catch
- Wrap clipboard API calls in try/catch
- Add fallback for unsupported browsers

### 4.2 gtUIBinding Multi-Checkbox Support
- Add `UIValueSource.MULTICHECKED` for checkbox groups
- Implement `getValue()` logic to collect all checked values
- Implement `setValue()` logic to set multiple checkboxes

---

# Maintenance Guide

## Adding a New Team

**Only 1 step required:**

1. **Edit Team enum** in [gt.js](js/gt.js):
```javascript
const Team = Object.freeze({
    RED: 'Red',
    BLUE: 'Blue',
    GREEN: 'Green',
    YELLOW: 'Yellow',
    PURPLE: 'Purple',  // ← Add new team here
});
```

2. **Optional: Add team color CSS** in [styles.css](css/styles.css):
```css
.team-purple, .btn-team-purple {
    --team-color: #800080;
}
```

All team checkboxes and dropdowns auto-populate from the enum - no other code changes needed.

## Adding a New Game Mode

### Step 1: Add to ObjectiveType enum
```javascript
const ObjectiveType = Object.freeze({
    // ... existing
    NEWMODE: 'New Mode Name',
});
```

### Step 2: Create game mode class
Copy this template and customize:

```javascript
class gmNewMode extends gtModule {
    constructor(owner) {
        super(owner);
    }

    // Config screen options
    configUI = {
        exampleOption: new gtUIBinding(
            this,
            UIValueSource.VALUE,
            {
                containerID: 'c_example_option',
                selfID: 'example_option',
                displayName: 'Example Option',
                value: 10,
            },
            UIBindingTypeTemplate.RANGEDINT,
            ValidationFunction.UINT,
            'gamemode_typespecific',
        ),
    };

    // Gameplay display elements
    gameUI = {
        // Add gtUIBinding instances for game screen
    };

    // Timers and action components
    components = {
        // Add gtComponent instances
    };

    // Optional: Override lifecycle hooks
    onInitPlay() {
        super.onInitPlay();
        // Custom initialization
    }

    onPlay() {
        super.onPlay();
        // Custom play logic
    }

    onPause() {
        super.onPause();
        // Custom pause logic
    }

    onStop() {
        super.onStop();
        // Custom stop/reset logic
    }

    onReset() {
        super.onReset();
        // Custom reset logic (called before onInitPlay when Reset button pressed)
    }
}
```

### Step 3: Register in ObjectiveTypeClass
```javascript
const ObjectiveTypeClass = Object.freeze({
    // ... existing
    NEWMODE: (owner) => new gmNewMode(owner),
});
```

## Adding a New UI Binding Type

1. **Add to UIBindingType enum** (~line 169)
2. **Add value source mapping** in `UIBindingTypeValueSource`
3. **Add HTML template** in `UIBindingTypeTemplate`
4. **If needed:** Add handling in `gtUIBinding.getValue()` and `setValue()`

## CSS Patterns & Responsive Design

### Responsive Layout Strategy
- Avoid media queries at specific breakpoints when possible
- Use flexbox with `flex-wrap` for automatic responsive behavior
- Use `clamp()` for fluid typography and spacing
- Example: `font-size: clamp(1rem, 3vw, 2rem)` - scales between 1rem and 2rem based on viewport

### Team Color System
- CSS custom properties for team colors: `--team-color`
- Applied via classes: `.team-red`, `.btn-team-red`, etc.
- Buttons get left border in team color
- Checkboxes get full border in team color
- Automatically inherits from Team enum

### Load Screen Button Layout
- Uses `flex: 1 1 200px` and `min-width: 200px` for automatic wrapping
- Wide screens: buttons fill row horizontally
- Narrow screens: buttons stack vertically with equal width
- No media queries needed - emergent behavior from flex properties

### Main Layout
- Centered content with `max-width` constraints
- Flexbox for vertical stacking with `gap` for spacing
- Portrait/landscape optimizations using `@media (orientation: landscape)`
- Game UI components use `flex-wrap` to adapt to available space

---

## Design Decisions Log

### Team Action Philosophy
For objectives where multiple teams can interact (KOTH capture, Disarm arm/disarm):
- **One action button per allowed team** - enables proper score tracking
- **Cannot act on own state** - can't capture what you own, can't disarm what you armed
- **CSS classes for team colors** - `btn-team-red`, `team-blue`, etc.

### Data Flow
- Game modes access active teams via `this.owner.getActiveTeams()`
- Prefer read-only access where possible
- Avoid memory copies when iterating Team enum

### Usable By Teams Filtering
- Mode-specific "Usable By Teams" checkboxes only show teams from universal "Teams In Play"
- If a team is removed from "Teams In Play", it's automatically excluded from mode options

### Reset System
- `gtGameManager.gameEnded` flag tracks whether game has concluded (vs never started)
- When game ends, Start button is hidden and Reset button appears
- Reset button calls `onReset()` on game modes, then `onInitPlay()` to return to pre-game state
- 3T mode uses this to shuffle fresh roles between games while preserving roles during a session

### Progress Decay (Disarm Mode)
- Unified tick system processes both progress and decay at the same rate
- When player releases action button, progress gradually decays back to zero
- Uses same `progressIncrement` value for both growth and decay for consistent feel
- Prevents "spam clicking" exploits by requiring sustained action

### Audio System (Disarm Mode)
- Uses Web Audio API (`AudioContext`, `OscillatorNode`, `GainNode`)
- Tick sound accelerates as detonation approaches (doubles speed at half-time intervals)
- Starts at 1 tick/second, accelerates down to maximum of 20 ticks/second (50ms interval)
- Provides audio tension feedback without overwhelming the player

### Role Persistence (3T Mode)
- `rolesAssignedForSession` flag prevents role re-shuffling during a game session
- Roles assigned once when entering game screen, preserved through play/pause/stop
- Only Reset button triggers fresh role shuffle via `onReset()` hook
- Ensures players see same role at end-game results as they did during pre-game reveal

### UI/UX Design
- Centered, game-like layout using flexbox
- Responsive design supporting both portrait and landscape orientations
- Fluid typography using `clamp()` for automatic scaling
- Team color system using CSS custom properties (`--team-color`)
- Game title displays as "{{Preset Name}} - {{Game Mode}}"
- Button icons have consistent spacing using margin
- Load screen action buttons automatically stack vertically on narrow screens

---

## Audio Hook System

GameTime3 supports announcer-style audio cues at key game events. Users configure audio clips by editing `AudioHookConfig` in [gt.js](js/gt.js) and placing audio files in the `audio/` folder.

### Setup

1. Place audio files (`.mp3`, `.wav`, `.ogg`) in the `audio/` folder
2. Edit `AudioHookConfig` in [gt.js](js/gt.js) (~line 460) to map hook names to file paths:
```javascript
const AudioHookConfig = {
    game_start: 'audio/slayer.mp3',
    bomb_armed: 'audio/bomb_planted.mp3',
    team_win_red: 'audio/red_team_wins.mp3',
    game_over: 'audio/game_over.mp3',
    // ...
};
```

### Hook Reference

| Hook Name | Game Mode | Fires When | Qualifier |
|-----------|-----------|------------|-----------|
| `game_start` | All | Countdown ends, game begins | - |
| `game_over` | All | Any game end (always last in sequence) | - |
| `countdown_tick` | All | Each countdown second | - |
| `respawn_wave` | TDM | Rolling respawn wave fires | - |
| `hill_captured` | KOTH | Team captures the objective | Team name |
| `hill_neutralized` | KOTH | Objective ownership removed | - |
| `hill_contested` | KOTH | Enemy begins neutralizing | - |
| `near_score_limit` | KOTH | Team within 30pts of score limit | Team name |
| `bomb_armed` | Disarm | Device fully armed | - |
| `bomb_disarmed` | Disarm | Device fully disarmed | - |
| `bomb_detonated` | Disarm | Device detonated | - |
| `team_win` | TDM, KOTH | A team wins | Team name |
| `attackers_win` | Disarm | Attackers win | - |
| `defenders_win` | Disarm | Defenders win | - |
| `traitors_win` | 3T | Traitors win | - |
| `innocents_win` | 3T | Innocents win | - |
| `draw` | TDM, KOTH, Disarm | Tie game | - |

### Team Qualifiers

Hooks with a "Qualifier" column support team-specific audio. The system tries the qualified key first, then falls back to the base key:

```javascript
// fire('hill_captured', 'Red') looks up:
//   1. AudioHookConfig['hill_captured_red']   ← team-specific (if set)
//   2. AudioHookConfig['hill_captured']        ← generic fallback
```

Add team-qualified entries to `AudioHookConfig`:
```javascript
hill_captured: 'audio/flag_captured.mp3',       // fallback for any team
hill_captured_red: 'audio/red_flag_captured.mp3', // specific to Red
team_win: 'audio/victory.mp3',                   // fallback
team_win_blue: 'audio/blue_team_wins.mp3',       // specific to Blue
```

### Playback Queue

Multiple hooks fired at the same moment play **sequentially** (not overlapping). End-of-game sequences always follow this order:

1. **Specific event** (e.g., `bomb_detonated`)
2. **Winner announcement** (e.g., `attackers_win`, `team_win`)
3. **Game over** (`game_over`)

Example: A detonation plays `bomb_detonated.mp3` → `attackers_win.mp3` → `game_over.mp3` in sequence.

The queue is cleared automatically on game reset, re-initialization, or navigating back to config.

### Mute

The Sound button in the game controls mutes both the tick sound system and all audio hooks.

### Example: Halo-Style Announcer Pack

```javascript
const AudioHookConfig = {
    game_start: 'audio/halo/slayer.mp3',
    game_over: 'audio/halo/game_over.mp3',
    respawn_wave: 'audio/halo/respawn.mp3',
    hill_captured: 'audio/halo/hill_captured.mp3',
    hill_contested: 'audio/halo/hill_contested.mp3',
    bomb_armed: 'audio/halo/bomb_armed.mp3',
    bomb_disarmed: 'audio/halo/bomb_disarmed.mp3',
    bomb_detonated: 'audio/halo/bomb_detonated.mp3',
    team_win_red: 'audio/halo/red_team_wins.mp3',
    team_win_blue: 'audio/halo/blue_team_wins.mp3',
    attackers_win: 'audio/halo/attackers_win.mp3',
    defenders_win: 'audio/halo/defenders_win.mp3',
    draw: 'audio/halo/draw.mp3',
    // Leave empty for hooks you don't want audio on
    countdown_tick: '',
    hill_neutralized: '',
};
```

---

## Progressive Web App (PWA)

GameTime3 is a fully functional PWA with offline support, making it ideal for use on physical devices in remote locations.

### Features

- **Offline Support:** All static assets (HTML, CSS, JS, fonts, icons) are cached for offline use
- **Installable:** Can be installed as a standalone app on mobile, tablet, and desktop devices
- **Audio Caching:** Audio files are cached on first play for offline availability
- **Auto-Updates:** Service worker checks for updates every minute
- **Standalone Mode:** Runs in fullscreen without browser UI when installed

### Installation

#### Desktop (Chrome/Edge)
1. Open the app in Chrome or Edge
2. Click the install icon (⊕) in the address bar, or
3. Menu → Install GameTime3

#### Mobile (Android/iOS)
1. Open in Safari (iOS) or Chrome (Android)
2. **iOS:** Share → Add to Home Screen
3. **Android:** Menu → Add to Home Screen or install prompt

### Service Worker Cache Strategy

- **Static assets:** Cache-first (instant load, updates on service worker version change)
- **Audio files:** Network-first with cache fallback (always fresh when online, cached for offline)

### Updating the App

When code changes are made:
1. Increment `CACHE_VERSION` in [service-worker.js](service-worker.js) (e.g., `'v1'` → `'v2'`)
2. Deploy updated files
3. Service worker automatically clears old cache and installs new version
4. Users see update on next page refresh

### Required Icons

Generate PWA icons (72x72 to 512x512) and place in the [icons/](icons/) folder. See [icons/README.md](icons/README.md) for detailed requirements and generation instructions.

**Minimum required:** 192x192 and 512x512 icons.

### Testing PWA

1. **DevTools:** Chrome DevTools → Application tab
   - Manifest: Verify icons and metadata load
   - Service Workers: Check registration status
   - Cache Storage: Inspect cached assets
2. **Lighthouse:** Run PWA audit (Score > 90)
3. **Offline Test:** DevTools → Network → Offline, reload app
4. **Install Test:** Install on mobile device, verify home screen icon and standalone mode

### Troubleshooting

**Service worker not registering:**
- Check browser console for errors
- Ensure HTTPS (or localhost for development)
- Verify [service-worker.js](service-worker.js) is in root directory

**Icons not showing:**
- Verify icon files exist in [icons/](icons/) folder
- Check [manifest.json](manifest.json) paths match actual files
- Clear browser cache and reload

**Updates not applying:**
- Hard refresh (Ctrl+Shift+R)
- Unregister service worker in DevTools → Application → Service Workers
- Clear cache storage
- Reload app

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
- Time values stored as arrays: `[seconds, minutes]` or `[seconds, minutes, hours]`
- Auto-save uses 1-second debounce timeout
- Presets stored in `localStorage['gtPresets']` as JSON
- All game modes inherit lifecycle hooks from `gtModule`: `onInitPlay`, `onGameStart`, `onPlay`, `onPause`, `onStop`, `onReset`

### Lifecycle Hook Details

- **onInitPlay()** - Called when entering game screen (from config or from reset), before game starts
- **onGameStart()** - Called when game actually begins (after countdown ends or when Start button pressed)
- **onPlay()** - Called when game resumes from pause or starts
- **onPause()** - Called when game is paused
- **onStop()** - Called when game ends (time limit, score limit, or manual stop)
- **onReset()** - Called when Reset button pressed (before onInitPlay), allows fresh initialization (e.g., 3T shuffles new roles)

---

## Future Enhancements

### TDM Lives Limit System
**Status:** Not implemented (players can always respawn)
**Future Config:**
- `livesPerPlayer` (UINT, default 0 = unlimited) - Lives per player before elimination
- `livesPerTeam` (UINT, default 0 = unlimited) - Shared team lives pool
- When lives reach 0, disable that team's respawn button and show "Eliminated"
- Win condition: Last team with remaining lives, or highest score if timer ends
- Consider: Individual player tracking vs team-wide pool, respawn button text change when eliminated
