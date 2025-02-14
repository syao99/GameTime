/*
contents:
01 enums
02 objects
03 state objects
04 statics
05 app
*/

// 01 enums

const Team = Object.freeze({
	NONE: "None",
	ANY: "Any",
	RED: "Red",
	BLUE: "Blue",
	GREEN: "Green",
	YELLOW: "Yellow",
});

const ObjectiveType = Object.freeze({
	NONE: "Timer Only",
	TDM: "Team Deathmatch",
	HILLPOST: "Hill / Outpost",
	DISARM: "Disarm",
	TTT: "Trouble in Traitor Town",
});

const TimeUnit = Object.freeze({
	MILLISECOND: "Millisecond",
	SECOND: "Second",
	MINUTE: "Minute",
	HOUR: "Hour",
});

const EntryType = Object.freeze({
	TIMEHHMMSS: "Time HH:MM:SS",
	TIMEMMSS: "Time MM:SS",
	TIMESS: "Time Seconds",
	STRING: "String",
	RANGEDINT: "Ranged Int",
	BOOLEAN: "Boolean",
	SELECT: "Select",
	RADIO: "Radio",
});

const TriggerType = Object.freeze({
	START: "OnStart",
	UPDATECOARSE: "OnUpdateCoarse", // every second
	UPDATEFINE: "OnUpdateFine", // every frame
	BEGINACTION: "OnBeginAction",
	ENDACTIONSUCCESS: "OnEndActionSuccess",
	ENDACTIONFAILURE: "OnEndActionFailure",
	//END: "OnEnd",
});

const ActionEffect = Object.freeze({
	INCREMENTSCORE: "IncrementScore",
	DECREMENTSCORE: "DecrementScore",
	ENDTIMER: "EndTimer",
	SPEEDUPTIMER: "SpeedUpTimer",
	CUSTOM: "Custom",
});

const ActionInstancing = Object.freeze({
	UNIVERSAL: "Universal",
	BYTEAM: "ByTeam"
});

const TimerState = Object.freeze({
	STOPPED: "Stopped",
	RUNNING: "Running",
	PAUSED: "Paused",
});

// 02 objects

class gtRunTimer {
	constructor(
		name = "Timer",
		duration = 300000,
		isCountingDown = true,
		state = false,//TimerState.STOPPED,
		execWhenDone = () => {},
	) {
		this.name = name;
		this.duration = duration;
		this.isCountingDown = isCountingDown;
		this.state = state;
		this.currentStartTime = 0;
		this.execWhenDone = execWhenDone;
	}
	GetCurrentTime() {
		let elapsed = performance.now() - this.currentStartTime;
		if (this.isCountingDown) return this.duration - elapsed;
		else return elapsed;
	}
	Play() {
		this.state = true;//TimerState.RUNNING;
	}
	Pause() {
		this.state = false;//TimerState.PAUSED;
	}
	Restart() {
		this.currentStartTime = performance.now();
	}
	PlayFromStart() {
		this.Restart();
		this.Play();
	}
	Stop() {
		this.Pause();
		this.Restart();
	}
	CheckTime() {
		if (this.state) {
			if (this.isCountingDown) {
				if (this.GetCurrentTime() <= 0) {
					this.Stop();
				}
			}
			else {
				if (this.GetCurrentTime() >= this.duration) {
					this.Stop();
				}
			}
		}
	};
	Update(deltaTime) {
		let handler;
		setTimeout(handler, 1000);

	}
}

class gtEntry {
	constructor(
		displayName = "Field",
		type = EntryType.STRING,
		isReadOnly = false,
		defaultValue = null,
		valMin = null,
		valMax = null,
		options = null,
	) {
		this.displayName = displayName; // string
		this.type = type; // EntryType
		this.isReadOnly = isReadOnly;
		this.defaultValue = defaultValue; // any
		this.valMin = valMin;
		this.valMax = valMax;
		this.options = options; // options for radio or select EntryTypes
	}
	getConfigHTML() {
		return '<p>test: ${this.name}, ${this.type}, ${this.value}</p>';
	}
};

class gtAction {
	constructor(
		/*name = "Action",*/
		allowedTeams = [Team.ANY],
		trigger = TriggerType.START,
		actionEffect = ActionEffect.INCREMENTSCORE,
		customEvent = () => {}
	) {
		/*this.name = name;*/
		this.allowedTeams = allowedTeams;
		this.trigger = trigger;
		this.actionEffect = actionEffect;
		this.customEvent = customEvent;
	}
	getGameHTML() {
		return "<p>gtAction</p>";
	}
};

class gtTimer {
	constructor(
		/*name = "Game Timer",*/
		duration = "600000",
		trigger = TriggerType.START,
		useFineUpdate = false,
		isCountingDown = true,
		assignedToTeams = [Team.ANY],
	) {
		/*this.name = name;*/
		this.duration = duration;
		this.trigger = trigger;
		this.useFineUpdate = useFineUpdate;
		this.isCountingDown = isCountingDown;
		this.assignedToTeams = assignedToTeams;
	}
};

