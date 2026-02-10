/*
GameTime3 - Game Timer & Configuration System
Main application file (~4000 lines)

Contents:
00 - Overloads, Shortcuts, Helpers, Statics (~10-130)
     Prototype extensions, DOM shortcuts, helper functions, static utilities

01 - Enums & Globals (~130-415)
     GameState, Team, ObjectiveType, AppPage, UIValueSource, UIBindingType,
     TriggerAction, TriggerType, ValidationFunction, UIBindingTypeTemplate

02 - Base Framework Classes (~415-740)
     gtTimer, gtUIBinding, gtComponent, gtModule

03 - Specific Framework Classes (~740-1060)
     gtConfigManager, gtGameManager

04 - Implemented Game Mode Classes (~1060-3975)
     gmUniversal, gmTDM, gmKOTH, gmDisarm, gm3T

05 - Application (~4020-4040)
     gtApp, initialization
*/

// 00 overloads, shortcuts, helpers, statics
HTMLElement.prototype.show = function() { this.classList.remove('hide'); }
HTMLElement.prototype.hide = function() { this.classList.add('hide'); }
if (!('contains' in String.prototype)) { // String.contains() function
	String.prototype.contains = function(str, startIndex = 0) {
		return ''.indexOf.call(this, str, startIndex) !== -1;
	};
}
if (!('clamp' in Math)) Math.clamp = function(val, min, max) {
	if (val < min) return min;
	else if (val > max) return max;
	else return val;
}
Array.prototype.isValidIndex = function(index) { return (index in this) }
Array.prototype.sum = function(selector) {
	if (typeof selector !== 'function') {
		selector = function(item) { return item; }
	}
	let sum = 0;
	for (let i = 0; i < this.length; i++) {
		sum += parseFloat(selector(this[i]));
	}
	return sum;
}
Array.prototype.highestIndexes = function() {
	let maxVal = -1;
	let maxIndex = [0];
	for (let i = 0; i < this.length; i++) {
		if (this[i] > maxVal) {
			maxVal = this[i];
			maxIndex = [i];
		}
		else if (this[i] === maxVal) {
			maxIndex.push(i);
		}
	}
	return maxIndex;
}
const $ = document.querySelector.bind(document);
const $$ = document.querySelectorAll.bind(document);
const $id = document.getElementById.bind(document);
getNestedValue = (obj, keys) => {
	return keys.reduce((current, key) => {
		return current ? current[key] : undefined;
	}, obj);
}
getKeysAsArray = (obj) => {
	let arr = [];
	Object.keys(obj).forEach(key => {
		arr.push(key);
	});
	return arr;
}
getValuesAsArray = (obj) => {
	let arr = [];
	Object.values(obj).forEach(key => {
		arr.push(key);
	});
	return arr;
}
extractObj = (source) => {
	let newObj = {};
	Object.keys(source).forEach(key => {
		const currentObj = source[key];
		if (currentObj && typeof currentObj.getValue === 'function') {
			newObj[key] = currentObj.getValue();
		}
	});
	return newObj;
}
setObjData = (source, destination) => {
	Object.keys(source).forEach(key => {
		if (typeof destination[key].setValue === 'function')
		destination[key].setValue(source[key]);
	});
}
resetObjData = (destination) => {
	Object.keys(destination).forEach(key => {
		if (typeof destination[key].setToDefault === 'function')
		destination[key].setToDefault();
	});
}
getKeyByValue = (object, value) => {
	return Object.keys(object).find(key => object[key] === value);
}
const timeFormatMap = [1, 60, 3600, 86400, 604800]; //second, minute, hour, day, week
formatTimeFromSecs = (time, count = 3) => {
	count = Math.clamp(count, 1, 5);
	let formattedTime = [];
	let addNext = 0;
	for (let i = 0; i < count; i++) {
		let useVal = 0;
		const factor = timeFormatMap[count-1-i];
		useVal = Math.floor(time / factor);
		formattedTime.push(useVal);
		time -= useVal * factor;
	}
	formattedTime.reverse();
	return formattedTime;
}
secondsFromFormattedTime = (timeArr) => {
	let secs = 0;
	for (let i = 0; i < timeArr.length; i++) {
		let multiplier = timeFormatMap[i] ?? NaN;
		secs += timeArr[i] * multiplier;
	}
	return secs;
}
millisFromFormattedTime = (timeArr) => {
	return secondsFromFormattedTime(timeArr) * 1000;
}
formatStringFromTimeArray = (timeArr) => {
	let str = '';
	for (let i = timeArr.length-1; i >= 0; i--) {
		const adder = (i < timeArr.length-1) ? ':' : '';
		str = str.concat(adder+timeArr[i].toFixed(0).padStart(2,'0'));
	}
	return str;
}
/* isButton = (elem) => {

} */

// 01 enums & globals

const TriggerAction = Object.freeze({
	STOP: 'Stop',
});

const Team = Object.freeze({
	RED: 'Red',
	BLUE: 'Blue',
	GREEN: 'Green',
	YELLOW: 'Yellow',
});

const TeamAccessRule = Object.freeze({
	NONE: 'None',
	ANY: 'Any',
	ATTACKERS: 'Attackers',
	DEFENDERS: 'Defenders',
});

/*const StartingTeam = Object.freeze({

});*/

const ObjectiveType = Object.freeze({
	NONE: 'None, Timer Only',
	TDM: 'Team Deathmatch',
	HILLPOST: 'Hill / Outpost',
	DISARM: 'Disarm',
	TTT: 'Trouble in Traitor Town',
});

const ObjectiveTypeClass = Object.freeze({
	NONE: (owner) => new gtModule(owner),
	TDM: (owner) => new gmTDM(owner),
	HILLPOST: (owner) => new gmKOTH(owner),
	DISARM: (owner) => new gmDisarm(owner),
	TTT: (owner) => new gm3T(owner),
});

const TimeUnit = Object.freeze({
	MILLISECOND: 'Millisecond',
	SECOND: 'Second',
	MINUTE: 'Minute',
	HOUR: 'Hour',
});

const UISyncMode = Object.freeze({
	TOUI: 'ToUI',
	TODATA: 'ToData',
	BOTH: 'Both',
});

const UIValueSource = Object.freeze({
	INNERTEXT: 'InnerText',
	VALUE: 'Value',
	CSSWIDTH: 'CSSWidth',
	OTHER: 'Other',
	AUTO: 'Auto',
	MULTIVALUE: 'MultiValue',
	MULTIINNERTEXT: 'MultiInnerText',
	CHECKED: 'Checked',
	MULTICHECKED: 'MultiChecked',
});

const UIBindingType = Object.freeze({
	TIMEHHMMSS: 'Time HH:MM:SS',
	TIMEMMSS: 'Time MM:SS',
	TIMESS: 'Time Seconds',
	STRING: 'String',
	RANGEDINT: 'Ranged Int',
	BOOLEAN: 'Boolean',
	SELECT: 'Select',
	BUTTON: 'Button',
	STATUSBAR: 'StatusBar',
	SIMPLE: 'Simple',
});

const UIBindingTypeValueSource = Object.freeze({
	TIMEHHMMSS: UIValueSource.MULTIVALUE,
	TIMEMMSS: UIValueSource.MULTIVALUE,
	TIMESS: UIValueSource.VALUE,
	STRING: UIValueSource.VALUE,
	RANGEDINT: UIValueSource.VALUE,
	BOOLEAN: UIValueSource.VALUE,
	SELECT: UIValueSource.VALUE,
	BUTTON: UIValueSource.INNERTEXT,
	STATUSBAR: UIValueSource.CSSWIDTH,
	SIMPLE: UIValueSource.INNERTEXT,
});

const UIBindingTypeTemplate = Object.freeze({
	TIMEHHMMSS: (params) => `
		<label id='${params.containerID}' class='line-item'>
			<span class='label'>${params.displayName}</span>
			<span class='li-time'>
				<input type='number' id='${params.selfID}_hrs' min='0' max='24' value='${params.value[2]}' /><span>h</span>
				<span class='li-time-sep'>:</span>
				<input type='number' id='${params.selfID}_mins' min='0' max='59' value='${params.value[1]}' /><span>m</span>
				<span class='li-time-sep'>:</span>
				<input type='number' id='${params.selfID}_secs' min='0' max='59' value='${params.value[0]}' /><span>s</span>
			</span>
		</label>
		`,
	TIMEMMSS: (params) =>
		`
		<label id='${params.containerID}' class='line-item'>
			<span class='label'>${params.displayName}</span>
			<span class='li-time'>
				<input type='number' id='${params.selfID}_mins' min='0' max='59' value='${params.value[1]}' /><span>m</span>
				<span class='li-time-sep'>:</span>
				<input type='number' id='${params.selfID}_secs' min='0' max='59' value='${params.value[0]}' /><span>s</span>
			</span>
		</label>
		`,
	TIMESS: (params) =>
		`
		<label id='${params.containerID}' class='line-item'>
			<span class='label'>${params.displayName}</span>
			<span class='li-time'>
				<input type='number' id='${params.selfID}' min='0' max='59' value='${params.value}' /><span>s</span>
			</span>
		</label>
		`,
	STRING: (params) =>
		`
		<label id='${params.containerID}' class='line-item'>
			<span class='label'>${params.displayName}</span>
			<input type='text' id='${params.selfID}' value='${params.value}' />
		</label>
		`,
	RANGEDINT: (params) =>
		`
		<label id='${params.containerID}' class='line-item'>
			<span class='label'>${params.displayName}</span>
			<input type='number' id='${params.selfID}' min=${params.min} max=${params.max} value='${params.value}' />
		</label>
		`,
	BOOL: (params) =>
		`
		<label id='${params.containerID}' class='line-item wb wb-switch'>
			<span class='label'>${params.displayName}</span>
			<input type='checkbox' id='${params.selfID}' ${params.value ? `checked` : ``} /><span class='wb'></span>
		</label>
		`,
	SELECT: (params) =>
		`
		<label id='${params.containerID}' class='line-item'>
			<span class='label'>${params.displayName}</span>
			<select type='checkbox' id='${params.selfID}'>
			${params.options.map(option => `<option value='${option}'>${option}</option>`).join('')}
			</select>
		</label>
		`,
	CHECKBOXES: (params) =>
		`
		<div id='${params.containerID}' class='line-item'>
			<span class='label'>${params.displayName}</span>
			<ul id='${params.selfID}'>
			${params.options.map(option => `<label class='wb wb-check'>${option}<input type='checkbox' name='${params.selfID}' value='${option}' ${params.value && params.value.includes(option) ? 'checked' : ''} /></label>`).join('')}
			</ul>
		</div>
		`,
	TEAMCHECKBOXES: (params) =>
		`
		<div id='${params.containerID}' class='line-item'>
			<span class='label'>${params.displayName}</span>
			<ul id='${params.selfID}'>
			${Object.values(Team).map(team => `<label class='wb wb-check team-${team.toLowerCase()}'>${team}<input type='checkbox' name='${params.selfID}' value='${team}' ${params.value && params.value.includes(team) ? 'checked' : ''} /></label>`).join('')}
			</ul>
		</div>
		`,
	BUTTON: (params) =>
		`
		<label id='${params.containerID}'><button id='${params.selfID}'>${params.value}</button></label>
		`,
	STATUSBAR: (params) =>
		`
		`,
	SIMPLE: (params) =>
		`
		<div id='${params.containerID}'><${params.tag} id='${params.selfID}'>${params.value}</${params.tag}></div>
		`,
});

const GameComponentType = Object.freeze({
	OBJECTIVESTATUSBAR: 'Objective Status Bar',
	SCOREBOARD: 'Scoreboard',
	SCOREBOARDTEAMSECTION: 'Scoreboard Team Section',
	ACTION: 'Action',
});

const GameComponentTypeTemplate = Object.freeze({
	GLOBALTIMER: (params) => `
		<div id='${params.selfID}>${params.value}</div>
	`,
	OBJECTIVESTATUSBAR: (params) => `
		<div id='${params.containerID}' class='prog-meter'>
			<div id='' class='prog-bar' style='width: ${params.progBarPercentage}%'></div>
			<div id='' class='status'>${params.newValue}</div>
		</div>
	`,
	SCOREBOARD: (params) => `
		<div id='${params.containerID}' class='scoreboard'>
			<div id='${params.selfID}' class='game_timer'></div>
		</div>
	`,
	SCOREBOARDTEAMSECTION: (params) => `
		<div id='${params.containerID}' class='scoreboard-section ${params.team}'>
			<span class='team'>${params.team}</span>
			<span class='score'>${params.score}</span>
		</div>
	`,
	ACTION: (params) => `
		<button id='${params.containerID}' class='large ${params.team}'>${params.newValue}</button>
	`,
});

const AppPage = Object.freeze({
	LOAD: 'load',
	CONFIG: 'config',
	GAME: 'game',
});

const TriggerType = Object.freeze({
	START: 'OnStart',
	UPDATECOARSE: 'OnUpdateCoarse', // every second
	UPDATEFINE: 'OnUpdateFine', // every frame
	BEGINACTION: 'OnBeginAction',
	ENDACTIONSUCCESS: 'OnEndActionSuccess',
	ENDACTIONFAILURE: 'OnEndActionFailure',
	//END: 'OnEnd',
});

const ActionEffect = Object.freeze({
	INCREMENTSCORE: 'IncrementScore',
	DECREMENTSCORE: 'DecrementScore',
	ENDTIMER: 'EndTimer',
	SPEEDUPTIMER: 'SpeedUpTimer',
	CUSTOM: 'Custom',
});

const ActionInstancing = Object.freeze({
	UNIVERSAL: 'Universal',
	BYTEAM: 'ByTeam'
});

const GameState = Object.freeze({
	STOPPED: 'Stopped',
	PLAYING: 'Playing',
	PAUSED: 'Paused',
});

// Audio Hook System
// Configure announcer audio clips for game events (e.g., Halo, Counter-Strike style).
// Place audio files in the 'audio/' folder, then set file paths below.
// Team-qualified keys (e.g., 'team_win_red') override the base key ('team_win').
// Empty string = no audio for that hook.

const AudioHook = Object.freeze({
	// Universal
	GAME_START: 'game_start',             // After countdown ends, game begins
	GAME_OVER: 'game_over',               // Any game end (always plays last)
	COUNTDOWN_TICK: 'countdown_tick',     // Each countdown second (3... 2... 1...)
	// TDM
	RESPAWN_WAVE: 'respawn_wave',         // Rolling respawn wave fires
	// KOTH
	HILL_CAPTURED: 'hill_captured',       // Team captures the objective
	HILL_NEUTRALIZED: 'hill_neutralized', // Objective ownership removed
	HILL_CONTESTED: 'hill_contested',     // Enemy begins neutralizing
	NEAR_SCORE_LIMIT: 'near_score_limit', // Team within 30pts of score limit
	// Disarm
	BOMB_ARMED: 'bomb_armed',             // Device fully armed
	BOMB_DISARMED: 'bomb_disarmed',       // Device fully disarmed
	BOMB_DETONATED: 'bomb_detonated',     // Device detonated
	// Win conditions (TEAM_WIN supports qualifier: 'team_win_red', 'team_win_blue', etc.)
	TEAM_WIN: 'team_win',
	ATTACKERS_WIN: 'attackers_win',
	DEFENDERS_WIN: 'defenders_win',
	TRAITORS_WIN: 'traitors_win',
	INNOCENTS_WIN: 'innocents_win',
	DRAW: 'draw',
});

// User-editable audio file mapping.
// Set values to relative file paths, e.g., 'audio/game_start.mp3'
// Add team-qualified keys for team-specific clips (checked first, falls back to base).
const AudioHookConfig = {
	// -- Universal --
	game_start: '',
	game_over: '',
	countdown_tick: '',
	// -- TDM --
	respawn_wave: '',
	// -- KOTH --
	hill_captured: '',        // Generic capture clip
	hill_captured_red: '',    // Team-specific overrides
	hill_captured_blue: '',
	hill_captured_green: '',
	hill_captured_yellow: '',
	hill_neutralized: '',
	hill_contested: '',
	near_score_limit: '',
	// -- Disarm --
	bomb_armed: '',
	bomb_disarmed: '',
	bomb_detonated: '',
	// -- Win conditions --
	team_win: '',             // Generic fallback: "Team wins!"
	team_win_red: '',         // Team-specific: "Red team wins!"
	team_win_blue: '',
	team_win_green: '',
	team_win_yellow: '',
	attackers_win: '',
	defenders_win: '',
	traitors_win: '',
	innocents_win: '',
	draw: '',
};

