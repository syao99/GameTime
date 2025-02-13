// enums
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

// data objects

class gtEntry {
	constructor(
		displayName = "Field",
		type = EntryType.STRING,
		isMutable = false,
		defaultValue = null,
		valMin = null,
		valMax = null,
		options = null,
	) {
		this.displayName = displayName; // string
		this.type = type; // EntryType
		this.isMutable = isMutable;
		this.defaultValue = defaultValue; // any
		this.valMin = valMin;
		this.valMax = valMax;
		this.options = options; // options for radio or select EntryTypes
	}
	getConfigHTML() {
		return "<p>test: ${this.name}, ${this.type}, ${this.value}</p>";
	}
};

/*class gtValue {
	constructor(name = "", value) {this.name = name; this.value = value;}
};*/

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
		isCountingDown = true
	) {
		/*this.name = name;*/
		this.duration = duration;
		this.trigger = trigger;
		this.useFineUpdate = useFineUpdate;
		this.isCountingDown = isCountingDown;
	}
};

// main objects

class gtGameComponent {
	constructor(
		name = "GameComponent",
		entries = [],// new Map(["", new gtEntry()]),
		values = [],// new Map(["", null]),
		actions = [],
		timers = [],
		enableTeamTimers = false,
		enableObjectiveTimer = false,
		teamTimerCountsDown = true,
		objectiveTimerCountsDown = true
	) {
		this.name = name; // string
		this.entries = entries; // map string/gtEntry
		this.values = values; // map string/any
		this.timers = timers; // map string/gtTimer
		this.actions = actions; // map string/gtAction
		this.enableTeamTimers = enableTeamTimers;
		this.enableObjectiveTimer = enableObjectiveTimer;
		this.teamTimerCountsDown = teamTimerCountsDown;
		this.objectiveTimerCountsDown = objectiveTimerCountsDown;
	}
	populateTeamTimers() {
		this.values["teams"].forEach((team) => {
			this.timers.add(new Map([
				["Team Timer " + team.name,
				new gtTimer(600000, TriggerType.OnEndActionSuccess, false, this.teamTimerCountsDown)],
			]));
		});
	};
	populateValues() {
		for (const [key, value] of this.entries) {
			this.values.set(key, value.defaultValue);
		}
	}
	populateObjectiveTimer() {
		this.timers.add(new Map("Objective Timer", new gtTimer(600000, TriggerType.OnEndActionSuccess, false, this.objectiveTimerCountsDown)));
	};
	populateForm() {};
	init() {
		if (this.enableTeamTimers) this.populateTeamTimers();
		if (this.enableObjectiveTimer) this.populateObjectiveTimer();
	};
	updateCoarse(deltaTime) {};
	updateFine(deltaTime) {};
	/*findEntry(searchString) {
		return this.entries.find((entry) => entry.displayName === searchString).value;
	};*/
};

class gcUniversal extends gtGameComponent {
	constructor(
		name = "gcUniversal",
		/* entries = [
			new Map("gameName", new gtEntry("Game Name", EntryType.STRING, false, "New Game", null, null, null)),
			new Map("gameType", new gtEntry("Game Type", EntryType.SELECT, false, null, null, null, ObjectiveType.NONE)),
			new Map("countdown", new gtEntry("Countdown", EntryType.TIMEMMSS, false, 5000, 0, -1, null)),
			new Map("timeLimit", new gtEntry("Time Limit", EntryType.TIMEHHMMSS, false, 600000, 0, -1, null)),
			new Map("scoreLimit", new gtEntry("Score Limit", EntryType.RANGEDINT, false, 10, 0, -1, null)),
			new Map("teams", new gtEntry("Teams", EntryType.Team, false, [Team.RED, Team.BLUE], null, null, null)),
		],
		values = [
			new Map("gameName", "New Game"),
			new Map("gameType", ObjectiveType.NONE),
			new Map("countdown", 5000),
			new Map("timeLimit", 600000),
			new Map("scoreLimit", 10),
			new Map("teams", [Team.RED, Team.BLUE]),
		],
		actions = [
			//new Map("Action", new gtAction()),
		],
		timers = [
			new Map("Game Timer", new gtTimer(600000, TriggerType.START, false, true)),
		], */
		entries = new Map([
			["gameName", new gtEntry("Game Name", EntryType.STRING, false, "New Game", null, null, null)],
			["gameType", new gtEntry("Game Type", EntryType.SELECT, false, null, null, null, ObjectiveType.NONE)],
			["countdown", new gtEntry("Countdown", EntryType.TIMEMMSS, false, 5000, 0, -1, null)],
			["timeLimit", new gtEntry("Time Limit", EntryType.TIMEHHMMSS, false, 600000, 0, -1, null)],
			["scoreLimit", new gtEntry("Score Limit", EntryType.RANGEDINT, false, 10, 0, -1, null)],
			["teams", new gtEntry("Teams", EntryType.Team, false, [Team.RED, Team.BLUE], null, null, null)]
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
			// If needed, uncomment and add actions:
			// ["Action", new gtAction()]
		]),
		timers = new Map([
			["Game Timer", new gtTimer(600000, TriggerType.START, false, true)]
		]),
		enableTeamTimers = false,
		enableObjectiveTimer = false,
		teamTimerCountsDown = true,
		objectiveTimerCountsDown = true,
	) {
		super(name, entries, values, actions, timers, enableTeamTimers, enableObjectiveTimer, teamTimerCountsDown, objectiveTimerCountsDown);
		/*this.objectiveType = objectiveType;
		this.countdown = countdown;
		this.timeLimit = timeLimit;
		this.scoreLimit = scoreLimit;
		this.teams = teams;*/
	}
};

