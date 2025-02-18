/*
contents:
01 enums
02 base framework classes
03 specific framework classes
04 state objects
05 statics
06 app
*/

// 01 enums

const Team = Object.freeze({
	NONE: "None",
	ANY: "Any",
	RED: "Red",
	BLUE: "Blue",
	GREEN: "Green",
	YELLOW: "Yellow",
	ATTACKERS: "Attackers",
	DEFENDERS: "Defenders",
});

const ObjectiveType = Object.freeze({
	NONE: "None, Timer Only",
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

const TickInterval = Object.freeze({
	EVERYFRAME: 0, // in milliseconds
	EVERYSECOND: 1000,
});

const UIBindingType = Object.freeze({
	INNERTEXT: "InnerText",
	VALUE: "Value",
});

const ValidationType = Object.freeze({
	NUMBER: (NewValue, OldValue) => {
		let NewNumber = Number(NewValue);
		if (NewNumber) return NewNumber;
		else return OldValue;
		//let Regex = new RegExp('/^\d+$/');
	},
	UINT: (NewValue, OldValue) => {
		let NewNumber = ValidationType.NUMBER(NewValue, OldValue);
		if (NewNumber < 0) return 0;
		NewNumber = Math.round(NewNumber);
	}
})

// 02 base framework classes

class GTBaseObject {
	constructor(Owner, SubObjects = new Map()) {
		this.Owner = Owner;
		this.SubObjects = SubObjects;
	}
	Release() {
		for (let [Name, SubObject] of this.SubObjects) {
			SubObject.Release(SubObject);
		}
	}
	GetSubObject(Name) { return this.SubObjects.get(Name); }
	SetSubObject(Name, Obj) {
		if (this.GetSubObject(Name)) this.GetSubObject(Name).Release();
		this.SubObjects.set(Name, Obj);
	}
}

class GTBoilerplateClass extends GTBaseObject {
	constructor(
		Owner,
		SubObjects = new Map([]),
	) {
		super(Owner, SubObjects);
	}
}

class GTTickable extends GTBaseObject {
	constructor(
		Owner,
		SubObjects = new Map([]),
		TickInterval = 1000,
		IsTickEnabled = false
	) {
		super(Owner, SubObjects);
		this.TickInterval = TickInterval;
		this.IsTickEnabled = IsTickEnabled;
	}
	LastUpdateTime = 0;
	Start() {
		this.SetTickEnabled(true);
	}
	SetTickEnabled(NewTickEnabled) {
		if (!this.IsEnabled && !NewTickEnabled) return;
		if (!this.IsEnabled && NewTickEnabled) this.IsEnabled = true;
		if (NewTickEnabled != this.IsTickEnabled) {
			this.IsTickEnabled = NewTickEnabled;
			if (NewTickEnabled) {
				this.LastUpdateTime = performance.now();
				this._intervalId = setInterval(() => this.TickBase(), this.TickInterval);
			}
			else {
				if (this._intervalId !== null) {
					clearInterval(this._intervalId);
					this._intervalId = null;
				}
			}
		}
	}
	SetTickInterval(NewInterval) {
		this.TickInterval = NewInterval;
		if (this.IsTickEnabled) {
			this.SetTickEnabled(false);
			this.SetTickEnabled(true);
		}
	}
	TickBase() {
		if (!this.IsTickEnabled) return;
		let DeltaTime = (performance.now() - this.LastUpdateTime);
		this.Update(DeltaTime);
		this.LastUpdateTime = performance.now();
	}
	Update(DeltaTime) {
		console.log("Update: " + DeltaTime);
	}
	End() {
		this.SetTickEnabled(false);
	}
	Release() {
		this.SetTickEnabled(false);
		super.Release();
	}
}

class GTTimer extends GTTickable {
	constructor(
		Owner,
		SubObjects = new Map([]),
		TickInterval = 1000,
		IsTickEnabled = false,
		IsCountingUpwards,
		Duration = 300000
	) {
		super(Owner, SubObjects, TickInterval, IsTickEnabled);
		this.IsCountingUpwards = IsCountingUpwards;
		this.Duration = Duration;
		this.CurrentTime = 0;
	}
	Reset() {
		this.CurrentTime = 0;
	}
	GetCurrentTime() {
		return this.CurrentTime;
	}
	Start() {
		super.Start();
		this.Reset();
	}
	Update(DeltaTime) {
		super.Update(DeltaTime);
		this.CurrentTime += DeltaTime;
		if (this.CurrentTime >= this.Duration) this.Trigger();
	}
	Trigger() {
		this.SetTickEnabled(false);
		this.Reset();
		this.Owner.TriggerTimer(this);
	}
	End() {
		super.End();
		this.Reset();
	}
}

class GTUIBinding extends GTBaseObject {
	constructor(
		Owner,
		SubObjects = new Map([]),
		InitValue = "0",
		BindingType = UIBindingType.VALUE,
		Template = (NewValue) => `<input type="text" id="${this.SelfID}" value=${NewValue} />`,//`<div id="${this.SelfID}">${Value}</div>`,
		Validate = (NewValue, OldValue) => NewValue,
		HostID = "ins-target",
		SelfID = "test-id",
	) {
		super(Owner, SubObjects);
		this.InitValue = InitValue;
		this.BindingType = BindingType;
		this.Template = Template;
		this.Validate = Validate;
		this.HostID = HostID;
		this.SelfID = SelfID;
		this.HostElem;
		this.ThisElem;
		this.LastValue = this.InitValue;
		this.Listener = () => { this.TryUpdate() };
		/*this.Init();
	}
	Init() {*/
		this.HostElem = document.querySelector(`#${this.HostID}`);
		this.HostElem.insertAdjacentHTML("beforeend", this.Template(this.InitValue));
		this.ThisElem = () => { return document.querySelector(`#${this.SelfID}`) };
		if (this.BindingType === UIBindingType.VALUE) this.ThisElem().addEventListener("change", this.Listener);
	}
	SetValue(NewValue) {
		this.LastValue = NewValue;
		switch (this.BindingType) {
			case UIBindingType.INNERTEXT:
				this.ThisElem().innerText = NewValue;
			break;
			case UIBindingType.VALUE:
				this.ThisElem().value = NewValue;
			break;
		}
	}
	GetValue() {
		switch (this.BindingType) {
			case UIBindingType.INNERTEXT:
				return this.ThisElem().innerText;
			break;
			case UIBindingType.VALUE:
				return this.ThisElem().value;
			break;
		}
		return null;
	}
	TryUpdate() {
		let NewValue = this.Validate(this.GetValue(), this.LastValue);
		console.log(`try update - last val: ${this.LastValue} :: newval: ${NewValue}`);
		this.SetValue(NewValue);
		if (this.Owner) if(this.Owner.UpdateValue) this.Owner.UpdateValue(this, NewValue);
	}
	ShowHide(IsShowing) {
		if (IsShowing) this.ThisElem().classList.add("hide");
		else this.ThisElem().classList.remove("hide");
	}
	Release(BaseObj) {
		super.Release(BaseObj);
		this.ThisElem().removeEventListener("change", this.Listener);
		this.ThisElem().remove();
	}
}

class GTConfigProperty extends GTBaseObject { // basically a wrapper for setting up UIBinding form DOM elements.
	constructor(
		Owner,
		SubObjects = new Map(),
		DisplayName,
		Type,
		IsReadOnly,
		DefaultValue,
		ValMin,
		ValMax,
		Options, // for radio or select
	) {
		super(Owner, SubObjects);
		this.DisplayName = DisplayName;
		this.Type = Type;
		this.IsReadOnly = IsReadOnly;
		this.DefaultValue = DefaultValue;
		this.ValMin = ValMin;
		this.ValMax = ValMax;
		this.Options = Options;
	}
	InitBindings() {} //this.SubObjects.set(key,val) } // instantiate UIBinding(s) to this.SubObjects. override this in subclasses.
}

// todo: impl config property subclasses for each EntryType.


/* class deprecated_gtRunTimer {
	constructor(
		isCountingDown = true,
		duration = 300000, // 300000ms = 5 mins
		name = "timer",
		isActive = false,
		tickResolution = TickInterval.EVERYSECOND, // in milliseconds
		onStart = () => { console.log("onStart"); },
		onTick = (deltaTime) => { console.log("onTick" + deltaTime); },
		onEnd = () => { console.log("onEnd"); }
	) {
		this.isCountingDown = isCountingDown;
		this.name = name;
		this.duration = duration;
		this.isActive = isActive;
		this.tickResolution = tickResolution;
		this.currentStartTime = 0;
		this.lastTickTime = 0;
		this.onStart = onStart;
		this.onTick = onTick;
		this.onEnd = onEnd;
		this._intervalId = null; // private property for our internal ticking loop
	}

	// Returns the current elapsed time (or remaining time if counting down)
	GetCurrentTime() {
		let elapsed = performance.now() - this.currentStartTime;
		return this.isCountingDown ? this.duration - elapsed : elapsed;
	}

	// Internal method called on each tick
	tick() {
		console.log("tick");
		// If the timer is not active, do nothing.
		if (!this.isActive) return;
		
		const currentTime = this.GetCurrentTime();
		// Here you could add code to update a display or trigger an event per tick
		this.onTick(currentTime);

		// Check if the timer has reached its end.
		if (this.isCountingDown && currentTime <= 0) {
			this.Stop();
			this.onEnd();
		} else if (!this.isCountingDown && currentTime >= this.duration) {
			this.Stop();
			this.onEnd();
		}
	}

	// Start or resume the timer.
	Play() {
		if (!this.isActive) {
			// Set the start time if this is the first play
			if (this.currentStartTime === 0) {
				this.currentStartTime = performance.now();
				this.onStart();
			}
			this.isActive = true;
			// Start a recurring interval to update the timer
			this._intervalId = setInterval(() => this.tick(), this.tickResolution);
		}
	}

	// Pause the timer without resetting it.
	Pause() {
		this.isActive = false;
		if (this._intervalId !== null) {
			clearInterval(this._intervalId);
			this._intervalId = null;
		}
	}

	// Stop the timer entirely (pausing and clearing the interval)
	Stop() {
		this.isActive = false;
		if (this._intervalId !== null) {
			clearInterval(this._intervalId);
			this._intervalId = null;
		}
		// Optionally, you could reset currentStartTime here if desired:
		// this.currentStartTime = 0;
	}

	// Reset the timer start time to the current moment.
	Restart() {
		this.currentStartTime = performance.now();
	}

	// Restart and then start ticking immediately.
	PlayFromStart() {
		this.Stop();
		this.Restart();
		this.Play();
	}
} */

/*class gtRunTimer {
	constructor(
		name = "timer",
		duration = 300000,
		isCountingDown = true,
		isActive = false,
		tickResolution = TickResolution.EVERYSECOND,
		currentStartTime = 0,
		execWhenDone = () => {},
	) {
		this.name = name;
		this.duration = duration;
		this.isCountingDown = isCountingDown;
		this.isActive = isActive;
		this.tickResolution = tickResolution;
		this.currentStartTime = currentStartTime;
		this.execWhenDone = execWhenDone;
	}
	GetCurrentTime() {
		let elapsed = performance.now() - this.currentStartTime;
		if (this.isCountingDown) return this.duration - elapsed;
		else return elapsed;
	}
	Play() {
		this.isActive = true;
	}
	Pause() {
		this.isActive = false;
	}
	Restart() {
		this.currentStartTime = performance.now();
	}
	PlayFromStart() {
		this.Restart();
		this.Play();
	}
	Stop() {
		this.isActive = false;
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
	}
};*/

// 03 specific framework classes

/*
todo: impl game state classes: game state, team state, objective state subclasses for each ObjectiveType. each has their own UI bindings.
re-impl some existing code such as gtTeamState, as a GTBaseObject instead.
focus on game state first, THEN worry about config. ideally game state should also encapsulate the config UIBindings and Properties.
use property name matching via strings. normally we would use FName or something similar since string matching is slow, but JS gives zero fucks.

figure out game state structure!:
container
∟ universal game component
	∟ configprop time limit
	∟ configprop score limit
	∟ configprop countdown
	∟ configprop teams
	∟ configprop objective type
	∟ status & progress bar
	∟ game timer
	∟ countdown timer
	∟ foreach team score
∟ gametype-specific component (TDM example)
	∟ configprop foreach_allowedteam action respawn
∟ gametype-specific component (KOTH example)
	∟ configprop usable by teams
	∟ configprop starting team
	∟ configprop time to cap
	∟ configprop can only cap once
	∟ configprop neutralize before cap
	∟ configprop points for cap
	∟ configprop ownership score per second
	∟ foreach_allowedteam action capture
	∟ 

separate game state console with progress bar? or not...

*/

class GTGameContainer extends GTBaseObject {
	constructor(
		Owner,
		SubObjects = new Map([
			["GameState", new GTGameState()],
			["TeamState", new GTTeamState()],
			["ObjectiveState", new GTObjectiveState()],
		]),
	) {
		super(Owner, SubObjects);
	}
}

class GTGameState extends GTBaseObject {
	constructor(
		Owner,
		SubObjects = new Map(),
	) {
		super(Owner, SubObjects);
	}
}

class GTTeamState extends GTBaseObject {
	constructor(
		Owner,
		SubObjects = new Map([]),
	) {
		super(Owner, SubObjects);
	}
}

class GTObjectiveState extends GTBaseObject {
	constructor(
		Owner,
		SubObjects = new Map([]),
	) {
		super(Owner, SubObjects);
	}
}

// 03b old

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
		return `<p>test: ${this.name}, ${this.type}, ${this.value}</p>`;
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

class gtTimerSpec {
	constructor(
		//name = "Game Timer",
		duration = "600000",
		trigger = TriggerType.START,
		useFineUpdate = false,
		isCountingDown = true,
		assignedToTeams = [Team.ANY],
	) {
		//this.name = name;
		this.duration = duration;
		this.trigger = trigger;
		this.useFineUpdate = useFineUpdate;
		this.isCountingDown = isCountingDown;
		this.assignedToTeams = assignedToTeams;
	}
};

class gtGameComponent {
	constructor(
		parent,
		name = "GameComponent",
		entries = new Map(),// new Map(["", new gtEntry()]),
		values = new Map(),// new Map(["", null]),
		actions = new Map(),
		timers = new Map(),
	) {
		this.parent = parent;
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
		parent,
		name = "gcUniversal",
		entries = new Map([
			["gameName", new gtEntry("Game Name", EntryType.STRING, true, "New Game", null, null, null)],
			["gameType", new gtEntry("Game Type", EntryType.SELECT, true, ObjectiveType.NONE, null, null, null)],
			["countdown", new gtEntry("Countdown", EntryType.TIMEMMSS, false, 5000, 0, -1, null)],
			["timeLimit", new gtEntry("Time Limit", EntryType.TIMEHHMMSS, false, 600000, 0, -1, null)],
			["scoreLimit", new gtEntry("Score Limit", EntryType.RANGEDINT, false, 10, 0, -1, null)],
			["teams", new gtEntry("Teams", EntryType.Team, true, [Team.RED, Team.BLUE], null, null, null)]
		]),
		values,
		actions = new Map([
			// ["Action", new gtAction()]
		]),
		timers = new Map([
			["Game Timer", new gtTimerSpec(600000, TriggerType.START, false, true)]
		]),
	) {
		super(parent, name, entries, values, actions, timers);
	}
	gameTypeUpdated(newGameType) {
		this.parent.setGameType(newGameType);
	}
};

class gcTDM extends gtGameComponent {
	constructor(
		parent,
		name = "TDM",
		entries = new Map(),
		values,
		actions = new Map([
			["Respawn", new gtAction([Team.ANY], TriggerType.ENDACTIONSUCCESS, ActionEffect.DECREMENTSCORE, () => { console.log("Respawn"); })],
		]),
		timers = new Map(),
	) {
		super(parent, name, entries, values, actions, timers);
	}
}

class gcHillPost extends gtGameComponent {
	constructor(
		parent,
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
		values,
		actions = new Map([
			["CapHill", new gtAction([Team.ANY], TriggerType.ENDACTIONSUCCESS, ActionEffect.DECREMENTSCORE, () => { console.log("Respawn"); })],
		]),
		timers = new Map(),
	) {
		super(parent, name, entries, values, actions, timers);
	}
};

// 04 state objects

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
			["universal", new gcUniversal(this)]
		]),
	) {
		this.teamState = teamState;
		this.gameComponents = gameComponents;
		this.runTimers = new Map();
	}
	setGameType(newGameType) {
		
	}
	initRunTimers() {
		for (const [gcName, gameComponent] of this.gameComponents) {
			for (const [timerName, timer] of gameComponent.timers) {
				console.log(timerName);
				//this.runTimers.set(timerName, new gtRunTimer(
			}
		}
	}
};

// 05 statics

class gtUIStatics {
	/*static genHTML(entry) {
		return entry.getFormHTML();
	};*/
	static Test = 0;
};

class gtGameStatics {
	
};


// 06 app

class gtApp {
	constructor() {
		this.GameState = new gtGameState();
	}
	run() {
		
	}
};

document.addEventListener("DOMContentLoaded", () => {
	/* const myComponent = new GenericComponent("Hello, World!");
	myComponent.mount(document.body);

	// Later, when you want to update the data and display:
	setTimeout(() => {
	  myComponent.setValue("Updated Value!");
	}, 2000); */
	let App = new gtApp();
	App.run();
});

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