const TickInterval = Object.freeze({
	EVERYFRAME: 0, // in milliseconds
	EVERYSECOND: 1000,
});

const ValidationFunction = Object.freeze({
	NONE: (newValue, oldValue) => {
		return newValue;
	},
	NUMBER: (newValue, oldValue) => {
		let newNumber = Number(newValue);
		if (newNumber) return newNumber;
		else return oldValue;
		//let Regex = new RegExp('/^\d+$/');
	},
	UINT: (newValue, oldValue) => {
		let newNumber = ValidationFunction.NUMBER(newValue, oldValue);
		if (newNumber < 0) return 0;
		return Math.round(newNumber);
	},
	STRING: (newValue, oldValue) => {
		return ValidationFunction.NONE;
	},
	BOOL: (newValue, oldValue) => {
		return newValue ? true : false;
	},
});

const IsValid = (val) => val != undefined && val != null;

const DefaultPresets = [];

const PresetBtnTemplate = (params) => `
<button id='${params.selfID}'>${params.displayName}</button>
`;

SetPage = (page) => {
	Object.keys(AppPage).forEach(key => {
		$id(AppPage[key]).hide();
	});
	$id(page).show();
}

// 02 base framework classes

// Audio queue for announcer clips. Plays queued audio files sequentially.
// Usage: audioQueue.fire(AudioHook.GAME_START) or audioQueue.fire(AudioHook.TEAM_WIN, 'Red')
class gtAudioQueue {
	constructor() {
		this.queue = [];
		this.isPlaying = false;
		this.currentAudio = null;
		this.muted = false;
	}

	// Queue an audio clip for a hook. Qualifier enables team-specific lookups:
	// fire('team_win', 'Red') → tries 'team_win_red' first, falls back to 'team_win'.
	fire(hookName, qualifier = null) {
		if (this.muted) return;
		const qualifiedKey = qualifier
			? hookName + '_' + qualifier.toLowerCase()
			: null;
		const path = (qualifiedKey && AudioHookConfig[qualifiedKey])
			|| AudioHookConfig[hookName];
		if (!path) return;
		this.queue.push(path);
		if (!this.isPlaying) this.playNext();
	}

	playNext() {
		if (this.queue.length === 0) {
			this.isPlaying = false;
			this.currentAudio = null;
			return;
		}
		this.isPlaying = true;
		const path = this.queue.shift();
		this.currentAudio = new Audio(path);
		this.currentAudio.onended = () => this.playNext();
		this.currentAudio.onerror = () => this.playNext();
		this.currentAudio.play().catch(() => this.playNext());
	}

	clear() {
		this.queue = [];
		if (this.currentAudio) {
			this.currentAudio.pause();
			this.currentAudio = null;
		}
		this.isPlaying = false;
	}
}

class gtTimer {
	constructor(
		owner,
		duration,
		isCountingDown = true,
		name = 'timer',
		startActive = false,
		onStart = () => {},
		onTick = () => {},
		onEnd = () => {},
	) {
		this.owner = owner;
		this.duration = duration;
		this.isCountingDown = isCountingDown;
		this.name = name;
		this.onStart = onStart;
		this.onTick = onTick;
		this.onEnd = onEnd;

		this.elapsed = 0;
		this.interval = null;
		this.completedNaturally = false;
		if (startActive) this.play();
	}
	getElapsed() {
		if (!this.isCountingDown) return this.elapsed;
		return this.duration - this.elapsed;
	}
	tick() {
		this.onTick();
		if (this.elapsed >= this.duration) {
			this.completedNaturally = true;
			this.pause();
			this.onEnd();
			return;
		}
		this.elapsed++;
	}
	play() {
		if (this.interval) return;
		if (this.elapsed <= 0) this.onStart();
		this.tick();
		this.interval = setInterval(() => this.tick(), 1000);
	}
	pause() {
		if (this.interval !== null) {
			clearInterval(this.interval);
			this.interval = null;
		}
	}
	stop() {
		this.pause();
		this.reset();
		// Don't call onEnd if manually stopped - only tick() calls onEnd on natural completion
	}
	triggerAction(action) {
		if (this.owner) if (typeof this.owner.triggerAction === 'function') {
			this.owner.triggerAction(action);
			return;
		}
		this.stop();
	}
	reset() {
		this.elapsed = 0;
		this.completedNaturally = false;
	}
	playFromStart() {
		this.stop();
		this.reset();
		this.play();
	}
}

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
	∟ foreach_allowedteam action respawn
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

finish this shit: bottom-up, or top-down, don't give a fuck

*/
class gtUIBinding {
	constructor(
		owner,
		valueSource = UIValueSource.INNERTEXT,
		templateParams = {
			containerID: '',
			selfID: 'default_self_id',
			displayName: '',
			value: '', // or array for time fields.
			min: '',
			max: '',
			options: [''],
			tag: 'div',
		},
		template = (params) => `<div id='${params.containerID}'>${params.displayName} <input type='text' id='${params.selfID}+_input' value='${params.value}' /></div>`,
		validate = (newValue, oldValue) => newValue,
		hostID = 'default_host_id',
		buttonOnClick = () => {},
		onValueChange = () => {},
		buttonClickHold = false,
	) {
		this.owner = owner;
		this.valueSource = valueSource;
		this.templateParams = templateParams;
		this.template = template;
		this.validate = validate;
		this.hostID = hostID;
		this.buttonOnClick = buttonOnClick;
		this.onValueChange = onValueChange;
		this.buttonClickHold = buttonClickHold;

		this.hostElem;
		this.thisElem;
		this.containerElem;
		this.lastValue;
		this.changeListener = () => { this.tryUpdate() }
		this.hostElem = $id(this.hostID);
		this.defaultValue = templateParams.value;
		if (this.hostElem) {
			this.hostElem.insertAdjacentHTML('beforeend', this.template(this.templateParams));
			this.thisElem = $id(this.templateParams.selfID);
			this.containerElem = $id(this.templateParams.containerID);
			if (this.valueSource == UIValueSource.MULTIVALUE) {
				this.thisElem = [];
				if ($id(this.templateParams.selfID+'_secs')) this.thisElem.push($id(this.templateParams.selfID+'_secs'));
				if ($id(this.templateParams.selfID+'_mins')) this.thisElem.push($id(this.templateParams.selfID+'_mins'));
				if ($id(this.templateParams.selfID+'_hrs')) this.thisElem.push($id(this.templateParams.selfID+'_hrs'));
				if (this.valueSource === UIValueSource.VALUE) {
					for (const item of this.thisElem) {
						item.addEventListener('change', this.changeListener);
					}
				}
				return;
			}
			if (this.valueSource == UIValueSource.MULTICHECKED) {
				// thisElem is the UL container, checkboxes are queried by name
				this.thisElem = $id(this.templateParams.selfID);
				if (this.thisElem) {
					const checkboxes = this.thisElem.querySelectorAll('input[type="checkbox"]');
					for (const cb of checkboxes) {
						cb.addEventListener('change', this.changeListener);
					}
				}
				return;
			}
			if (this.valueSource === UIValueSource.VALUE && this.thisElem) {
				this.thisElem.addEventListener('change', this.changeListener);
			}
			if (!buttonClickHold && this.thisElem/*  && isButton(thisElem) */) this.thisElem.addEventListener('click', this.buttonOnClick);
		}
		if (!this.hostElem) console.error('No valid hostElem in '+this);
		if (!this.thisElem) console.error('No valid thisElem in '+this);
	}
	setValue(newValue) {
		this.lastValue = newValue;
		if (!this.thisElem) return;
		if (!IsValid(newValue)) return;
		//this.templateParams.value = newValue;
		//this.thisElem.outerHTML = this.template(this.templateParams);
		//return;
		if (this.thisElem.type === 'checkbox') {
			this.thisElem.checked = newValue;
			return;
		}
		if (this.valueSource === UIValueSource.MULTIVALUE || this.valueSource === UIValueSource.MULTIINNERTEXT) {
			for (let i = 0; i < this.thisElem.length; i++) {//(const elem of this.thisElem) {
				if (i >= newValue.length) return;
				switch (this.valueSource) {
					case UIValueSource.MULTIINNERTEXT:
						this.thisElem[i].innerText = newValue[i];
					break;
					case UIValueSource.MULTIVALUE:
						this.thisElem[i].value = newValue[i];
					break;
				}
			}
			return;
		}
		if (this.valueSource === UIValueSource.MULTICHECKED) {
			// newValue is array of checked values
			const checkboxes = this.thisElem.querySelectorAll('input[type="checkbox"]');
			for (const cb of checkboxes) {
				cb.checked = newValue && newValue.includes(cb.value);
			}
			return;
		}
		else {
			switch (this.valueSource) {
				case UIValueSource.INNERTEXT:
					this.thisElem.innerText = newValue;
				break;
				case UIValueSource.VALUE:
					this.thisElem.value = newValue;
				break;
				default:
				break;
			}
		}
		//if (this.owner) if (typeof this.owner.onUpdateValue === 'function') this.owner.onUpdateValue(this, newValue);
		if (typeof this.onValueChange === 'function') this.onValueChange();
	}
	getValue() {
		if (!this.thisElem) return null;
		if (this.thisElem.type === 'checkbox') return this.thisElem.checked;
		if (this.valueSource === UIValueSource.MULTIVALUE || this.valueSource === UIValueSource.MULTIINNERTEXT) {
			let newVal = [];
			for (const elem of this.thisElem) {
				switch (this.valueSource) {
					case UIValueSource.MULTIINNERTEXT:
						newVal.push(elem.innerText);
					break;
					case UIValueSource.MULTIVALUE:
						newVal.push(elem.value);
					break;
				}
			}
			return newVal;
		}
		if (this.valueSource === UIValueSource.MULTICHECKED) {
			const checkedValues = [];
			const checkboxes = this.thisElem.querySelectorAll('input[type="checkbox"]:checked');
			for (const cb of checkboxes) {
				checkedValues.push(cb.value);
			}
			return checkedValues;
		}
		switch (this.valueSource) {
			case UIValueSource.INNERTEXT:
				return this.thisElem.innerText;
			case UIValueSource.VALUE:
				return this.thisElem.value;
			default:
				return null;
		}
	}
	tryUpdate() {
		const newValue = this.getValue();
		if (newValue === this.lastValue) return;
		this.setValue(newValue);
		if (this.owner) if (typeof this.owner.onUpdateValue === 'function') this.owner.onUpdateValue(this, newValue);
	}
	showHide(isShowing) {
		if (!this.thisElem) return;
		if (isShowing) {
			this.thisElem.classList.add('hide');
		} else {
			this.thisElem.classList.remove('hide');
		}
	}
	setToDefault() {
		this.setValue(this.defaultValue);
	}
	remove() {
		if (IsValid(this.thisElem)) if(typeof this.thisElem.remove === 'function') this.thisElem.remove();
		if (IsValid(this.containerElem)) if(typeof this.containerElem.remove === 'function') this.containerElem.remove();
	}
	filterCheckboxes(allowedValues) {
		if (this.valueSource !== UIValueSource.MULTICHECKED) return;
		if (!this.thisElem) return;
		const labels = this.thisElem.querySelectorAll('label');
		for (const label of labels) {
			const checkbox = label.querySelector('input[type="checkbox"]');
			if (checkbox) {
				if (allowedValues.includes(checkbox.value)) {
					label.classList.remove('hide');
				} else {
					label.classList.add('hide');
					checkbox.checked = false;
				}
			}
		}
	}
	filterSelectOptions(allowedValues, alwaysAllowed = []) {
		if (this.valueSource !== UIValueSource.VALUE) return;
		if (!this.thisElem || this.thisElem.tagName !== 'SELECT') return;
		const currentValue = this.thisElem.value;
		let currentValueAllowed = alwaysAllowed.includes(currentValue) || allowedValues.includes(currentValue);

		// Hide/show options
		const options = this.thisElem.querySelectorAll('option');
		for (const option of options) {
			if (alwaysAllowed.includes(option.value) || allowedValues.includes(option.value)) {
				option.classList.remove('hide');
				option.disabled = false;
			} else {
				option.classList.add('hide');
				option.disabled = true;
			}
		}

		// Reset to first allowed value if current selection is no longer allowed
		if (!currentValueAllowed) {
			if (alwaysAllowed.length > 0) {
				this.thisElem.value = alwaysAllowed[0];
			} else if (allowedValues.length > 0) {
				this.thisElem.value = allowedValues[0];
			}
		}
	}
}



// 03 specific framework classes

class gtConfigManager {
	constructor(owner) {
		this.owner = owner;
		SetPage(AppPage.LOAD);
		this.loadPresets();
		$id('btn_new_preset').addEventListener('click', () => this.newPreset());
		$id('btn_paste_preset').addEventListener('click', () => this.pastePreset());
		//$id('btn_edit_preset').addEventListener('click', () => this.editPreset());
		$id('btn_play').addEventListener('click', () => this.goToPlay());
		$id('btn_back_from_config').addEventListener('click', () => this.backFromConfig());
		$id('btn_copy_preset').addEventListener('click', () => this.copyPreset());
		$id('btn_del_preset').addEventListener('click', () => this.deletePreset());
		//$id('btn_save_preset').addEventListener('click', () => this.savePreset());
		$id('btn_delall').addEventListener('click', () => this.delAll());
	}
	presets = [];
	currentPresetIndex = -1;
	reset() {
		this.presets = [];
		this.currentPresetIndex = -1;
	}
	getCurrentPreset() { return this.presets[this.currentPresetIndex]; }
	setCurrentPreset(newPreset) { this.presets[this.currentPresetIndex] = newPreset; }
	presetUI = [];
	loadPresets() {
		try {
			this.presets = JSON.parse(localStorage.getItem('gtPresets'));
		} catch (e) {
			console.error('Failed to load presets from localStorage:', e);
			this.presets = [];
		}
		if (!this.presets) this.presets = [];
		for (const item of this.presetUI) {
			item.remove();
		};
		this.presetUI = [];
		for (let i = 0; i < this.presets.length; i++) {
			let currentPresetUIBinding = new gtUIBinding(
				this,
				UIBindingTypeValueSource.INNERTEXT,
				{
					selfID: 'preset_'+i,
					value: this.presets[i].universal.gameName,
				},
				UIBindingTypeTemplate.BUTTON,
				ValidationFunction.NONE,
				'game_presets'
			);
			currentPresetUIBinding.thisElem.addEventListener('click', () => this.presetClick(i, currentPresetUIBinding.thisElem));
			this.presetUI.push(currentPresetUIBinding);
		};
	}
	presetClick(index, elem) {
		console.log('select preset '+index);
		for (const item of this.presetUI) item.thisElem.classList.remove('selected');
		elem.classList.add('selected');
		this.currentPresetIndex = index;
		if (this.owner) if (this.owner.gameManager) this.owner.gameManager.setCompleteConfig(this.getCurrentPreset());
		SetPage(AppPage.CONFIG);
	}
	newPreset() {
		console.log('new preset @ ' + this.presets.length);
		this.currentPresetIndex = this.presets.length;
		if (this.owner) if (this.owner.gameManager) this.owner.gameManager.resetConfigUI();
		SetPage(AppPage.CONFIG);
	}
	pastePreset() {
		this.cancelTimeout();
		console.log('paste preset');
		navigator.clipboard.readText()
			.then((text) => {
				try {
					this.presets.push(JSON.parse(text));
					this.savePreset(false);
					this.loadPresets();
				} catch (e) {
					console.error('Failed to parse pasted preset:', e);
					alert('Invalid preset data in clipboard.');
				}
			})
			.catch((e) => {
				console.error('Failed to read clipboard:', e);
				alert('Could not access clipboard. Please check permissions.');
			});
	}
	editPreset() {
		//if (this.owner) if (this.owner.gameManager) this.owner.gameManager.setCompleteConfig(this.getCurrentPreset());
		//SetPage(AppPage.CONFIG);
	}
	goToPlay() {
		this.cancelTimeout();
		this.savePreset();
		this.owner.goToPlay();
	}
	backToLoad() {
		this.loadPresets();
		this.currentPresetIndex = -1;
		SetPage(AppPage.LOAD);
	}
	backFromConfig() {
		this.cancelTimeout();
		this.savePreset();
		this.backToLoad();
	}
	/* backFromGame() {
		this.backToLoad();
	} */
	copyPreset() {
		this.cancelTimeout();
		this.savePreset();
		console.log('copy preset');
		const text = JSON.stringify(this.getCurrentPreset());
		navigator.clipboard.writeText(text)
			.catch((e) => {
				console.error('Failed to copy to clipboard:', e);
				alert('Could not copy to clipboard. Please check permissions.');
			});
	}
	savePreset(useCurrent = true) {
		if (useCurrent) {
			let config = this.owner.gameManager.getCompleteConfig();
			if (this.currentPresetIndex in this.presets) this.setCurrentPreset(config);
			else this.presets.push(config);
		}
		try {
			localStorage.setItem('gtPresets', JSON.stringify(this.presets));
		} catch (e) {
			console.error('Failed to save presets to localStorage:', e);
		}
	}
	deletePreset() {
		let index = this.currentPresetIndex;
		this.presets.splice(index, 1);
		try {
			if (this.presets.length <= 0) localStorage.clear();
			else localStorage.setItem('gtPresets', JSON.stringify(this.presets));
		} catch (e) {
			console.error('Failed to update localStorage after delete:', e);
		}
		this.backToLoad();
	}
	delAll() {
		try {
			localStorage.clear();
		} catch (e) {
			console.error('Failed to clear localStorage:', e);
		}
		this.reset();
		this.loadPresets();
	}
	saveTimeoutHandle;
	cancelTimeout() { if (this.saveTimeoutHandle) clearTimeout(this.saveTimeoutHandle); }
	onUpdateValue() {
		console.log('config manager on update value');
		this.cancelTimeout();
		this.saveTimeoutHandle = setTimeout(() => {
			console.log('on save timer exec.');
			this.savePreset();
		}, 1000);
	}
}