class gcTDM extends gtGameComponent {
	constructor(
		name = "TDM",
		entries = [],
		values = [],
		actions = [], // auto populate based on teams
		timers = [],
		enableTeamTimers = false,
		enableObjectiveTimer = false,
		teamTimerCountsDown = true,
		objectiveTimerCountsDown = true,) {
		super(name, entries, values, actions, timers, enableTeamTimers, enableObjectiveTimer, teamTimerCountsDown, objectiveTimerCountsDown);
	}
}

class gcHillPost extends gtGameComponent {
	constructor(
		name = "King of the Hill / Outpost",
		/* entries = [
			new Map("capTimeLimit", new gtEntry("Captured Time Limit", EntryType.TIMEMMSS, 600000, 0, -1, null)),
			new Map("timeToCap", new gtEntry("Time to Capture", EntryType.TIMESS, 5000, 0, -1, null)),
			new Map("usableByTeams", new gtEntry("Usable by Teams", [Team.ANY], null, null, null)),
			new Map("startingTeam", new gtEntry("Starting Team", Team.NONE, null, null, null)),
			new Map("canOnlyCapOnce", new gtEntry("Can Only Capture Once", false, null, null, null)),
			new Map("neutralizeBeforeCap", new gtEntry("Neutralize Before Capture", true, null, null, null)),
			new Map("rewardOnCap", new gtEntry("Reward on Capture", 10, null, null, null)),
			new Map("rewardOnOwnershipPerSecond", new gtEntry("Reward for Ownership Per Second", 1, null, null, null)),
			new Map("enableSpawnCounting", new gtEntry("Enable Spawn Counting", true, null, null, null)),
			new Map("spawnCost", new gtEntry("Cost to Spawn", 1, null, null, null)),
		],
		values = [
			new Map("capTimeLimit", 600000),
			new Map("timeToCap", 5000),
			new Map("usableByTeams", [Team.ANY]),
			new Map("startingTeam", Team.NONE),
			new Map("canOnlyCapOnce", false),
			new Map("neutralizeBeforeCap", true),
			new Map("rewardOnCap", 10),
			new Map("rewardOnOwnershipPerSecond", 1),
			new Map("enableSpawnCounting", true),
			new Map("spawnCost", 1),
		], */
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
		actions = [],
		timers = [],
		enableTeamTimers = false,
		enableObjectiveTimer = false,
		teamTimerCountsDown = true,
		objectiveTimerCountsDown = true,
		/*capturedTimeLimit = new Entry("Captured Time Limit", EntryType.TIMEMMSS, 600000, 0, -1, [], []),
		timeToCapture = new Entry("Time to Capture", EntryType.TIMESS, 5000, 0, -1, [], []),
		usableByTeams = new Entry("Usable by Teams", [Team.ANY], null, null, [], []),
		startingTeam = new Entry("Starting Team", Team.NONE, null, null, [], []),
		canOnlyCapOnce = new Entry("Can Only Capture Once", false, null, null, [], []),
		neutralizeBeforeCap = new Entry("Neutralize Before Capture", true, null, null, [], []),
		rewardOnCap = new Entry("Reward on Capture", 10, null, null, [], []),
		rewardOnOwnershipPerSecond = new Entry("Reward for Ownership Per Second", 1, null, null, [], []),
		countSpawning = new Entry("Count Spawning", true, null, null, [], []),
		spawnCost = new Entry("Cost to Spawn", 1, null, null, [], [])*/
	) {
		super(name, entries, values, actions, timers, enableTeamTimers, enableObjectiveTimer, teamTimerCountsDown, objectiveTimerCountsDown);
		/*this.capturedTimeLimit = capturedTimeLimit;
		this.timeToCapture = timeToCapture;
		this.usableByTeams = usableByTeams;
		this.startingTeam = startingTeam;
		this.canOnlyCapOnce = canOnlyCapOnce;
		this.neutralizeBeforeCap = neutralizeBeforeCap;
		this.rewardOnCap = rewardOnCap;
		this.rewardOnOwnershipPerSecond = rewardOnOwnershipPerSecond;
		this.countSpawning = countSpawning;
		this.spawnCost = spawnCost;*/
	}
};

// state objects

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
		teamState = [],
		gameComponents = []
	) {
		this.teamState = teamState;
		this.gameComponents = gameComponents;
	}

};

// statics

class gtUIStatics {
	constructor() {}
	genHTML(entry) {
		return entry.getFormHTML();
	};
};

class gtGameStatics {
	constructor() {}
	newGameState() {
		return new gtGameState();
	}
};

/*
gtStatics = {
	genHTML: (entry) => {
		return entry.getFormHTML();
	}
};
*/

// app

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


