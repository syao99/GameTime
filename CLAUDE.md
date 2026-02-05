# GameTime3 - Project Documentation

## Overview

**GameTime3** is a web-based game timer and configuration application designed to facilitate games and objectives for nerf, airsoft, paintball, and similar activities via a physical device running a webapp. Created by Input Eater Creations.

## Directory Structure

```
GameTime3/
├── index.html              # Main HTML entry point
├── js/
│   └── gt.js               # Main application (~1500 lines)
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

### Key Enums & Constants

Located at top of [gt.js](js/gt.js) (~line 140):

- **GameState:** STOPPED, PLAYING, PAUSED
- **ObjectiveType:** NONE, TDM, HILLPOST, DISARM, TTT
- **Team:** RED, BLUE, GREEN, YELLOW (expandable via single enum edit)
- **AppPage:** LOAD, CONFIG, GAME
- **TriggerType:** START, UPDATECOARSE, UPDATEFINE, BEGINACTION, ENDACTIONSUCCESS, ENDACTIONFAILURE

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
**Status:** Mostly complete
**Tasks:**
- Verify global timer works correctly
- Ensure countdown → game timer transition works
- No team system needed

### 2.2 Team Deathmatch (TDM)
**File:** [gt.js](js/gt.js) - `gmTDM` class
**Required Features:**

1. **Rolling Respawn Timer**
   - Players respawn in groups at the interval (not individually)
   - Add `gtComponent` for respawn timer display
   - Visual/audio cue when respawn wave occurs
   - Show wave count

2. **Teams In Play** - Inherited from universal config

3. **Game UI:**
   - Rolling respawn countdown timer
   - Respawn wave counter
   - Per-team score display

### 2.3 Hill/Outpost (KOTH)
**File:** [gt.js](js/gt.js) - `gmKOTH` class
**Required Features:**

1. **Fix usableByTeams** - Convert to filtered checkbox system
2. **Fix startingTeam** - Dropdown auto-populated from active teams + "None"
3. **Game UI:**
   - Capture progress bar
   - Current owner display
   - **One CAPTURE button per usable team** with CSS class for team color
   - Capture mechanics:
     - Team can capture if objective is neutral OR owned by another team
     - Cannot capture own objective
     - Same pattern as Disarm arm/disarm logic

### 2.4 Disarm
**File:** [gt.js](js/gt.js) - `gmDisarm` class
**Required Features:**

1. **Fix usableByTeams** - Convert to filtered checkbox system

2. **Game UI - ARM action:**
   - **One ARM button per allowed team** (for score tracking)
   - Button has CSS class for team color styling (e.g., `btn-team-red`)
   - When armed, records which team armed it

3. **Game UI - DISARM action:**
   - Available to non-arming teams only
   - OR if armed by a different allowed team than the one attempting disarm
   - Example: If Red arms, Blue can disarm. If Blue then arms, Red can disarm.

4. **Timers:**
   - Armed countdown timer (time until detonation)
   - Progress bars for arm/disarm actions

### 2.5 Trouble in Traitor Town (TTT)
**File:** [gt.js](js/gt.js) - `gm3T` class
**Required Features:**

1. **No team system** - This mode doesn't use teams

2. **Role Generation:**
   ```javascript
   generateRoles(totalPlayers, traitorCount, sheriffCount) {
       const roles = [];
       for (let i = 0; i < traitorCount; i++) roles.push('Traitor');
       for (let i = 0; i < sheriffCount; i++) roles.push('Sheriff');
       while (roles.length < totalPlayers) roles.push('Innocent');
       return shuffleArray(roles);  // Fisher-Yates shuffle
   }
   ```

3. **Game UI:**
   - **"Hold to View Role" button** - Shows role ONLY while pressed, hides on release
     - Use `mousedown`/`touchstart` to show
     - Use `mouseup`/`touchend`/`mouseleave` to hide
   - **"Next Player" button** - Advances to next player's turn
   - **Current player indicator** - "Player 3 of 10"
   - Roles generated once at game start, shuffled order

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

1. **Add to UIBindingType enum** (~line 200)
2. **Add value source mapping** in `UIBindingTypeValueSource`
3. **Add HTML template** in `UIBindingTypeTemplate`
4. **If needed:** Add handling in `gtUIBinding.getValue()` and `setValue()`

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
- All game modes inherit lifecycle hooks from `gtModule`: `onInitPlay`, `onPlay`, `onPause`, `onStop`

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