class gtGameManager {
	constructor(owner) {
		this.owner = owner;
		$id('btn_back_from_game').addEventListener('click', () => this.backFromGame());
		$id('btn_stop').addEventListener('click', () => this.stop());
		$id('btn_reset').addEventListener('click', () => this.reset());
		$id('btn_start').addEventListener('click', () => this.play());
		$id('btn_resume').addEventListener('click', () => this.play());
		$id('btn_pause').addEventListener('click', () => this.pause());
		$id('btn_audio').addEventListener('click', () => this.toggleAudio());
	}
	audioMuted = false;
	audioQueue = new gtAudioQueue();
	toggleAudio() {
		this.audioMuted = !this.audioMuted;
		this.audioQueue.muted = this.audioMuted;
		const btn = $id('btn_audio');
		if (this.audioMuted) {
			btn.innerHTML = '<i class="fa fa-volume-off"></i> Muted';
		} else {
			btn.innerHTML = '<i class="fa fa-volume-up"></i> Sound';
		}
	}
	universal = new gmUniversal(this);
	gametypeSpecific = new gtModule(this);
	setConfig(preset) {
		this.universal.config = preset.universal;
		this.gametypeSpecific.config = preset.gametypeSpecific;
	}
	getConfig() { return this.owner.configManager.getCompleteConfig; }
	gameState = GameState.STOPPED;
	gameEnded = false; // Track if game has ended (vs never started)
	/*
	playPause() {
		if (this.gameState != GameState.PLAYING) {
			this.play();
		}
		else {
			this.pause();
		}
	} */
	updatePlayBtns() {
		for (let elem of $$('#game_controls .hideable')) {
			elem.classList.add('hide');
		}
		switch (this.gameState) {
			case GameState.PLAYING:
				$id('btn_pause').classList.remove('hide');
				$id('btn_stop').classList.remove('hide');
			break;
			case GameState.PAUSED:
				$id('btn_resume').classList.remove('hide');
				$id('btn_stop').classList.remove('hide');
			break;
			case GameState.STOPPED:
				$id('btn_back_from_game').classList.remove('hide');
				if (this.gameEnded) {
					// Game ended - show Reset button instead of Start
					$id('btn_reset').classList.remove('hide');
				} else {
					// Pre-game - show Start button
					$id('btn_start').classList.remove('hide');
				}
			break;
		}
	}
	initPlay() {
		//init before game can play, i.e. data access and such
		this.audioQueue.clear();
		this.updatePlayBtns();
		this.universal.onInitPlay();
		this.gametypeSpecific.onInitPlay();
	}
	play() {
		// If starting from stopped state, need to re-initialize first
		if (this.gameState === GameState.STOPPED) {
			this.initPlay();
		}
		this.gameState = GameState.PLAYING;
		this.gameEnded = false; // Starting a new game
		this.updatePlayBtns();
		this.universal.onPlay();
		this.gametypeSpecific.onPlay();
	}
	pause() {
		this.gameState = GameState.PAUSED;
		this.updatePlayBtns();
		this.universal.onPause();
		this.gametypeSpecific.onPause();
	}
	stop() {
		// Mark game as ended if stopping from an active game
		if (this.gameState === GameState.PLAYING || this.gameState === GameState.PAUSED) {
			this.gameEnded = true;
		}
		this.gameState = GameState.STOPPED;
		this.updatePlayBtns();
		this.universal.onStop();
		this.gametypeSpecific.onStop();
	}
	reset() {
		// Reset to pre-game state (as if coming fresh from config)
		console.log('🔄 Resetting game to pre-game state');
		this.audioQueue.clear();
		this.gameEnded = false;
		// Call onReset on game modes (for 3T to shuffle new roles)
		if (typeof this.gametypeSpecific.onReset === 'function') {
			this.gametypeSpecific.onReset();
		}
		// Re-initialize to pre-game state
		this.initPlay();
	}
	backFromGame() {
		this.audioQueue.clear();
		this.gameEnded = false; // Reset when going back to config
		this.stop();
		this.universal.remove();
		this.gametypeSpecific.remove();
		this.owner.configManager.backToLoad();
	}
	updateGametypeSpecific() {
		let value = this.universal.configUI.gameType.getValue();
		let type = getKeyByValue(ObjectiveType, value);
		for (let binding in this.gametypeSpecific.configUI) if (typeof this.gametypeSpecific.configUI[binding].remove === 'function') this.gametypeSpecific.configUI[binding].remove();
		this.gametypeSpecific = ObjectiveTypeClass[type](this);
		this.filterUsableByTeams();
	}
	getCompleteConfig() { return { universal: extractObj(this.universal.configUI), gametypeSpecific: extractObj(this.gametypeSpecific.configUI) } };
	getActiveTeams() {
		return this.universal.configUI.teamsInPlay.getValue();
	}
	filterUsableByTeams() {
		const activeTeams = this.getActiveTeams();
		if (this.gametypeSpecific && this.gametypeSpecific.configUI) {
			// Filter usableByTeams checkboxes
			if (this.gametypeSpecific.configUI.usableByTeams) {
				this.gametypeSpecific.configUI.usableByTeams.filterCheckboxes(activeTeams);
			}
			// Filter startingTeam dropdown (for KOTH)
			if (this.gametypeSpecific.configUI.startingTeam) {
				this.gametypeSpecific.configUI.startingTeam.filterSelectOptions(activeTeams, ['None']);
			}
		}
	}
	setCompleteConfig(config) {
		setObjData(config.universal, this.universal.configUI); //should automatically set this.gametypeSpecific properly.
		setObjData(config.gametypeSpecific, this.gametypeSpecific.configUI);
	}
	resetConfigUI() {
		resetObjData(this.universal.configUI);
		resetObjData(this.gametypeSpecific.configUI);
	}
	triggerAction(action) {
		if (typeof action === 'function') action();
		if (typeof action === 'string') {
			switch (action) {
				case TriggerAction.STOP:
					this.stop();
				break;
			}
		}
	}
}

class gtComponent {
	constructor(
		owner,
		initValue,
		insertTarget,
		containerID,
		componentID,
		template = UIBindingTypeTemplate.SIMPLE,
		displayName = 'Component',
		onStart = ()=>{},
		onTick = ()=>{},
		onEnd = ()=>{},
	) {
		this.owner = owner;
		//
		this.initValue = initValue;
		this.insertTarget = insertTarget;
		this.containerID = containerID;
		this.componentID = componentID;
		this.template = template;
		this.displayName = displayName;
		this.onStart = onStart;
		this.onTick = onTick;
		this.onEnd = onEnd;
	}
	init() {
		this.uiBinding = new gtUIBinding(
			this,
			UIValueSource.INNERTEXT,
			{
				containerID: this.containerID,
				selfID: this.componentID,
				displayName: this.displayName,
				value: this.initValue,
				tag: 'div',
			},
			this.template,
			(newValue, oldValue) => newValue,
			this.insertTarget,
			() => {},
			() => {},
		);
		this.timer = new gtTimer(
			this,
			this.initValue,
			true,
			this.componentID,
			false,
			this.onStart,
			this.onTick,
			this.onEnd,
		);
	}
	remove() {
		if (typeof this.uiBinding.remove === 'function') this.uiBinding.remove();
		this.uiBinding = {};
		if (typeof this.timer.remove === 'function') this.timer.remove();
		this.timer = {};
	}
	updateValue(newValue) {
		this.uiBinding.setValue(newValue);
	};
	setDuration(newDuration) {
		this.initValue = newDuration;
		if (this.timer) {
			this.timer.duration = newDuration;
		}
	};
	play() {
		this.timer.play();
		console.log(this.componentID+' exec play');
	};
	pause() {
		this.timer.pause();
		console.log(this.componentID+' exec pause');
	};
	stop() {
		this.timer.stop();
		console.log(this.componentID+' exec stop');
	};
	triggerAction(action) {
		if (this.owner) if (typeof this.owner.triggerAction === 'function') {
			this.owner.triggerAction(action);
			return;
		}
	}
}

class gtModule {
	constructor(owner) {
		this.owner = owner;
	}
	// objects
	onUpdateValue() { if (this.owner) if (this.owner.owner) if (this.owner.owner.configManager) if (typeof this.owner.owner.configManager.onUpdateValue === 'function') this.owner.owner.configManager.onUpdateValue() }
	config = {}; //empty, populated by gtGameManager.updateConfig()
	configUI = {};
	/* gameUI = {};
	gameState; */
	gameUI = {};
	components = {};
	clearConfigUI() { for (let binding in this.configUI) if (typeof binding.remove === 'function') binding.remove(); }
	getConfigValue(key) { return this.config[key]; };//return this.configUI[key].getValue();
	onInitPlay() {
		for (const key in this.components) if (this.components.hasOwnProperty(key)) if (typeof this.components[key].init === 'function') this.components[key].init();
	};
	onPlay() {
		for (const key in this.components) this.components[key].play();
	};
	onPause() {
		for (const key in this.components) this.components[key].pause();
	};
	onStop() {
		console.log(this+' stop');
		for (const key in this.components) this.components[key].stop();
	};
	remove() {
		for (const key in this.components) this.components[key].remove();
	}
	triggerAction(action) {
		if (this.owner) if (typeof this.owner.triggerAction === 'function') {
			this.owner.triggerAction(action);
			return;
		}
	}
}

// 04 implemented classes & data/state

// game element or game component: 

class gmUniversal extends gtModule {
	constructor(owner) {
		super(owner);
		this.isCountingDown = false;
		this.gameStarted = false;
	};

	// Hooks for visual/audio cues - override these or assign functions
	onCountdownTick = (secondsRemaining) => {};
	onCountdownEnd = () => {};
	onGameTimerTick = (secondsRemaining) => {};
	onGameTimerEnd = () => {};

	configUI = {
		gameName: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: 'c_game_name',
				selfID: 'game_name',
				displayName: 'Game Name',
				value: 'New Game',
			},
			UIBindingTypeTemplate.STRING,
			ValidationFunction.STRING,
			'gamemode_universal',
		),
		gameType: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: 'c_game_type',
				selfID: 'game_type',
				displayName: 'Game Type',
				value: ObjectiveType.NONE,
				options: getValuesAsArray(ObjectiveType),
			},
			UIBindingTypeTemplate.SELECT,
			ValidationFunction.NONE,
			'gamemode_universal',
			() => {},
			() => { if (this.owner) if(typeof this.owner.updateGametypeSpecific === 'function') this.owner.updateGametypeSpecific(); },
		),
		countdown: new gtUIBinding(
			this,
			UIValueSource.MULTIVALUE,
			{
				containerID: 'c_countdown',
				selfID: 'countdown',
				displayName: 'Countdown',
				value: [5, 0],
			},
			UIBindingTypeTemplate.TIMEMMSS,
			ValidationFunction.NONE,
			'gamemode_universal',
		),
		timeLimit: new gtUIBinding(
			this,
			UIValueSource.MULTIVALUE,
			{
				containerID: 'c_time_limit',
				selfID: 'time_limit',
				displayName: 'Time Limit',
				value: [0, 10, 0],
			},
			UIBindingTypeTemplate.TIMEHHMMSS,
			ValidationFunction.NONE,
			'gamemode_universal',
		),
		scoreLimit: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: 'c_score_limit',
				selfID: 'score_limit',
				displayName: 'Score Limit',
				value: 100,
			},
			UIBindingTypeTemplate.RANGEDINT,
			ValidationFunction.UINT,
			'gamemode_universal',
		),
		teamsInPlay: new gtUIBinding(
			this,
			UIValueSource.MULTICHECKED,
			{
				containerID: 'c_teams_in_play',
				selfID: 'teams_in_play',
				displayName: 'Teams In Play',
				value: [Team.RED, Team.BLUE],
			},
			UIBindingTypeTemplate.TEAMCHECKBOXES,
			ValidationFunction.NONE,
			'gamemode_universal',
			() => {},
			() => { if (this.owner) if (typeof this.owner.filterUsableByTeams === 'function') this.owner.filterUsableByTeams(); },
		),
	};

	gameUI = {};

	components = {};

	// Create components dynamically during init (not at class instantiation)
	createComponents() {
		const self = this;

		// Status display
		this.gameUI.status = new gtUIBinding(
			this,
			UIValueSource.INNERTEXT,
			{
				containerID: 'status_container',
				selfID: 'status',
				displayName: 'Status',
				value: 'Ready',
				tag: 'div',
			},
			UIBindingTypeTemplate.SIMPLE,
			ValidationFunction.STRING,
			'game_ui',
		);

		// Countdown timer component
		this.components.countdownTimer = new gtComponent(
			this,
			0,
			'game_ui',
			'countdown_timer_container',
			'countdown_timer',
			UIBindingTypeTemplate.SIMPLE,
			'Countdown',
			() => {}, // onStart
			() => {   // onTick
				const comp = self.components.countdownTimer;
				const remaining = comp.timer.getElapsed();
				// Format as MM:SS
				const formatted = formatStringFromTimeArray(formatTimeFromSecs(remaining, 2));
				comp.updateValue(formatted);
				self.gameUI.status.setValue('Starting in...');
				self.onCountdownTick(remaining);
				self.owner.audioQueue.fire(AudioHook.COUNTDOWN_TICK);
			},
			() => {   // onEnd - countdown finished, start game
				self.onCountdownEnd();
				self.startGameTimer();
			},
		);

		// Main game timer component
		this.components.globalTimer = new gtComponent(
			this,
			0,
			'game_ui',
			'global_timer_container',
			'global_timer',
			UIBindingTypeTemplate.SIMPLE,
			'Game Timer',
			() => {}, // onStart
			() => {   // onTick
				const comp = self.components.globalTimer;
				const remaining = comp.timer.getElapsed();
				// Format as HH:MM:SS
				const formatted = formatStringFromTimeArray(formatTimeFromSecs(remaining, 3));
				comp.updateValue(formatted);
				self.onGameTimerTick(remaining);
			},
			() => {   // onEnd - game time expired
				self.gameUI.status.setValue('Time Up!');
				self.onGameTimerEnd();
				self.triggerAction(TriggerAction.STOP);
			},
		);
	}

	startGameTimer() {
		this.isCountingDown = false;
		this.gameStarted = true;
		this.gameUI.status.setValue('Game On!');
		this.owner.audioQueue.fire(AudioHook.GAME_START);
		// Hide countdown, show game timer
		if (this.components.countdownTimer.uiBinding.containerElem) {
			this.components.countdownTimer.uiBinding.containerElem.hide();
		}
		if (this.components.globalTimer.uiBinding.containerElem) {
			this.components.globalTimer.uiBinding.containerElem.show();
		}
		this.components.globalTimer.play();
		// Notify game mode that game has started
		if (this.owner.gametypeSpecific && typeof this.owner.gametypeSpecific.onGameStart === 'function') {
			this.owner.gametypeSpecific.onGameStart();
		}
	}

	onInitPlay() {
		// Clean up any existing UI elements
		for (const key in this.gameUI) {
			if (this.gameUI[key] && typeof this.gameUI[key].remove === 'function') {
				this.gameUI[key].remove();
			}
		}
		this.gameUI = {};

		// Clean up existing components
		for (const key in this.components) {
			if (this.components[key] && typeof this.components[key].remove === 'function') {
				this.components[key].remove();
			}
		}
		this.components = {};

		// Create dynamic components
		this.createComponents();

		// Get durations from config
		const countdownArr = this.configUI.countdown.getValue();
		const timeLimitArr = this.configUI.timeLimit.getValue();

		// Convert to seconds: [secs, mins] or [secs, mins, hrs]
		const countdownSecs = secondsFromFormattedTime(countdownArr);
		const timeLimitSecs = secondsFromFormattedTime(timeLimitArr);

		// Initialize components
		super.onInitPlay();

		// Set durations from config
		this.components.countdownTimer.setDuration(countdownSecs);
		this.components.globalTimer.setDuration(timeLimitSecs);

		// Reset state
		this.isCountingDown = false;
		this.gameStarted = false;

		// Initial display values
		const countdownFormatted = formatStringFromTimeArray(formatTimeFromSecs(countdownSecs, 2));
		const timerFormatted = formatStringFromTimeArray(formatTimeFromSecs(timeLimitSecs, 3));
		this.components.countdownTimer.updateValue(countdownFormatted);
		this.components.globalTimer.updateValue(timerFormatted);

		// Hide game timer initially if there's a countdown
		if (countdownSecs > 0) {
			if (this.components.globalTimer.uiBinding.containerElem) {
				this.components.globalTimer.uiBinding.containerElem.hide();
			}
		} else {
			// No countdown, hide countdown timer
			if (this.components.countdownTimer.uiBinding.containerElem) {
				this.components.countdownTimer.uiBinding.containerElem.hide();
			}
		}

		this.gameUI.status.setValue('Ready');
	}

	onPlay() {
		const countdownArr = this.configUI.countdown.getValue();
		const countdownSecs = secondsFromFormattedTime(countdownArr);

		if (!this.gameStarted && countdownSecs > 0) {
			// Start countdown first
			this.isCountingDown = true;
			this.components.countdownTimer.play();
		} else {
			// No countdown or resuming - play game timer
			if (!this.gameStarted) {
				this.startGameTimer();
			} else {
				this.components.globalTimer.play();
				this.gameUI.status.setValue('Game On!');
			}
		}
	}

	onPause() {
		if (this.isCountingDown) {
			this.components.countdownTimer.pause();
			this.gameUI.status.setValue('Paused');
		} else {
			this.components.globalTimer.pause();
			this.gameUI.status.setValue('Paused');
		}
	}

	onStop() {
		this.isCountingDown = false;
		this.gameStarted = false;
		this.components.countdownTimer.stop();
		this.components.globalTimer.stop();
		this.gameUI.status.setValue('Stopped');
	}

	remove() {
		// Remove gameUI bindings
		for (const key in this.gameUI) {
			if (this.gameUI[key] && typeof this.gameUI[key].remove === 'function') {
				this.gameUI[key].remove();
			}
		}
		this.gameUI = {};
		// Remove components
		super.remove();
		this.components = {};
	}
}