class gtGameComponent {
	constructor(
		name = "GameComponent",
		entries = new Map(),// new Map(["", new gtEntry()]),
		values = new Map(),// new Map(["", null]),
		actions = new Map(),
		timers = new Map(),
	) {
		this.name = name; // string
		this.entries = entries; // map string/gtEntry
		this.values = values; // map string/any
		this.timers = timers; // map string/gtTimer
		this.actions = actions; // map string/gtAction
		this.updateValues();
	}
	updateValues() {
		for (const [key, value] of this.entries) {
			this.values.set(key, value.defaultValue);
		}
	};
	initForm() {};
};

class gcUniversal extends gtGameComponent {
	constructor(
		name = "gcUniversal",
		entries = new Map([
			["gameName", new gtEntry("Game Name", EntryType.STRING, true, "New Game", null, null, null)],
			["gameType", new gtEntry("Game Type", EntryType.SELECT, true, null, null, null, ObjectiveType.NONE)],
			["countdown", new gtEntry("Countdown", EntryType.TIMEMMSS, false, 5000, 0, -1, null)],
			["timeLimit", new gtEntry("Time Limit", EntryType.TIMEHHMMSS, false, 600000, 0, -1, null)],
			["scoreLimit", new gtEntry("Score Limit", EntryType.RANGEDINT, false, 10, 0, -1, null)],
			["teams", new gtEntry("Teams", EntryType.Team, true, [Team.RED, Team.BLUE], null, null, null)]
		]),
		values = new Map([
			["gameName", "New Game"],
			["gameType", ObjectiveType.NONE],
			["countdown", 5000],
			["timeLimit", 600000],
			["scoreLimit", 10],
			["teams", [Team.RED, Team.BLUE]]
		]),
		actions = new Map([
			// ["Action", new gtAction()]
		]),
		timers = new Map([
			["Game Timer", new gtTimer(600000, TriggerType.START, false, true)]
		]),
	) {
		super(name, entries, values, actions, timers);
	}
};

class gcTDM extends gtGameComponent {
	constructor(
		name = "TDM",
		entries = new Map(),
		values = new Map(),
		actions = new Map(),
		timers = new Map([
			["Game Timer", new gtTimer(600000, TriggerType.START, false, true)]
		]),
	) {
		super(name, entries, values, actions, timers);
	}
}

class gcHillPost extends gtGameComponent {
	constructor(
		name = "King of the Hill / Outpost",
		entries = new Map([
			["capTimeLimit", new gtEntry("Captured Time Limit", EntryType.TIMEMMSS, 600000, 0, -1, null)],
			["timeToCap", new gtEntry("Time to Capture", EntryType.TIMESS, 5000, 0, -1, null)],
			["usableByTeams", new gtEntry("Usable by Teams", [Team.ANY], null, null, null)],
			["startingTeam", new gtEntry("Starting Team", Team.NONE, null, null, null)],
			["canOnlyCapOnce", new gtEntry("Can Only Capture Once", false, null, null, null)],
			["neutralizeBeforeCap", new gtEntry("Neutralize Before Capture", true, null, null, null)],
			["rewardOnCap", new gtEntry("Reward on Capture", 10, null, null, null)],
			["rewardOnOwnershipPerSecond", new gtEntry("Reward for Ownership Per Second", 1, null, null, null)],
			["enableSpawnCounting", new gtEntry("Enable Spawn Counting", true, null, null, null)],
			["spawnCost", new gtEntry("Cost to Spawn", 1, null, null, null)]
		]),
		values = new Map([
			["capTimeLimit", 600000],
			["timeToCap", 5000],
			["usableByTeams", [Team.ANY]],
			["startingTeam", Team.NONE],
			["canOnlyCapOnce", false],
			["neutralizeBeforeCap", true],
			["rewardOnCap", 10],
			["rewardOnOwnershipPerSecond", 1],
			["enableSpawnCounting", true],
			["spawnCost", 1]
		]),
		actions = new Map(),
		timers = new Map(),
	) {
		super(name, entries, values, actions, timers);
	}
};

// 03 state objects

class gtFormState {
	constructor() {}

}

class gtTeamState {
	constructor(team, score = 0, other = {}) {
		this.team = team;
		this.score = score;
		this.other = other;
	}
};

class gtGameState {
	constructor(
		teamState = new Map([
			// ["", new gtTeamState()]
		]),
		gameComponents = new Map([
			["universal", new gcUniversal()]
		]),
	) {
		this.teamState = teamState;
		this.gameComponents = gameComponents;
	}

};

// 04 statics

class gtUIStatics {
	constructor() {}
	genHTML(entry) {
		return entry.getFormHTML();
	};
};

class gtGameStatics {
	constructor() {}
	
};


// 05 app

class gtApp {
	constructor() {}
	run() {
		let GameStatics = new gtGameStatics();
		let GameState = new gtGameState();
	}
};

let App = new gtApp();
App.run();

//


/*

init gamestatics, gamestate
config mode updates: config UI, relevant portions of gamestate. alter UI on: objective type change, team setup change, load preset, save preset, delete preset
start game updates: all gamestate vals, UI bindings (especially actions), starts timers

todo:
figure out how to get gtRunTimer to exec self contained, i.e. only have to call play/pause/stop etc.
identify object hierarchy, if referencing parent is necessary.
identify how to bind UI to gamestate.

*/