class gmTDM extends gtModule {
	constructor(owner) {
		super(owner);
		this.teamScores = {};
		this.teamRespawnRequests = {};  // Per-team respawn request counts
		this.gameEnded = false;
	}
	configUI = {
		pointsPerDeath: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: 'c_points_per_death',
				selfID: 'points_per_death',
				displayName: 'Points Subtracted Per Death',
				value: 1,
			},
			UIBindingTypeTemplate.RANGEDINT,
			ValidationFunction.UINT,
			'gamemode_typespecific',
		),
		respawnInterval: new gtUIBinding(
			this,
			UIValueSource.MULTIVALUE,
			{
				containerID: 'c_respawn_interval',
				selfID: 'respawn_interval',
				displayName: 'Respawn Interval',
				value: [30, 0],
			},
			UIBindingTypeTemplate.TIMEMMSS,
			ValidationFunction.NONE,
			'gamemode_typespecific',
		),
	};
	gameUI = {};
	components = {};

	createComponents() {
		const self = this;
		const activeTeams = this.owner.getActiveTeams();

		// Score blocks row
		const scoresHost = document.createElement('div');
		scoresHost.id = 'tdm_scores';
		scoresHost.className = 'game-scores';
		$id('game_ui').appendChild(scoresHost);
		for (const team of activeTeams) {
			const tl = team.toLowerCase();
			const block = document.createElement('div');
			block.className = 'score-block team-' + tl;
			block.innerHTML = `<div class="score-label">${team}</div><div class="score-value" id="tdm_score_${tl}">0</div><div class="score-sub" id="tdm_pending_${tl}"></div>`;
			scoresHost.appendChild(block);
		}
		this.gameUI._scoresContainer = { remove: () => scoresHost.remove() };

		// Respawn timer display
		this.gameUI.respawnTimerDisplay = new gtUIBinding(
			this,
			UIValueSource.INNERTEXT,
			{
				containerID: 'respawn_timer_display_container',
				selfID: 'respawn_timer_display',
				displayName: 'Respawn Timer',
				value: 'Respawn: --:--',
				tag: 'h4',
			},
			UIBindingTypeTemplate.SIMPLE,
			ValidationFunction.NONE,
			'game_ui',
		);

		// Rolling respawn timer component (hidden, just for timing)
		this.components.respawnTimer = new gtComponent(
			this,
			0,
			'game_ui',
			'respawn_timer_hidden_container',
			'respawn_timer_hidden',
			UIBindingTypeTemplate.SIMPLE,
			'',
			() => {},
			() => {
				const comp = self.components.respawnTimer;
				const remaining = comp.timer.getElapsed();
				const formatted = formatStringFromTimeArray(formatTimeFromSecs(remaining, 2));
				self.gameUI.respawnTimerDisplay.setValue('Respawn: ' + formatted);
			},
			() => {
				self.processRespawnWave();
				self.components.respawnTimer.timer.reset();
				self.components.respawnTimer.play();
			},
		);

		// Respawn notification
		this.gameUI.respawnNotification = new gtUIBinding(
			this,
			UIValueSource.INNERTEXT,
			{
				containerID: 'respawn_notification_container',
				selfID: 'respawn_notification',
				displayName: 'Respawn Notification',
				value: '',
				tag: 'div',
			},
			UIBindingTypeTemplate.SIMPLE,
			ValidationFunction.NONE,
			'game_ui',
		);

		// Action buttons row
		const actionsHost = document.createElement('div');
		actionsHost.id = 'tdm_actions';
		actionsHost.className = 'game-actions';
		$id('game_ui').appendChild(actionsHost);
		this.gameUI._actionsContainer = { remove: () => actionsHost.remove() };

		for (const team of activeTeams) {
			const teamLower = team.toLowerCase();
			this.gameUI['respawn_btn_' + teamLower] = new gtUIBinding(
				this,
				UIValueSource.INNERTEXT,
				{
					containerID: 'respawn_btn_container_' + teamLower,
					selfID: 'respawn_btn_' + teamLower,
					displayName: 'Respawn',
					value: 'Respawn',
				},
				UIBindingTypeTemplate.BUTTON,
				ValidationFunction.NONE,
				'tdm_actions',
				() => self.requestRespawn(team),
			);
			if (this.gameUI['respawn_btn_' + teamLower].thisElem) {
				this.gameUI['respawn_btn_' + teamLower].thisElem.classList.add('btn-team-' + teamLower);
			}
		}
	}

	requestRespawn(team) {
		if (this.gameEnded) return;
		if (this.owner.gameState !== GameState.PLAYING) return;

		const teamLower = team.toLowerCase();
		const pointsPerDeath = parseInt(this.configUI.pointsPerDeath.getValue()) || 1;

		// Subtract points from this team's score (allow negative)
		this.teamScores[team] -= pointsPerDeath;
		const scoreEl = $id('tdm_score_' + teamLower);
		if (scoreEl) scoreEl.innerText = this.teamScores[team];

		// Increment per-team respawn request count
		this.teamRespawnRequests[team]++;
		const pendingEl = $id('tdm_pending_' + teamLower);
		if (pendingEl) pendingEl.innerText = this.teamRespawnRequests[team] + ' pending';

		// Clear any previous notification
		this.gameUI.respawnNotification.setValue('');
	}

	processRespawnWave() {
		if (this.gameEnded) return;

		const activeTeams = this.owner.getActiveTeams();
		const notifications = [];

		// Build per-team notifications
		for (const team of activeTeams) {
			const teamLower = team.toLowerCase();
			const count = this.teamRespawnRequests[team] || 0;

			if (count > 0) {
				const playerWord = count === 1 ? 'player' : 'players';
				notifications.push('Respawn ' + count + ' ' + playerWord + ' from team ' + team);
			}

			// Reset per-team count
			this.teamRespawnRequests[team] = 0;
			const pendingEl = $id('tdm_pending_' + teamLower);
			if (pendingEl) pendingEl.innerText = '';
		}

		// Show notifications (one per line using <br> for HTML)
		if (notifications.length > 0) {
			this.owner.audioQueue.fire(AudioHook.RESPAWN_WAVE);
			const notificationElem = this.gameUI.respawnNotification.thisElem;
			if (notificationElem) {
				notificationElem.innerHTML = notifications.join('<br>');
			}

			// Clear notification after 3 seconds
			const self = this;
			setTimeout(() => {
				// Check if game hasn't ended and element still exists
				if (!self.gameEnded && self.gameUI.respawnNotification && self.gameUI.respawnNotification.thisElem) {
					self.gameUI.respawnNotification.thisElem.innerHTML = '';
				}
			}, 3000);
		}
	}

	showResultsScreen() {
		this.gameEnded = true;
		const activeTeams = this.owner.getActiveTeams();

		// Stop the respawn timer
		if (this.components.respawnTimer) {
			this.components.respawnTimer.stop();
		}

		// Find winner(s) - highest score wins (least negative = fewest deaths)
		let highestScore = -Infinity;
		let winners = [];

		for (const team of activeTeams) {
			const score = this.teamScores[team];
			if (score > highestScore) {
				highestScore = score;
				winners = [team];
			} else if (score === highestScore) {
				winners.push(team);
			}
		}

		// Clear game UI elements
		for (const key in this.gameUI) {
			if (this.gameUI[key] && typeof this.gameUI[key].remove === 'function') {
				this.gameUI[key].remove();
			}
		}
		this.gameUI = {};

		// Remove component UI elements
		for (const key in this.components) {
			if (this.components[key] && this.components[key].uiBinding && typeof this.components[key].uiBinding.remove === 'function') {
				this.components[key].uiBinding.remove();
			}
		}

		// Create results screen
		// Results header
		this.gameUI.resultsHeader = new gtUIBinding(
			this,
			UIValueSource.INNERTEXT,
			{
				containerID: 'results_header_container',
				selfID: 'results_header',
				displayName: 'Results',
				value: 'GAME OVER',
				tag: 'h1',
			},
			UIBindingTypeTemplate.SIMPLE,
			ValidationFunction.NONE,
			'game_ui',
		);

		// Winner display
		let winnerText;
		if (winners.length === 1) {
			winnerText = winners[0] + ' Wins!';
			this.owner.audioQueue.fire(AudioHook.TEAM_WIN, winners[0]);
		} else {
			winnerText = 'Tie: ' + winners.join(' & ');
			this.owner.audioQueue.fire(AudioHook.DRAW);
		}
		this.owner.audioQueue.fire(AudioHook.GAME_OVER);

		this.gameUI.winnerDisplay = new gtUIBinding(
			this,
			UIValueSource.INNERTEXT,
			{
				containerID: 'winner_display_container',
				selfID: 'winner_display',
				displayName: 'Winner',
				value: winnerText,
				tag: 'h2',
			},
			UIBindingTypeTemplate.SIMPLE,
			ValidationFunction.NONE,
			'game_ui',
		);

		// Scores header
		this.gameUI.scoresHeader = new gtUIBinding(
			this,
			UIValueSource.INNERTEXT,
			{
				containerID: 'scores_header_container',
				selfID: 'scores_header',
				displayName: 'Final Scores',
				value: 'Final Scores:',
				tag: 'h3',
			},
			UIBindingTypeTemplate.SIMPLE,
			ValidationFunction.NONE,
			'game_ui',
		);

		// Display each team's final score
		for (const team of activeTeams) {
			const teamLower = team.toLowerCase();
			const score = this.teamScores[team];
			const isWinner = winners.includes(team);
			const displayText = team + ': ' + score + (isWinner ? ' (Winner)' : '');

			this.gameUI['final_score_' + teamLower] = new gtUIBinding(
				this,
				UIValueSource.INNERTEXT,
				{
					containerID: 'final_score_container_' + teamLower,
					selfID: 'final_score_' + teamLower,
					displayName: team + ' Final Score',
					value: displayText,
					tag: 'p',
				},
				UIBindingTypeTemplate.SIMPLE,
				ValidationFunction.NONE,
				'game_ui',
			);
		}
	}

	setButtonsEnabled(enabled) {
		const activeTeams = this.owner.getActiveTeams();
		for (const team of activeTeams) {
			const teamLower = team.toLowerCase();
			const btn = this.gameUI['respawn_btn_' + teamLower];
			if (btn && btn.containerElem) {
				if (enabled) {
					btn.containerElem.classList.remove('hide');
				} else {
					btn.containerElem.classList.add('hide');
				}
			}
		}
	}

	onInitPlay() {
		// Clean up any existing UI elements (e.g., from results screen)
		for (const key in this.gameUI) {
			if (this.gameUI[key] && typeof this.gameUI[key].remove === 'function') {
				this.gameUI[key].remove();
			}
		}
		this.gameUI = {};

		// Clean up existing components
		for (const key in this.components) {
			if (this.components[key] && typeof this.components[key].remove === 'function') {
				this.components[key].remove();
			}
		}
		this.components = {};

		this.createComponents();

		const activeTeams = this.owner.getActiveTeams();

		// Initialize scores and respawn request counts (start at 0)
		for (const team of activeTeams) {
			this.teamScores[team] = 0;
			this.teamRespawnRequests[team] = 0;
		}
		this.gameEnded = false;

		// Initialize components (creates uiBinding and timer)
		super.onInitPlay();

		// Set respawn timer duration
		const intervalArr = this.configUI.respawnInterval.getValue();
		const intervalSecs = secondsFromFormattedTime(intervalArr);
		this.components.respawnTimer.setDuration(intervalSecs);

		// Initial display - show the configured interval
		const formatted = formatStringFromTimeArray(formatTimeFromSecs(intervalSecs, 2));
		this.gameUI.respawnTimerDisplay.setValue('Respawn: ' + formatted);

		// Hide the component's internal uiBinding (we use our own display)
		if (this.components.respawnTimer.uiBinding && this.components.respawnTimer.uiBinding.containerElem) {
			this.components.respawnTimer.uiBinding.containerElem.classList.add('hide');
		}

		// Disable buttons until game starts
		this.setButtonsEnabled(false);
	}

	onPlay() {
		// Only start timer/enable buttons if game has already started (resuming from pause)
		if (this.owner.universal.gameStarted && !this.gameEnded) {
			super.onPlay();
			this.setButtonsEnabled(true);
		}
	}

	onGameStart() {
		// Called when game actually starts (after countdown)
		if (!this.gameEnded) {
			super.onPlay();  // Start the respawn timer
			this.setButtonsEnabled(true);
		}
	}

	onPause() {
		super.onPause();
	}

	onStop() {
		super.onStop();
		// Show results screen when game ends
		if (!this.gameEnded) {
			this.showResultsScreen();
		}
	}

	remove() {
		// Remove game UI elements
		for (const key in this.gameUI) {
			if (this.gameUI[key] && typeof this.gameUI[key].remove === 'function') {
				this.gameUI[key].remove();
			}
		}
		super.remove();
	}
}

class gmKOTH extends gtModule {
	constructor(owner) {
		super(owner);
		this.teamScores = {};
		this.owningTeam = null;          // Team that owns, or null if neutral
		this.progress = 0;               // 0-100, unified progress meter
		this.capturingTeam = null;       // Team whose capture progress this is (when neutral)
		this.activeCapturingTeam = null; // Team currently holding button (first to press wins)
		this.isNeutralizing = false;     // True if reducing owned point
		this.teamsCaptured = {};
		this.gameEnded = false;
		this.tickInterval = null;
		this.progressIncrement = 0;      // Calculated from timeToCap
		this.nearScoreLimitFired = {};   // Per-team flag for NEAR_SCORE_LIMIT audio
		this.contestedFired = false;     // Fire HILL_CONTESTED once per neutralization
	}
	configUI = {
		startingTeam: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: 'c_starting_team',
				selfID: 'starting_team',
				displayName: 'Starting Team',
				value: 'None',
				options: ['None'].concat(getValuesAsArray(Team)),
			},
			UIBindingTypeTemplate.SELECT,
			ValidationFunction.NONE,
			'gamemode_typespecific',
		),
		usableByTeams: new gtUIBinding(
			this,
			UIValueSource.MULTICHECKED,
			{
				containerID: 'c_usable_by_teams',
				selfID: 'usable_by_teams',
				displayName: 'Usable by Teams',
				value: getValuesAsArray(Team),
			},
			UIBindingTypeTemplate.TEAMCHECKBOXES,
			ValidationFunction.NONE,
			'gamemode_typespecific',
		),
		timeToCap: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: 'c_time_to_cap',
				selfID: 'time_to_cap',
				displayName: 'Time to Capture',
				value: 3,
			},
			UIBindingTypeTemplate.TIMESS,
			ValidationFunction.UINT,
			'gamemode_typespecific',
		),
		canOnlyCapOnce: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: 'c_can_only_cap_once',
				selfID: 'can_only_cap_once',
				displayName: 'Can Only Capture Once',
				value: false,
			},
			UIBindingTypeTemplate.BOOL,
			ValidationFunction.BOOL,
			'gamemode_typespecific',
		),
		pointsForCap: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: 'c_points_for_cap',
				selfID: 'points_for_cap',
				displayName: 'Points for Capture',
				value: 5,
			},
			UIBindingTypeTemplate.RANGEDINT,
			ValidationFunction.UINT,
			'gamemode_typespecific',
		),
		pointsOnOwnershipPerSecond: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: 'c_points_on_ownership',
				selfID: 'points_on_ownership',
				displayName: 'Points on Ownership',
				value: 1,
			},
			UIBindingTypeTemplate.RANGEDINT,
			ValidationFunction.UINT,
			'gamemode_typespecific',
		),
	};
	gameUI = {};
	components = {};

	createComponents() {
		const self = this;
		const usableTeams = this.configUI.usableByTeams.getValue();

		// Score blocks row
		const scoresHost = document.createElement('div');
		scoresHost.id = 'koth_scores';
		scoresHost.className = 'game-scores';
		$id('game_ui').appendChild(scoresHost);
		for (const team of usableTeams) {
			const tl = team.toLowerCase();
			const block = document.createElement('div');
			block.className = 'score-block team-' + tl;
			block.innerHTML = `<div class="score-label">${team}</div><div class="score-value" id="koth_score_${tl}">0</div>`;
			scoresHost.appendChild(block);
		}
		this.gameUI._scoresContainer = { remove: () => scoresHost.remove() };

		// Progress bar (capture/neutralize status)
		const pointStatusHost = document.createElement('div');
		pointStatusHost.id = 'point_status_container';
		$id('game_ui').appendChild(pointStatusHost);
		pointStatusHost.innerHTML = `<div class='prog-meter'><div id='point_status_bar' class='prog-bar'></div><div id='point_status' class='status'>Neutral</div></div>`;
		this.gameUI.pointStatus = {
			setValue: (text) => { const el = $id('point_status'); if (el) el.innerText = text; },
			remove: () => { if (pointStatusHost.parentNode) pointStatusHost.remove(); },
			thisElem: $id('point_status'),
		};
		this.gameUI._pointStatusBar = $id('point_status_bar');
		this.gameUI._pointStatusContainer = pointStatusHost;

		// Ownership timer (awards points per second)
		this.components.ownershipTimer = new gtComponent(
			this,
			999999,
			'game_ui',
			'ownership_timer_container',
			'ownership_timer',
			UIBindingTypeTemplate.SIMPLE,
			'',
			() => {},
			() => {
				if (self.owningTeam && self.owner.gameState === GameState.PLAYING && !self.gameEnded) {
					const pointsPerSec = parseInt(self.configUI.pointsOnOwnershipPerSecond.getValue()) || 1;
					self.teamScores[self.owningTeam] += pointsPerSec;
					self.updateScoreDisplays();
					// Near score limit check
					const scoreLimit = self.owner.universal.configUI.scoreLimit.getValue();
					if (scoreLimit > 0 && !self.nearScoreLimitFired[self.owningTeam] && scoreLimit - self.teamScores[self.owningTeam] <= 30) {
						self.nearScoreLimitFired[self.owningTeam] = true;
						self.owner.audioQueue.fire(AudioHook.NEAR_SCORE_LIMIT, self.owningTeam);
					}
					self.checkWinCondition();
				}
			},
			() => {},
		);

		// Action buttons row
		const actionsHost = document.createElement('div');
		actionsHost.id = 'koth_actions';
		actionsHost.className = 'game-actions';
		$id('game_ui').appendChild(actionsHost);
		this.gameUI._actionsContainer = { remove: () => actionsHost.remove() };

		for (const team of usableTeams) {
			const teamLower = team.toLowerCase();

			this.gameUI['cap_btn_' + teamLower] = new gtUIBinding(
				this,
				UIValueSource.INNERTEXT,
				{
					containerID: 'cap_btn_container_' + teamLower,
					selfID: 'cap_btn_' + teamLower,
					displayName: 'Capture',
					value: 'Capture',
				},
				UIBindingTypeTemplate.BUTTON,
				ValidationFunction.NONE,
				'koth_actions',
				() => {},
				() => {},
				true,
			);

			const btn = this.gameUI['cap_btn_' + teamLower].thisElem;
			if (btn) {
				btn.classList.add('btn-team-' + teamLower);
				btn.addEventListener('mousedown', () => self.startCapture(team));
				btn.addEventListener('mouseup', () => self.stopCapture(team));
				btn.addEventListener('mouseleave', () => self.stopCapture(team));
				btn.addEventListener('touchstart', (e) => { e.preventDefault(); self.startCapture(team); });
				btn.addEventListener('touchend', () => self.stopCapture(team));
				btn.addEventListener('touchcancel', () => self.stopCapture(team));
			}
		}
	}

	startCapture(team) {
		if (this.gameEnded) return;
		if (this.owner.gameState !== GameState.PLAYING) return;
		if (!this.owner.universal.gameStarted) return;

		// Check if team can capture (hasn't already if canOnlyCapOnce)
		const canOnlyCapOnce = this.configUI.canOnlyCapOnce.getValue();
		if (canOnlyCapOnce && this.teamsCaptured[team]) return;

		// Can't capture own point (when fully owned)
		if (this.owningTeam === team && this.progress === 100) return;

		// First to press wins - ignore if someone else is already capturing
		if (this.activeCapturingTeam && this.activeCapturingTeam !== team) return;

		this.activeCapturingTeam = team;
	}

	stopCapture(team) {
		// Only clear if this team was the active capturer
		if (this.activeCapturingTeam === team) {
			this.activeCapturingTeam = null;
		}
	}

	// Main tick function - handles capture, neutralization, and decay
	processTick() {
		if (this.gameEnded) return;
		if (this.owner.gameState !== GameState.PLAYING) return;

		if (this.activeCapturingTeam) {
			// Someone is holding a button
			if (this.owningTeam && this.owningTeam !== this.activeCapturingTeam) {
				// Neutralizing an owned point
				if (!this.contestedFired) {
					this.contestedFired = true;
					this.owner.audioQueue.fire(AudioHook.HILL_CONTESTED);
				}
				this.isNeutralizing = true;
				this.progress -= this.progressIncrement;
				if (this.progress <= 0) {
					this.progress = 0;
					this.owningTeam = null;
					this.isNeutralizing = false;
					this.contestedFired = false;
					this.owner.audioQueue.fire(AudioHook.HILL_NEUTRALIZED);
					this.updateButtonStates();  // Re-enable previous owner's button
					// Point is now neutral, continue holding to capture
				}
			} else if (!this.owningTeam) {
				// Neutral point
				if (this.capturingTeam === this.activeCapturingTeam || this.progress === 0) {
					// Same team continuing, or starting fresh - capture
					this.capturingTeam = this.activeCapturingTeam;
					this.progress += this.progressIncrement;
					if (this.progress >= 100) {
						this.progress = 100;
						this.completeCapture(this.activeCapturingTeam);
						return;
					}
				} else {
					// Different team pressing - continue decay of other team's progress
					this.progress -= this.progressIncrement;
					if (this.progress <= 0) {
						this.progress = 0;
						this.capturingTeam = null;
						// Now the active team can start capturing (handled next tick)
					}
				}
			}
			// If owner presses their own button (owningTeam === activeCapturingTeam), do nothing
		} else {
			// No one pressing - handle decay
			if (this.owningTeam && this.progress < 100) {
				// Ownership recovering from partial neutralization
				this.progress += this.progressIncrement;
				if (this.progress >= 100) {
					this.progress = 100;
					this.isNeutralizing = false;
				}
			} else if (!this.owningTeam && this.progress > 0) {
				// Capture progress decaying
				this.progress -= this.progressIncrement;
				if (this.progress <= 0) {
					this.progress = 0;
					this.capturingTeam = null;
				}
			}
		}

		this.updatePointStatus();
	}

	completeCapture(team) {
		// Set new owner
		this.owningTeam = team;
		this.progress = 100;
		this.capturingTeam = null;
		this.teamsCaptured[team] = true;
		this.isNeutralizing = false;
		this.contestedFired = false;
		this.owner.audioQueue.fire(AudioHook.HILL_CAPTURED, team);

		// Award capture points
		const pointsForCap = parseInt(this.configUI.pointsForCap.getValue()) || 5;
		this.teamScores[team] += pointsForCap;

		this.updatePointStatus();
		this.updateScoreDisplays();
		this.updateButtonStates();
		this.checkWinCondition();
	}

	updatePointStatus() {
		if (!this.gameUI.pointStatus) return;

		const progressRounded = Math.round(this.progress);
		const bar = this.gameUI._pointStatusBar;

		// Update bar width
		if (bar) {
			bar.style.width = progressRounded + '%';

			// Update bar team color
			bar.className = 'prog-bar';
			if (this.owningTeam) {
				bar.classList.add('team-' + this.owningTeam.toLowerCase());
			} else if (this.capturingTeam) {
				bar.classList.add('team-' + this.capturingTeam.toLowerCase());
			}
		}

		if (this.owningTeam) {
			// Check if fully owned (100%) OR if owner is pressing their own button (no neutralization)
			if (this.progress === 100 && (!this.activeCapturingTeam || this.activeCapturingTeam === this.owningTeam)) {
				this.gameUI.pointStatus.setValue('Owned by ' + this.owningTeam);
			} else {
				// Being neutralized by another team
				this.gameUI.pointStatus.setValue(progressRounded + '% (Neutralizing...)');
			}
		} else {
			if (this.progress === 0) {
				this.gameUI.pointStatus.setValue('Neutral');
			} else {
				// Being captured
				this.gameUI.pointStatus.setValue(progressRounded + '% (' + this.capturingTeam + ')');
			}
		}
	}

	updateScoreDisplays() {
		const usableTeams = this.configUI.usableByTeams.getValue();
		for (const team of usableTeams) {
			const teamLower = team.toLowerCase();
			const score = this.teamScores[team] || 0;
			const el = $id('koth_score_' + teamLower);
			if (el) el.innerText = score;
		}
	}

	updateButtonStates() {
		const usableTeams = this.configUI.usableByTeams.getValue();
		for (const team of usableTeams) {
			const teamLower = team.toLowerCase();
			const btn = this.gameUI['cap_btn_' + teamLower];
			if (btn && btn.containerElem) {
				// Hide owner's button when fully owned (progress == 100)
				if (this.owningTeam === team && this.progress === 100) {
					btn.containerElem.classList.add('hide');
				} else {
					btn.containerElem.classList.remove('hide');
				}
			}
		}
	}

	setButtonsEnabled(enabled) {
		const usableTeams = this.configUI.usableByTeams.getValue();
		for (const team of usableTeams) {
			const teamLower = team.toLowerCase();
			const btn = this.gameUI['cap_btn_' + teamLower];
			if (btn && btn.containerElem) {
				if (!enabled) {
					btn.containerElem.classList.add('hide');
				} else if (!(this.owningTeam === team && this.progress === 100)) {
					btn.containerElem.classList.remove('hide');
				}
			}
		}
	}

	checkWinCondition() {
		if (this.gameEnded) return;
		const scoreLimit = this.owner.universal.configUI.scoreLimit.getValue();
		const usableTeams = this.configUI.usableByTeams.getValue();

		for (const team of usableTeams) {
			if (this.teamScores[team] >= scoreLimit) {
				this.owner.triggerAction(TriggerAction.STOP);
				return;
			}
		}
	}

	showResultsScreen() {
		this.gameEnded = true;
		const usableTeams = this.configUI.usableByTeams.getValue();

		// Stop tick interval
		if (this.tickInterval) {
			clearInterval(this.tickInterval);
			this.tickInterval = null;
		}

		// Find winner(s) - highest score wins
		let highestScore = -Infinity;
		let winners = [];

		for (const team of usableTeams) {
			const score = this.teamScores[team] || 0;
			if (score > highestScore) {
				highestScore = score;
				winners = [team];
			} else if (score === highestScore) {
				winners.push(team);
			}
		}

		// Clear game UI elements
		for (const key in this.gameUI) {
			if (this.gameUI[key] && typeof this.gameUI[key].remove === 'function') {
				this.gameUI[key].remove();
			}
		}
		this.gameUI = {};

		// Remove component UI elements
		for (const key in this.components) {
			if (this.components[key] && this.components[key].uiBinding && typeof this.components[key].uiBinding.remove === 'function') {
				this.components[key].uiBinding.remove();
			}
		}

		// Create results screen
		this.gameUI.resultsHeader = new gtUIBinding(
			this,
			UIValueSource.INNERTEXT,
			{
				containerID: 'results_header_container',
				selfID: 'results_header',
				displayName: 'Results',
				value: 'GAME OVER',
				tag: 'h1',
			},
			UIBindingTypeTemplate.SIMPLE,
			ValidationFunction.NONE,
			'game_ui',
		);

		let winnerText;
		if (winners.length === 1) {
			winnerText = winners[0] + ' Wins!';
			this.owner.audioQueue.fire(AudioHook.TEAM_WIN, winners[0]);
		} else {
			winnerText = 'Tie: ' + winners.join(' & ');
			this.owner.audioQueue.fire(AudioHook.DRAW);
		}
		this.owner.audioQueue.fire(AudioHook.GAME_OVER);

		this.gameUI.winnerDisplay = new gtUIBinding(
			this,
			UIValueSource.INNERTEXT,
			{
				containerID: 'winner_display_container',
				selfID: 'winner_display',
				displayName: 'Winner',
				value: winnerText,
				tag: 'h2',
			},
			UIBindingTypeTemplate.SIMPLE,
			ValidationFunction.NONE,
			'game_ui',
		);

		this.gameUI.scoresHeader = new gtUIBinding(
			this,
			UIValueSource.INNERTEXT,
			{
				containerID: 'scores_header_container',
				selfID: 'scores_header',
				displayName: 'Final Scores',
				value: 'Final Scores:',
				tag: 'h3',
			},
			UIBindingTypeTemplate.SIMPLE,
			ValidationFunction.NONE,
			'game_ui',
		);

		for (const team of usableTeams) {
			const teamLower = team.toLowerCase();
			const score = this.teamScores[team] || 0;
			const isWinner = winners.includes(team);
			const displayText = team + ': ' + score + ' pts' + (isWinner ? ' (Winner)' : '');

			this.gameUI['final_score_' + teamLower] = new gtUIBinding(
				this,
				UIValueSource.INNERTEXT,
				{
					containerID: 'final_score_container_' + teamLower,
					selfID: 'final_score_' + teamLower,
					displayName: team + ' Final Score',
					value: displayText,
					tag: 'p',
				},
				UIBindingTypeTemplate.SIMPLE,
				ValidationFunction.NONE,
				'game_ui',
			);
		}
	}

	onInitPlay() {
		// Clean up any existing UI elements (e.g., from results screen)
		for (const key in this.gameUI) {
			if (this.gameUI[key] && typeof this.gameUI[key].remove === 'function') {
				this.gameUI[key].remove();
			}
		}
		this.gameUI = {};

		// Clean up existing components
		for (const key in this.components) {
			if (this.components[key] && typeof this.components[key].remove === 'function') {
				this.components[key].remove();
			}
		}
		this.components = {};

		// Clear any existing tick interval
		if (this.tickInterval) {
			clearInterval(this.tickInterval);
			this.tickInterval = null;
		}

		this.createComponents();

		const usableTeams = this.configUI.usableByTeams.getValue();
		const startingTeam = this.configUI.startingTeam.getValue();
		const timeToCap = parseInt(this.configUI.timeToCap.getValue()) || 3;

		// Calculate progress increment (10 ticks per second)
		this.progressIncrement = 100 / (timeToCap * 10);

		// Initialize scores
		for (const team of usableTeams) {
			this.teamScores[team] = 0;
			this.teamsCaptured[team] = false;
		}

		// Reset unified progress state
		this.progress = 0;
		this.capturingTeam = null;
		this.activeCapturingTeam = null;
		this.isNeutralizing = false;
		this.nearScoreLimitFired = {};
		this.contestedFired = false;

		// Set starting team if specified
		if (startingTeam !== 'None' && usableTeams.includes(startingTeam)) {
			this.owningTeam = startingTeam;
			this.progress = 100;  // Fully owned
		} else {
			this.owningTeam = null;
		}

		this.gameEnded = false;

		// Initialize components (creates uiBinding and timer)
		super.onInitPlay();

		this.updatePointStatus();
		this.updateScoreDisplays();
		this.updateButtonStates();

		// Hide ownership timer display (it runs silently)
		if (this.components.ownershipTimer && this.components.ownershipTimer.uiBinding) {
			if (this.components.ownershipTimer.uiBinding.containerElem) {
				this.components.ownershipTimer.uiBinding.containerElem.hide();
			}
		}

		// Disable buttons until game starts
		this.setButtonsEnabled(false);
	}

	onPlay() {
		// Only enable if game has already started (resuming from pause)
		if (this.owner.universal.gameStarted && !this.gameEnded) {
			super.onPlay();
			this.setButtonsEnabled(true);
			this.updateButtonStates();
			// Resume the tick interval
			if (!this.tickInterval) {
				this.tickInterval = setInterval(() => this.processTick(), 100);
			}
		}
	}

	onGameStart() {
		// Called when game actually starts (after countdown)
		if (!this.gameEnded) {
			super.onPlay();
			this.setButtonsEnabled(true);
			this.updateButtonStates();
			// Start the tick interval
			if (!this.tickInterval) {
				this.tickInterval = setInterval(() => this.processTick(), 100);
			}
		}
	}

	onPause() {
		// Clear active capturer on pause
		this.activeCapturingTeam = null;
		super.onPause();
	}

	onStop() {
		// Clear active capturer
		this.activeCapturingTeam = null;
		if (this.tickInterval) {
			clearInterval(this.tickInterval);
			this.tickInterval = null;
		}
		super.onStop();
		// Show results screen when game ends
		if (!this.gameEnded) {
			this.showResultsScreen();
		}
	}

	remove() {
		this.activeCapturingTeam = null;
		if (this.tickInterval) {
			clearInterval(this.tickInterval);
			this.tickInterval = null;
		}
		for (const key in this.gameUI) {
			if (this.gameUI[key] && typeof this.gameUI[key].remove === 'function') {
				this.gameUI[key].remove();
			}
		}
		super.remove();
	}
}

class gmDisarm extends gtModule {
	constructor(owner) {
		super(owner);
		this.deviceState = 'UNARMED'; // UNARMED, ARMING, ARMED, DISARMING, DETONATED, DISARMED
		this.armProgress = 0;
		this.disarmProgress = 0;
		this.armingTeam = null;
		this.attackerScore = 0;
		this.defenderScore = 0;
		this.isArming = false;
		this.isDisarming = false;
		this.gameEnded = false;
		// Intervals for continuous tick processing
		this.tickInterval = null;
		this.armInterval = null;
		this.disarmInterval = null;
		this.progressIncrement = 0; // Calculated from timeToArm
		this.disarmProgressIncrement = 0; // Calculated from timeToDisarm
		// Tick sound system
		this.tickSoundInterval = null;
		this.tickSoundDelay = 1000; // Start at 1 tick per second
		this.detonationTotalTime = 0; // Total detonation time in seconds
		this.audioContext = null;
	}
	configUI = {
		usableByTeams: new gtUIBinding(
			this,
			UIValueSource.MULTICHECKED,
			{
				containerID: 'c_usable_by_teams',
				selfID: 'usable_by_teams',
				displayName: 'Attackers (Can Arm)',
				value: getValuesAsArray(Team),
			},
			UIBindingTypeTemplate.TEAMCHECKBOXES,
			ValidationFunction.NONE,
			'gamemode_typespecific',
		),
		timeToArm: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: 'c_time_to_arm',
				selfID: 'time_to_arm',
				displayName: 'Time to Arm',
				value: 5,
			},
			UIBindingTypeTemplate.TIMESS,
			ValidationFunction.UINT,
			'gamemode_typespecific',
		),
		timeToTick: new gtUIBinding(
			this,
			UIValueSource.MULTIVALUE,
			{
				containerID: 'c_time_to_tick',
				selfID: 'time_to_tick',
				displayName: 'Detonation Timer',
				value: [0, 1],
			},
			UIBindingTypeTemplate.TIMEMMSS,
			ValidationFunction.NONE,
			'gamemode_typespecific',
		),
		timeToDisarm: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: 'c_time_to_disarm',
				selfID: 'time_to_disarm',
				displayName: 'Time to Disarm',
				value: 5,
			},
			UIBindingTypeTemplate.TIMESS,
			ValidationFunction.UINT,
			'gamemode_typespecific',
		),
		pointsForArming: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: 'c_points_for_arming',
				selfID: 'points_for_arming',
				displayName: 'Points For Arming',
				value: 25,
			},
			UIBindingTypeTemplate.RANGEDINT,
			ValidationFunction.UINT,
			'gamemode_typespecific',
		),
		pointsForDet: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: 'c_points_for_det',
				selfID: 'points_for_det',
				displayName: 'Points For Detonation',
				value: 75,
			},
			UIBindingTypeTemplate.RANGEDINT,
			ValidationFunction.UINT,
			'gamemode_typespecific',
		),
		pointsForDisarm: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: 'c_points_for_disarm',
				selfID: 'points_for_disarm',
				displayName: 'Points For Disarm',
				value: 100,
			},
			UIBindingTypeTemplate.RANGEDINT,
			ValidationFunction.UINT,
			'gamemode_typespecific',
		),
		switchFromGameTimer: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: 'c_switch_from_game_timer',
				selfID: 'switch_from_game_timer',
				displayName: 'Switch from Game Timer on Armed',
				value: true,
			},
			UIBindingTypeTemplate.BOOL,
			ValidationFunction.BOOL,
			'gamemode_typespecific',
		),
	};
	gameUI = {};
	components = {};

	createComponents() {
		const self = this;
		const attackerTeams = this.configUI.usableByTeams.getValue();

		// Score blocks row
		const scoresHost = document.createElement('div');
		scoresHost.id = 'disarm_scores';
		scoresHost.className = 'game-scores';
		$id('game_ui').appendChild(scoresHost);
		scoresHost.innerHTML = `<div class="score-block"><div class="score-label">Attackers</div><div class="score-value" id="disarm_atk_score">0</div></div><div class="score-block"><div class="score-label">Defenders</div><div class="score-value" id="disarm_def_score">0</div></div>`;
		this.gameUI._scoresContainer = { remove: () => scoresHost.remove() };

		// Progress bar (device state + arming/disarming progress)
		const progressHost = document.createElement('div');
		progressHost.id = 'action_progress_container';
		$id('game_ui').appendChild(progressHost);
		progressHost.innerHTML = `<div class='prog-meter'><div id='action_progress_bar' class='prog-bar'></div><div id='action_progress' class='status'>UNARMED</div></div>`;
		this.gameUI.actionProgress = {
			setValue: (text) => { const el = $id('action_progress'); if (el) el.innerText = text; },
			remove: () => { if (progressHost.parentNode) progressHost.remove(); },
			thisElem: $id('action_progress'),
		};
		this.gameUI._progressBar = $id('action_progress_bar');
		this.gameUI._progressContainer = progressHost;

		// Detonation timer component
		this.components.detonationTimer = new gtComponent(
			this,
			0,
			'game_ui',
			'detonation_timer_container',
			'detonation_timer',
			UIBindingTypeTemplate.SIMPLE,
			'Detonation In:',
			() => {},
			() => {
				const comp = self.components.detonationTimer;
				const remaining = comp.timer.getElapsed();
				const formatted = formatStringFromTimeArray(formatTimeFromSecs(remaining, 2));
				comp.updateValue(formatted);
			},
			() => {
				self.detonate();
			},
		);

		// Action buttons row
		const actionsHost = document.createElement('div');
		actionsHost.id = 'disarm_actions';
		actionsHost.className = 'game-actions';
		$id('game_ui').appendChild(actionsHost);
		this.gameUI._actionsContainer = { remove: () => actionsHost.remove() };

		// Arm buttons for each attacker team
		for (const team of attackerTeams) {
			const teamLower = team.toLowerCase();

			this.gameUI['arm_btn_' + teamLower] = new gtUIBinding(
				this,
				UIValueSource.INNERTEXT,
				{
					containerID: 'arm_btn_container_' + teamLower,
					selfID: 'arm_btn_' + teamLower,
					displayName: 'Arm',
					value: 'Arm',
				},
				UIBindingTypeTemplate.BUTTON,
				ValidationFunction.NONE,
				'disarm_actions',
				() => {},
				() => {},
				true,
			);

			const armBtn = this.gameUI['arm_btn_' + teamLower].thisElem;
			if (armBtn) {
				armBtn.classList.add('btn-team-' + teamLower);
				armBtn.addEventListener('mousedown', () => self.startArm(team));
				armBtn.addEventListener('mouseup', () => self.stopArm());
				armBtn.addEventListener('mouseleave', () => self.stopArm());
				armBtn.addEventListener('touchstart', (e) => { e.preventDefault(); self.startArm(team); });
				armBtn.addEventListener('touchend', () => self.stopArm());
				armBtn.addEventListener('touchcancel', () => self.stopArm());
			}
		}

		// Disarm button
		this.gameUI.disarmBtn = new gtUIBinding(
			this,
			UIValueSource.INNERTEXT,
			{
				containerID: 'disarm_btn_container',
				selfID: 'disarm_btn',
				displayName: 'Disarm',
				value: 'Disarm',
			},
			UIBindingTypeTemplate.BUTTON,
			ValidationFunction.NONE,
			'disarm_actions',
			() => {},
			() => {},
			true,
		);

		const disarmBtn = this.gameUI.disarmBtn.thisElem;
		if (disarmBtn) {
			disarmBtn.addEventListener('mousedown', () => self.startDisarm());
			disarmBtn.addEventListener('mouseup', () => self.stopDisarm());
			disarmBtn.addEventListener('mouseleave', () => self.stopDisarm());
			disarmBtn.addEventListener('touchstart', (e) => { e.preventDefault(); self.startDisarm(); });
			disarmBtn.addEventListener('touchend', () => self.stopDisarm());
			disarmBtn.addEventListener('touchcancel', () => self.stopDisarm());
		}
	}

	startArm(team) {
		if (this.owner.gameState !== GameState.PLAYING) return;
		if (!this.owner.universal.gameStarted) return;
		if (this.gameEnded) return;
		// Can only arm when UNARMED, or continue arming if already ARMING with same team
		if (this.deviceState !== 'UNARMED' && !(this.deviceState === 'ARMING' && this.armingTeam === team)) return;

		this.armingTeam = team;
		this.isArming = true;
		if (this.deviceState === 'UNARMED') {
			this.deviceState = 'ARMING';
			this.updateDeviceStatus();
		}
	}

	stopArm() {
		this.isArming = false;
		// Don't reset progress or state - let processTick handle decay
	}

	// Main tick function - handles arm progress, disarm progress, and decay
	processTick() {
		if (this.gameEnded) return;
		if (this.owner.gameState !== GameState.PLAYING) return;

		let needsStatusUpdate = false;
		let needsProgressUpdate = false;

		// Handle arming state
		if (this.deviceState === 'UNARMED' || this.deviceState === 'ARMING') {
			if (this.isArming) {
				// Actively arming - increase progress
				this.armProgress += this.progressIncrement;
				needsProgressUpdate = true;

				if (this.armProgress >= 100) {
					this.armProgress = 100;
					this.completeArm();
					return;
				}
				// Update device state if just started arming
				if (this.deviceState === 'UNARMED') {
					this.deviceState = 'ARMING';
					needsStatusUpdate = true;
				}
			} else if (this.armProgress > 0) {
				// Not actively arming but has progress - decay
				this.armProgress -= this.progressIncrement;
				needsProgressUpdate = true;

				if (this.armProgress <= 0) {
					this.armProgress = 0;
					this.armingTeam = null;
					if (this.deviceState === 'ARMING') {
						this.deviceState = 'UNARMED';
						needsStatusUpdate = true;
					}
				}
			}
		}

		// Handle disarming state (only when device is ARMED or DISARMING)
		if (this.deviceState === 'ARMED' || this.deviceState === 'DISARMING') {
			if (this.isDisarming) {
				// Actively disarming - increase disarm progress
				this.disarmProgress += this.disarmProgressIncrement;
				needsProgressUpdate = true;

				if (this.disarmProgress >= 100) {
					this.disarmProgress = 100;
					this.completeDisarm();
					return;
				}
				// Update device state if just started disarming
				if (this.deviceState === 'ARMED') {
					this.deviceState = 'DISARMING';
					needsStatusUpdate = true;
				}
			} else if (this.disarmProgress > 0) {
				// Not actively disarming but has progress - decay
				this.disarmProgress -= this.disarmProgressIncrement;
				needsProgressUpdate = true;

				if (this.disarmProgress <= 0) {
					this.disarmProgress = 0;
					if (this.deviceState === 'DISARMING') {
						this.deviceState = 'ARMED';
						needsStatusUpdate = true;
					}
				}
			}
		}

		if (needsStatusUpdate || needsProgressUpdate) this.updateProgressDisplay();
		if (needsStatusUpdate) this.updateButtonStates();
	}

	completeArm() {
		this.stopArm();
		this.deviceState = 'ARMED';
		this.armProgress = 100;
		this.owner.audioQueue.fire(AudioHook.BOMB_ARMED);

		// Award arming points
		const pointsForArming = parseInt(this.configUI.pointsForArming.getValue()) || 25;
		this.attackerScore += pointsForArming;

		this.updateDeviceStatus();
		this.updateScoreDisplays();
		this.updateButtonStates();

		// Start detonation timer (runs internally but hidden)
		const tickTimeArr = this.configUI.timeToTick.getValue();
		const tickTimeSecs = secondsFromFormattedTime(tickTimeArr);
		this.components.detonationTimer.setDuration(tickTimeSecs);
		this.detonationTotalTime = tickTimeSecs;

		// Keep timer display hidden - we use tick sound instead
		if (this.components.detonationTimer.uiBinding.containerElem) {
			this.components.detonationTimer.uiBinding.containerElem.hide();
		}

		this.components.detonationTimer.play();

		// Start the accelerating tick sound
		this.startTickSound();

		// Optionally pause global timer
		if (this.configUI.switchFromGameTimer.getValue()) {
			this.owner.universal.components.globalTimer.pause();
		}
	}

	startDisarm() {
		if (this.owner.gameState !== GameState.PLAYING) return;
		if (!this.owner.universal.gameStarted) return;
		if (this.gameEnded) return;
		// Can only disarm when ARMED, or continue disarming if already DISARMING
		if (this.deviceState !== 'ARMED' && this.deviceState !== 'DISARMING') return;

		this.isDisarming = true;
		if (this.deviceState === 'ARMED') {
			this.deviceState = 'DISARMING';
			this.updateDeviceStatus();
		}
	}

	stopDisarm() {
		this.isDisarming = false;
		// Don't reset progress or state - let processTick handle decay
	}

	completeDisarm() {
		this.stopDisarm();
		this.deviceState = 'DISARMED';
		this.owner.audioQueue.fire(AudioHook.BOMB_DISARMED);

		// Stop detonation timer and tick sound
		this.components.detonationTimer.stop();
		this.stopTickSound();

		// Award disarm points
		const pointsForDisarm = parseInt(this.configUI.pointsForDisarm.getValue()) || 100;
		this.defenderScore += pointsForDisarm;

		this.updateDeviceStatus();
		this.updateScoreDisplays();
		this.updateButtonStates();

		// Defenders win this round
		this.owner.triggerAction(TriggerAction.STOP);
	}

	detonate() {
		this.deviceState = 'DETONATED';
		this.owner.audioQueue.fire(AudioHook.BOMB_DETONATED);

		// Stop tick sound
		this.stopTickSound();

		// Award detonation points
		const pointsForDet = parseInt(this.configUI.pointsForDet.getValue()) || 75;
		this.attackerScore += pointsForDet;

		this.updateDeviceStatus();
		this.updateScoreDisplays();
		this.updateButtonStates();

		// Attackers win
		this.owner.triggerAction(TriggerAction.STOP);
	}

	// Tick sound system - accelerating tick for detonation countdown
	startTickSound() {
		this.stopTickSound(); // Clear any existing
		this.tickSoundDelay = 1000; // Start at 1 tick per second
		this.nextSpeedupTime = this.detonationTotalTime / 2; // Speed up when half remaining

		// Initialize audio context if needed (must be done after user interaction)
		if (!this.audioContext) {
			try {
				this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
			} catch (e) {
				console.warn('Web Audio API not supported');
				return;
			}
		}

		// Play first tick immediately
		this.playTickSound();

		// Schedule next tick
		this.scheduleNextTick();
	}

	stopTickSound() {
		if (this.tickSoundInterval) {
			clearTimeout(this.tickSoundInterval);
			this.tickSoundInterval = null;
		}
	}

	scheduleNextTick() {
		if (this.gameEnded) return;
		if (this.deviceState !== 'ARMED' && this.deviceState !== 'DISARMING') return;

		// Get remaining time and check if we should speed up
		const remaining = this.components.detonationTimer.timer.getElapsed();

		// Double the tick speed each time we pass a "half remaining" threshold
		// Start at total time, speed up at total/2, total/4, total/8, etc.
		if (remaining <= this.nextSpeedupTime && this.tickSoundDelay > 50) {
			this.tickSoundDelay = Math.max(50, this.tickSoundDelay / 2);
			this.nextSpeedupTime = this.nextSpeedupTime / 2;
		}

		this.tickSoundInterval = setTimeout(() => {
			if (this.deviceState === 'ARMED' || this.deviceState === 'DISARMING') {
				this.playTickSound();
				this.scheduleNextTick();
			}
		}, this.tickSoundDelay);
	}

	playTickSound() {
		if (!this.audioContext) return;
		if (this.owner.audioMuted) return;

		// Resume context if suspended (browser autoplay policy)
		if (this.audioContext.state === 'suspended') {
			this.audioContext.resume();
		}

		const oscillator = this.audioContext.createOscillator();
		const gainNode = this.audioContext.createGain();

		oscillator.connect(gainNode);
		gainNode.connect(this.audioContext.destination);

		// Short beep sound - higher frequency as time gets shorter
		const baseFreq = 800;
		const freqMultiplier = Math.max(1, 2 - (this.tickSoundDelay / 1000)); // Higher pitch at faster tick
		oscillator.frequency.value = baseFreq * freqMultiplier;
		oscillator.type = 'square';

		// Quick attack and decay
		const now = this.audioContext.currentTime;
		gainNode.gain.setValueAtTime(0, now);
		gainNode.gain.linearRampToValueAtTime(0.3, now + 0.01);
		gainNode.gain.linearRampToValueAtTime(0, now + 0.08);

		oscillator.start(now);
		oscillator.stop(now + 0.1);
	}

	updateDeviceStatus() {
		this.updateProgressDisplay();
	}

	updateProgressDisplay() {
		const bar = this.gameUI._progressBar;

		if (this.disarmProgress > 0) {
			const pct = Math.round(this.disarmProgress);
			this.gameUI.actionProgress.setValue('Disarming: ' + pct + '%');
			if (bar) {
				bar.style.width = pct + '%';
				bar.className = 'prog-bar';
			}
		} else if (this.armProgress > 0 && this.armProgress < 100) {
			const pct = Math.round(this.armProgress);
			this.gameUI.actionProgress.setValue('Arming: ' + pct + '%');
			if (bar) {
				bar.style.width = pct + '%';
				bar.className = 'prog-bar';
				if (this.armingTeam) bar.classList.add('team-' + this.armingTeam.toLowerCase());
			}
		} else {
			// No active progress - show device state
			this.gameUI.actionProgress.setValue(this.deviceState);
			if (bar) {
				bar.className = 'prog-bar';
				if (this.armProgress >= 100 && this.armingTeam) {
					// Device is armed - show full bar with team color
					bar.style.width = '100%';
					bar.classList.add('team-' + this.armingTeam.toLowerCase());
				} else {
					bar.style.width = '0%';
				}
			}
		}
	}

	updateScoreDisplays() {
		const atkEl = $id('disarm_atk_score');
		if (atkEl) atkEl.innerText = this.attackerScore;
		const defEl = $id('disarm_def_score');
		if (defEl) defEl.innerText = this.defenderScore;
	}

	setButtonsEnabled(enabled) {
		const attackerTeams = this.configUI.usableByTeams.getValue();

		// Arm buttons - show when enabled and UNARMED
		for (const team of attackerTeams) {
			const teamLower = team.toLowerCase();
			const btn = this.gameUI['arm_btn_' + teamLower];
			if (btn && btn.containerElem) {
				if (enabled && this.deviceState === 'UNARMED') {
					btn.containerElem.classList.remove('hide');
				} else {
					btn.containerElem.classList.add('hide');
				}
			}
		}

		// Disarm button - show when enabled and ARMED/DISARMING
		if (this.gameUI.disarmBtn && this.gameUI.disarmBtn.containerElem) {
			if (enabled && (this.deviceState === 'ARMED' || this.deviceState === 'DISARMING')) {
				this.gameUI.disarmBtn.containerElem.classList.remove('hide');
			} else {
				this.gameUI.disarmBtn.containerElem.classList.add('hide');
			}
		}
	}

	updateButtonStates() {
		const attackerTeams = this.configUI.usableByTeams.getValue();

		// Arm buttons - visible only when UNARMED
		for (const team of attackerTeams) {
			const teamLower = team.toLowerCase();
			const btn = this.gameUI['arm_btn_' + teamLower];
			if (btn && btn.containerElem) {
				if (this.deviceState === 'UNARMED' && !this.gameEnded) {
					btn.containerElem.classList.remove('hide');
				} else {
					btn.containerElem.classList.add('hide');
				}
			}
		}

		// Disarm button - visible only when ARMED/DISARMING
		if (this.gameUI.disarmBtn && this.gameUI.disarmBtn.containerElem) {
			if ((this.deviceState === 'ARMED' || this.deviceState === 'DISARMING') && !this.gameEnded) {
				this.gameUI.disarmBtn.containerElem.classList.remove('hide');
			} else {
				this.gameUI.disarmBtn.containerElem.classList.add('hide');
			}
		}
	}

	onInitPlay() {
		// Clear any existing intervals FIRST to prevent interference
		if (this.armInterval) {
			clearInterval(this.armInterval);
			this.armInterval = null;
		}
		if (this.disarmInterval) {
			clearInterval(this.disarmInterval);
			this.disarmInterval = null;
		}
		if (this.tickSoundInterval) {
			clearInterval(this.tickSoundInterval);
			this.tickSoundInterval = null;
		}

		// Clean up any existing UI elements (e.g., from results screen)
		for (const key in this.gameUI) {
			if (this.gameUI[key] && typeof this.gameUI[key].remove === 'function') {
				this.gameUI[key].remove();
			}
		}
		this.gameUI = {};

		// Clean up existing components
		for (const key in this.components) {
			if (this.components[key] && typeof this.components[key].remove === 'function') {
				this.components[key].remove();
			}
		}
		this.components = {};

		this.createComponents();

		// Reset ALL state variables
		this.deviceState = 'UNARMED';
		this.armProgress = 0;
		this.disarmProgress = 0;
		this.attackerScore = 0;
		this.defenderScore = 0;
		this.gameEnded = false;
		this.isArming = false;
		this.isDisarming = false;
		this.armingTeam = null;

		// Calculate progress increments (same rate for progress and decay)
		// Tick runs at 100ms, so 10 ticks per second
		const timeToArm = parseInt(this.configUI.timeToArm.getValue()) || 5;
		const timeToDisarm = parseInt(this.configUI.timeToDisarm.getValue()) || 5;
		this.progressIncrement = 100 / (timeToArm * 10);
		this.disarmProgressIncrement = 100 / (timeToDisarm * 10);

		// Store detonation total time for tick sound calculations
		const tickTimeArr = this.configUI.timeToTick.getValue();
		this.detonationTotalTime = secondsFromFormattedTime(tickTimeArr);
		this.tickSoundDelay = 1000; // Reset to 1 tick per second

		// Initialize components (creates uiBinding and timer)
		super.onInitPlay();

		this.updateProgressDisplay();
		this.updateScoreDisplays();

		// Hide detonation timer display (we use tick sound instead)
		if (this.components.detonationTimer && this.components.detonationTimer.uiBinding) {
			if (this.components.detonationTimer.uiBinding.containerElem) {
				this.components.detonationTimer.uiBinding.containerElem.hide();
			}
		}

		// Disable buttons until game starts
		this.setButtonsEnabled(false);
	}

	onPlay() {
		// Only enable if game has already started (resuming from pause)
		if (this.owner.universal.gameStarted && !this.gameEnded) {
			this.setButtonsEnabled(true);
			this.updateButtonStates();
			// Resume the tick interval
			if (!this.tickInterval) {
				this.tickInterval = setInterval(() => this.processTick(), 100);
			}
			// Resume detonation timer and tick sound if armed
			if (this.deviceState === 'ARMED' || this.deviceState === 'DISARMING') {
				this.components.detonationTimer.play();
				this.startTickSound();
			}
		}
	}

	onGameStart() {
		// Called when game actually starts (after countdown)
		if (!this.gameEnded) {
			this.setButtonsEnabled(true);
			this.updateButtonStates();
			// Start the tick interval
			if (!this.tickInterval) {
				this.tickInterval = setInterval(() => this.processTick(), 100);
			}
		}
	}

	onPause() {
		this.stopArm();
		this.stopDisarm();
		this.setButtonsEnabled(false);
		// Pause the tick interval
		if (this.tickInterval) {
			clearInterval(this.tickInterval);
			this.tickInterval = null;
		}
		// Pause tick sound
		this.stopTickSound();
		if (this.components.detonationTimer) {
			this.components.detonationTimer.pause();
		}
	}

	onStop() {
		this.stopArm();
		this.stopDisarm();
		// Clear the tick interval
		if (this.tickInterval) {
			clearInterval(this.tickInterval);
			this.tickInterval = null;
		}
		// Stop tick sound
		this.stopTickSound();
		if (this.components.detonationTimer) {
			this.components.detonationTimer.stop();
		}
		super.onStop();
		// Show results screen when game ends
		if (!this.gameEnded) {
			this.showResultsScreen();
		}
	}

	showResultsScreen() {
		this.gameEnded = true;

		// Determine winner based on final state and scores
		let winnerText;
		if (this.deviceState === 'DETONATED') {
			winnerText = 'Attackers Win! (Detonation)';
			this.owner.audioQueue.fire(AudioHook.ATTACKERS_WIN);
		} else if (this.deviceState === 'DISARMED') {
			winnerText = 'Defenders Win! (Disarmed)';
			this.owner.audioQueue.fire(AudioHook.DEFENDERS_WIN);
		} else if (this.attackerScore > this.defenderScore) {
			winnerText = 'Attackers Win!';
			this.owner.audioQueue.fire(AudioHook.ATTACKERS_WIN);
		} else if (this.defenderScore > this.attackerScore) {
			winnerText = 'Defenders Win!';
			this.owner.audioQueue.fire(AudioHook.DEFENDERS_WIN);
		} else {
			winnerText = 'Draw!';
			this.owner.audioQueue.fire(AudioHook.DRAW);
		}
		this.owner.audioQueue.fire(AudioHook.GAME_OVER);

		// Clear game UI elements
		for (const key in this.gameUI) {
			if (this.gameUI[key] && typeof this.gameUI[key].remove === 'function') {
				this.gameUI[key].remove();
			}
		}
		this.gameUI = {};

		// Remove component UI elements
		for (const key in this.components) {
			if (this.components[key] && this.components[key].uiBinding && typeof this.components[key].uiBinding.remove === 'function') {
				this.components[key].uiBinding.remove();
			}
		}

		// Create results screen
		this.gameUI.resultsHeader = new gtUIBinding(
			this,
			UIValueSource.INNERTEXT,
			{
				containerID: 'results_header_container',
				selfID: 'results_header',
				displayName: 'Results',
				value: 'GAME OVER',
				tag: 'h1',
			},
			UIBindingTypeTemplate.SIMPLE,
			ValidationFunction.NONE,
			'game_ui',
		);

		this.gameUI.winnerDisplay = new gtUIBinding(
			this,
			UIValueSource.INNERTEXT,
			{
				containerID: 'winner_display_container',
				selfID: 'winner_display',
				displayName: 'Winner',
				value: winnerText,
				tag: 'h2',
			},
			UIBindingTypeTemplate.SIMPLE,
			ValidationFunction.NONE,
			'game_ui',
		);

		this.gameUI.deviceStateDisplay = new gtUIBinding(
			this,
			UIValueSource.INNERTEXT,
			{
				containerID: 'device_state_container',
				selfID: 'device_state_display',
				displayName: 'Device State',
				value: 'Final Device State: ' + this.deviceState,
				tag: 'h3',
			},
			UIBindingTypeTemplate.SIMPLE,
			ValidationFunction.NONE,
			'game_ui',
		);

		this.gameUI.scoresHeader = new gtUIBinding(
			this,
			UIValueSource.INNERTEXT,
			{
				containerID: 'scores_header_container',
				selfID: 'scores_header',
				displayName: 'Final Scores',
				value: 'Final Scores:',
				tag: 'h3',
			},
			UIBindingTypeTemplate.SIMPLE,
			ValidationFunction.NONE,
			'game_ui',
		);

		const attackerWins = this.attackerScore > this.defenderScore || this.deviceState === 'DETONATED';
		const defenderWins = this.defenderScore > this.attackerScore || this.deviceState === 'DISARMED';

		this.gameUI.finalAttackerScore = new gtUIBinding(
			this,
			UIValueSource.INNERTEXT,
			{
				containerID: 'final_attacker_score_container',
				selfID: 'final_attacker_score',
				displayName: 'Attackers Final Score',
				value: 'Attackers: ' + this.attackerScore + ' pts' + (attackerWins ? ' (Winner)' : ''),
				tag: 'p',
			},
			UIBindingTypeTemplate.SIMPLE,
			ValidationFunction.NONE,
			'game_ui',
		);

		this.gameUI.finalDefenderScore = new gtUIBinding(
			this,
			UIValueSource.INNERTEXT,
			{
				containerID: 'final_defender_score_container',
				selfID: 'final_defender_score',
				displayName: 'Defenders Final Score',
				value: 'Defenders: ' + this.defenderScore + ' pts' + (defenderWins ? ' (Winner)' : ''),
				tag: 'p',
			},
			UIBindingTypeTemplate.SIMPLE,
			ValidationFunction.NONE,
			'game_ui',
		);
	}

	remove() {
		this.stopArm();
		this.stopDisarm();
		// Clear tick interval
		if (this.tickInterval) {
			clearInterval(this.tickInterval);
			this.tickInterval = null;
		}
		// Stop tick sound
		this.stopTickSound();
		for (const key in this.gameUI) {
			if (this.gameUI[key] && typeof this.gameUI[key].remove === 'function') {
				this.gameUI[key].remove();
			}
		}
		super.remove();
	}
}

class gm3T extends gtModule {
	constructor(owner) {
		super(owner);
		this.playerRoles = []; // Array of roles indexed by player number
		this.revealingPlayer = null;
		this.eliminatedPlayers = []; // Track eliminated players
		this.gameStarted = false; // Differentiate between role reveal phase and gameplay phase
		this.rolesAssignedForSession = false; // Track if roles assigned for current session
	}
	configUI = {
		totalPlayers: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: 'c_total_players',
				selfID: 'total_players',
				displayName: 'Total Players',
				value: 10,
			},
			UIBindingTypeTemplate.RANGEDINT,
			ValidationFunction.UINT,
			'gamemode_typespecific',
		),
		sheriffCount: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: 'c_sheriff_count',
				selfID: 'sheriff_count',
				displayName: 'Sheriff Count',
				value: 1,
			},
			UIBindingTypeTemplate.RANGEDINT,
			ValidationFunction.UINT,
			'gamemode_typespecific',
		),
		traitorCount: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: 'c_traitor_count',
				selfID: 'traitor_count',
				displayName: 'Traitor Count',
				value: 2,
			},
			UIBindingTypeTemplate.RANGEDINT,
			ValidationFunction.UINT,
			'gamemode_typespecific',
		),
	};
	gameUI = {};
	components = {};

	shuffleArray(array) {
		// Fisher-Yates shuffle
		for (let i = array.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[array[i], array[j]] = [array[j], array[i]];
		}
		return array;
	}

	assignRoles() {
		// Only assign roles once per game session to ensure consistency
		if (this.rolesAssignedForSession) {
			console.warn('⚠️ assignRoles() called but roles already assigned for this session - skipping to maintain consistency');
			return;
		}

		const totalPlayers = parseInt(this.configUI.totalPlayers.getValue()) || 10;
		const sheriffCount = parseInt(this.configUI.sheriffCount.getValue()) || 1;
		const traitorCount = parseInt(this.configUI.traitorCount.getValue()) || 2;
		const innocentCount = Math.max(0, totalPlayers - sheriffCount - traitorCount);

		// Create role array
		this.playerRoles = [];
		for (let i = 0; i < traitorCount; i++) this.playerRoles.push('TRAITOR');
		for (let i = 0; i < sheriffCount; i++) this.playerRoles.push('SHERIFF');
		for (let i = 0; i < innocentCount; i++) this.playerRoles.push('INNOCENT');

		// Shuffle roles
		this.shuffleArray(this.playerRoles);
		this.rolesAssignedForSession = true; // Mark roles as assigned
		console.log('✓ Roles assigned and shuffled for', totalPlayers, 'players:', this.playerRoles);
	}

	createComponents() {
		const self = this;
		const totalPlayers = parseInt(this.configUI.totalPlayers.getValue()) || 10;

		// Instructions
		this.gameUI.instructions = new gtUIBinding(
			this,
			UIValueSource.INNERTEXT,
			{
				containerID: 'ttt_instructions_container',
				selfID: 'ttt_instructions',
				displayName: 'Instructions',
				value: 'Hold your player button to view your role. Don\'t let others see!',
				tag: 'p',
			},
			UIBindingTypeTemplate.SIMPLE,
			ValidationFunction.NONE,
			'game_ui',
		);

		// Role reveal display (hidden by default)
		this.gameUI.roleReveal = new gtUIBinding(
			this,
			UIValueSource.INNERTEXT,
			{
				containerID: 'role_reveal_container',
				selfID: 'role_reveal',
				displayName: 'Your Role',
				value: '\u00A0', // Unicode non-breaking space to maintain line height
				tag: 'h1',
			},
			UIBindingTypeTemplate.SIMPLE,
			ValidationFunction.NONE,
			'game_ui',
		);

		// Player buttons container
		this.gameUI.playersContainer = new gtUIBinding(
			this,
			UIValueSource.INNERTEXT,
			{
				containerID: 'players_container',
				selfID: 'players_label',
				displayName: 'Players',
				value: 'Select Your Player Number:',
				tag: 'h3',
			},
			UIBindingTypeTemplate.SIMPLE,
			ValidationFunction.NONE,
			'game_ui',
		);

		// Create a button for each player
		for (let i = 0; i < totalPlayers; i++) {
			const playerNum = i + 1;

			this.gameUI['player_btn_' + playerNum] = new gtUIBinding(
				this,
				UIValueSource.INNERTEXT,
				{
					containerID: 'player_btn_container_' + playerNum,
					selfID: 'player_btn_' + playerNum,
					displayName: 'Player ' + playerNum,
					value: 'Player ' + playerNum,
				},
				UIBindingTypeTemplate.BUTTON,
				ValidationFunction.NONE,
				'players_container',
				() => {},
				() => {},
				true,
			);

			const btn = this.gameUI['player_btn_' + playerNum].thisElem;
			if (btn) {
				// Hold-to-reveal role (pre-game)
				btn.addEventListener('mousedown', () => self.showRole(i));
				btn.addEventListener('mouseup', () => self.hideRole());
				btn.addEventListener('mouseleave', () => self.hideRole());
				btn.addEventListener('touchstart', (e) => { e.preventDefault(); self.showRole(i); });
				btn.addEventListener('touchend', () => self.hideRole());
				btn.addEventListener('touchcancel', () => self.hideRole());

				// Click-to-eliminate (during game)
				btn.addEventListener('click', () => self.toggleElimination(i));
			}
		}
	}

	showRole(playerIndex) {
		if (playerIndex < 0 || playerIndex >= this.playerRoles.length) return;
		if (this.gameStarted) return; // Elimination mode

		this.revealingPlayer = playerIndex;
		const role = this.playerRoles[playerIndex];

		// Show role with appropriate styling
		let roleText = role;
		switch (role) {
			case 'TRAITOR':
				roleText = 'TRAITOR';
				break;
			case 'SHERIFF':
				roleText = 'SHERIFF';
				break;
			case 'INNOCENT':
				roleText = 'INNOCENT';
				break;
		}

		console.log('🎭 SHOWING ROLE:', roleText, 'for Player', playerIndex + 1);

		// Just set the value - element is always visible (no hide class)
		this.gameUI.roleReveal.setValue(roleText);
	}

	hideRole() {
		if (this.revealingPlayer === null) return;
		if (this.gameStarted) return; // Don't hide in elimination mode

		console.log('👻 HIDING ROLE for Player', this.revealingPlayer + 1);

		this.revealingPlayer = null;
		// Just set to Unicode non-breaking space - element stays visible (no hide class) to maintain layout
		this.gameUI.roleReveal.setValue('\u00A0');
	}

	toggleElimination(playerIndex) {
		if (!this.gameStarted) return;
		if (playerIndex < 0 || playerIndex >= this.playerRoles.length) return;

		const playerNum = playerIndex + 1;
		const btn = this.gameUI['player_btn_' + playerNum];
		if (!btn || !btn.thisElem) return;

		// Toggle elimination status
		const wasEliminated = this.eliminatedPlayers.includes(playerIndex);
		if (wasEliminated) {
			// Un-eliminate
			this.eliminatedPlayers = this.eliminatedPlayers.filter(p => p !== playerIndex);
			btn.thisElem.classList.remove('eliminated');
			btn.setValue('Player ' + playerNum);
		} else {
			// Eliminate
			this.eliminatedPlayers.push(playerIndex);
			btn.thisElem.classList.add('eliminated');
			btn.setValue('Player ' + playerNum + ' (Eliminated)');
		}

		// Check win condition after each elimination
		this.checkWinCondition();
	}

	checkWinCondition() {
		if (!this.gameStarted) return;

		// Count remaining players by role
		let remainingTraitors = 0;
		let remainingNonTraitors = 0;
		for (let i = 0; i < this.playerRoles.length; i++) {
			if (!this.eliminatedPlayers.includes(i)) {
				if (this.playerRoles[i] === 'TRAITOR') {
					remainingTraitors++;
				} else {
					remainingNonTraitors++;
				}
			}
		}

		// Win conditions:
		// - Innocents win if all traitors eliminated
		// - Traitors win if all non-traitors eliminated
		if (remainingTraitors === 0 || remainingNonTraitors === 0) {
			console.log('Game ending early - Traitors:', remainingTraitors, 'Non-traitors:', remainingNonTraitors);
			this.owner.triggerAction(TriggerAction.STOP);
		}
	}

	onInitPlay() {
		// Clean up any existing UI elements
		for (const key in this.gameUI) {
			if (this.gameUI[key] && typeof this.gameUI[key].remove === 'function') {
				this.gameUI[key].remove();
			}
		}
		this.gameUI = {};

		// Reset state - but preserve playerRoles if already assigned for this session
		if (!this.rolesAssignedForSession) {
			this.playerRoles = [];
		}
		this.revealingPlayer = null;
		this.eliminatedPlayers = [];
		this.gameStarted = false;

		// Assign roles (will only run if not already assigned for this session)
		this.assignRoles();
		this.createComponents();

		// Initialize components (creates DOM elements)
		super.onInitPlay();

		// Role reveal starts with Unicode non-breaking space, no hide class needed
	}

	onPlay() {
		// Resume from pause - nothing special needed
	}

	onGameStart() {
		// Called when countdown ends and game actually starts
		this.gameStarted = true;

		// Update instructions for elimination mode
		if (this.gameUI.instructions) {
			this.gameUI.instructions.setValue('Moderator: Click a player button to mark them as eliminated.');
		}

		// Hide role reveal if showing
		this.hideRole();
	}

	onReset() {
		// Called when Reset button is clicked from game over screen
		// Reset the session flag so fresh roles will be assigned
		console.log('🎲 3T: Resetting for new game - will shuffle fresh roles');
		this.rolesAssignedForSession = false;
	}

	onPause() {
		this.hideRole();
	}

	onStop() {
		this.hideRole();
		super.onStop();

		// Show results screen
		if (this.gameStarted) {
			this.showResultsScreen();
		}
	}

	showResultsScreen() {
		// Count remaining players by role
		let remainingTraitors = 0;
		let totalTraitors = 0;
		let remainingNonTraitors = 0;
		let totalNonTraitors = 0;

		for (let i = 0; i < this.playerRoles.length; i++) {
			if (this.playerRoles[i] === 'TRAITOR') {
				totalTraitors++;
				if (!this.eliminatedPlayers.includes(i)) {
					remainingTraitors++;
				}
			} else {
				totalNonTraitors++;
				if (!this.eliminatedPlayers.includes(i)) {
					remainingNonTraitors++;
				}
			}
		}

		// Determine winner based on game state:
		// - Innocents win if all traitors eliminated
		// - Traitors win if all non-traitors eliminated OR time ran out with traitors still alive
		let winnerText;
		let winReason;
		if (remainingTraitors === 0) {
			winnerText = 'Innocents Win!';
			winReason = 'All traitors eliminated';
			this.owner.audioQueue.fire(AudioHook.INNOCENTS_WIN);
		} else if (remainingNonTraitors === 0) {
			winnerText = 'Traitors Win!';
			winReason = 'All innocents eliminated';
			this.owner.audioQueue.fire(AudioHook.TRAITORS_WIN);
		} else {
			// Both sides have survivors - traitors win by time
			winnerText = 'Traitors Win!';
			winReason = 'Survived until time ran out';
			this.owner.audioQueue.fire(AudioHook.TRAITORS_WIN);
		}
		this.owner.audioQueue.fire(AudioHook.GAME_OVER);

		// Clear existing UI
		for (const key in this.gameUI) {
			if (this.gameUI[key] && typeof this.gameUI[key].remove === 'function') {
				this.gameUI[key].remove();
			}
		}
		this.gameUI = {};

		// Create results screen
		this.gameUI.resultsHeader = new gtUIBinding(
			this,
			UIValueSource.INNERTEXT,
			{
				containerID: 'results_header_container',
				selfID: 'results_header',
				displayName: 'Results',
				value: 'GAME OVER',
				tag: 'h1',
			},
			UIBindingTypeTemplate.SIMPLE,
			ValidationFunction.NONE,
			'game_ui',
		);

		this.gameUI.winnerDisplay = new gtUIBinding(
			this,
			UIValueSource.INNERTEXT,
			{
				containerID: 'winner_display_container',
				selfID: 'winner_display',
				displayName: 'Winner',
				value: winnerText,
				tag: 'h2',
			},
			UIBindingTypeTemplate.SIMPLE,
			ValidationFunction.NONE,
			'game_ui',
		);

		this.gameUI.winReason = new gtUIBinding(
			this,
			UIValueSource.INNERTEXT,
			{
				containerID: 'win_reason_container',
				selfID: 'win_reason',
				displayName: 'Win Reason',
				value: winReason,
				tag: 'h3',
			},
			UIBindingTypeTemplate.SIMPLE,
			ValidationFunction.NONE,
			'game_ui',
		);

		this.gameUI.traitorStatus = new gtUIBinding(
			this,
			UIValueSource.INNERTEXT,
			{
				containerID: 'traitor_status_container',
				selfID: 'traitor_status',
				displayName: 'Traitor Status',
				value: remainingTraitors + ' of ' + totalTraitors + ' traitors remaining',
				tag: 'h3',
			},
			UIBindingTypeTemplate.SIMPLE,
			ValidationFunction.NONE,
			'game_ui',
		);

		// Show all player roles
		this.gameUI.rolesHeader = new gtUIBinding(
			this,
			UIValueSource.INNERTEXT,
			{
				containerID: 'roles_header_container',
				selfID: 'roles_header',
				displayName: 'Player Roles',
				value: 'Player Roles:',
				tag: 'h3',
			},
			UIBindingTypeTemplate.SIMPLE,
			ValidationFunction.NONE,
			'game_ui',
		);

		// List each player with their role
		for (let i = 0; i < this.playerRoles.length; i++) {
			const playerNum = i + 1;
			const role = this.playerRoles[i];
			const eliminated = this.eliminatedPlayers.includes(i) ? ' (Eliminated)' : '';

			this.gameUI['player_role_' + playerNum] = new gtUIBinding(
				this,
				UIValueSource.INNERTEXT,
				{
					containerID: 'player_role_container_' + playerNum,
					selfID: 'player_role_' + playerNum,
					displayName: 'Player ' + playerNum,
					value: 'Player ' + playerNum + ': ' + role + eliminated,
					tag: 'p',
				},
				UIBindingTypeTemplate.SIMPLE,
				ValidationFunction.NONE,
				'game_ui',
			);
		}
	}

	remove() {
		this.hideRole();
		// Reset roles flag so new game gets new roles
		this.rolesAssignedForSession = false;
		for (const key in this.gameUI) {
			if (this.gameUI[key] && typeof this.gameUI[key].remove === 'function') {
				this.gameUI[key].remove();
			}
		}
		super.remove();
	}
}

/*
 * gmTemplate - Developer Reference Template
 * Copy this when creating a new game mode. See CLAUDE.md for full instructions.
 *
class gmTemplate extends gtModule {
	constructor(owner) {
		super(owner);
	}
	configUI = {
		// UI bindings for config screen options
	};
	gameUI = {
		// UI bindings for gameplay display elements
	};
	components = {
		// gtComponent instances for timers/actions
	};
}
*/

// 05 app

class gtApp {
	configManager;
	gameManager;
	goToPlay(){
		//console.log('goto play');
		const preset = this.configManager.getCurrentPreset();
		this.gameManager.setConfig(preset);
		this.gameManager.initPlay();

		// Update game title with preset name and game type
		const gameName = preset.universal.gameName;
		const gameType = preset.universal.gameType;
		const gameTitle = `${gameName} - ${gameType}`;
		$('#game h1').innerText = gameTitle;

		SetPage(AppPage.GAME);
	}
	init() {
		this.configManager = new gtConfigManager(this);
		this.gameManager = new gtGameManager(this);
	}
}

let app = new gtApp();

document.addEventListener('DOMContentLoaded', () => app.init());