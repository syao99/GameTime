/*
contents:
00 overloads, shortcuts, helpers, statics
01 enums & globals
02 base framework classes
03 specific framework classes
04 implemented classes & data/state
05 app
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
const $ = (selector) => document.querySelector(selector);
const elemByID = (ID) => document.getElementById(ID);
getNestedValue = (obj, keys) => {
	return keys.reduce((current, key) => {
		return current ? current[key] : undefined;
	}, obj);
}
/*setNestedValue = (obj, keys, value) => { // DOESN'T WORK, bugs out after first attempt
	// Navigate to the object immediately before the target property.
	const lastKey = keys.pop();
	const target = keys.reduce((current, key) => {
		if (current[key] === undefined) current[key] = {};
		return current[key];
	}, obj);
	target[lastKey] = value;
}*/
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
		//console.log(source);
		if (typeof destination[key].setValue === 'function')
		destination[key].setValue(source[key]);
	});
}
resetObjData = (destination) => {
	Object.keys(destination).forEach(key => {
		//console.log(destination);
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
isButton = (elem) => {

}

// 01 enums & globals

const Team = Object.freeze({
	RED: 'Red',
	BLUE: 'Blue',
	/* GREEN: 'Green',
	YELLOW: 'Yellow', */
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
			${params.displayName} <input type='number' id='${params.selfID}_hrs' min='0' max='24' value='${params.value[2]}' />h
			&nbsp;:&nbsp;
			<input type='number' id='${params.selfID}_mins' min='0' max='59' value='${params.value[1]}' />m
			&nbsp;:&nbsp;
			<input type='number' id='${params.selfID}_secs' min='0' max='59' value='${params.value[0]}' />s
		</label>
		`,
	TIMEMMSS: (params) =>
		`
		<label id='${params.containerID}' class='line-item'>
			${params.displayName} <input type='number' id='${params.selfID}_mins' min='0' max='59' value='${params.value[1]}' />m
			&nbsp;:&nbsp;
			<input type='number' id='${params.selfID}_secs' min='0' max='59' value='${params.value[0]}' />s
		</label>
		`,
	TIMESS: (params) =>
		`
		<label id='${params.containerID}' class='line-item'>
			${params.displayName} <input type='number' id='${params.selfID}' min='0' max='59' value='${params.value}' />s
		</label>
		`,
	STRING: (params) =>
		`
		<label id='${params.containerID}' class='line-item'>
			${params.displayName} <input type='text' id='${params.selfID}' value='${params.value}' />
		</label>
		`,
	RANGEDINT: (params) =>
		`
		<label id='${params.containerID}' class='line-item'>
			${params.displayName} <input type='number' id='${params.selfID}' min=${params.min} max=${params.max} value='${params.value}' />
		</label>
		`,
	BOOL: (params) =>
		`
		<label id='${params.containerID}' class='line-item wb wb-switch'>
			${params.displayName} <input type='checkbox' id='${params.selfID}' ${params.value ? `checked` : ``} /><span class='wb'></span>
		</label>
		`,
	SELECT: (params) =>
		`
		<label id='${params.containerID}' class='line-item'>
			${params.displayName} <select type='checkbox' id='${params.selfID}'>
			${params.options.map(option => `<option value='${option}'>${option}</option>`).join('')}
			</select>
		</label>
		`,
	CHECKBOXES: (params) => // NOT SUPPORTED ANYMORE
		`
		<div id="${params.containerID}">
			<h4>${params.displayName}</h4>
			${params.options.map(option => `<label class='line-item wb wb-switch'>${option}<input type="checkbox" value='${option}' /></label>`).join('')}
		</div>
		`,
	BUTTON: (params) =>
		`
		<label id="${params.containerID}"><button id='${params.selfID}'>${params.value}</button></label>
		`,
	STATUSBAR: (params) =>
		`
		`,
	SIMPLE: (params) =>
		`
		<${params.tag} id="${params.containerID}">${params.value}</${params.tag}>
		`,
});

const GameComponentType = Object.freeze({
	OBJECTIVESTATUSBAR: 'Objective Status Bar',
	SCOREBOARD: 'Scoreboard',
	SCOREBOARDTEAMSECTION: 'Scoreboard Team Section',
	ACTION: 'Action',
});

const GameComponentTypeTemplate = Object.freeze({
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
		newNumber = Math.round(newNumber);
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
		elemByID(AppPage[key]).hide();
	});
	elemByID(page).show();
}

// 02 base framework classes

class gtTimer {
	constructor(
		owner,
		duration,
		isCountingDown = true,
		name = 'timer',
		startActive = false,
		onStart = () => {},// console.log('onStart'); },
		onTick = () => {},// console.log('onTick' + deltaTime); },
		onEnd = () => {},// console.log('onEnd'); }
	) {
		this.owner = owner;
		this.isCountingDown = isCountingDown;
		this.duration = duration;
		this.name = name;
		this.elapsed = 0;
		this.onStart = onStart;
		this.onTick = onTick;
		this.onEnd = onEnd;
		this.interval = null;
		if (startActive) this.play();
	}
	getElapsed() {
		if (!this.isCountingDown) return this.elapsed;
		return this.duration - this.elapsed;
	}
	tick() {
		if (!this.interval) {
			this.stop();
			return;
		}
		this.onTick();
		if (this.elapsed >= this.duration) this.triggerStop();
		this.elapsed++;
	}
	play() {
		if (!this.interval) {
			if (this.elapsed === 0) this.onStart();
			this.tick();
			this.interval = setInterval(() => this.tick(), 1000);
		}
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
		this.onEnd();
	}
	triggerStop() {
		if (this.owner) if (typeof this.owner.onStop === 'function') {
			this.owner.onStop();
			return;
		}
		this.stop();
	}
	reset() {
		//console.log('reset');
		this.elapsed = 0;
	}
	playFromStart() {
		this.stop();
		this.reset();
		this.play();
	}
}

/* class gtTimer {
	constructor(
		owner,
		isCountingDown = true,
		duration = 300000, // 300000ms = 5 mins
		name = 'timer',
		isActive = false,
		tickResolution = TickInterval.EVERYSECOND, // in milliseconds
		onStart = () => { console.log('onStart'); },
		onTick = (deltaTime) => { console.log('onTick' + deltaTime); },
		onEnd = () => { console.log('onEnd'); }
	) {
		this.owner = owner;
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
	getCurrentTime() {
		let elapsed = performance.now() - this.currentStartTime;
		return this.isCountingDown ? this.duration - elapsed : elapsed;
	}
	tick() {
		console.log('tick');
		// If the timer is not active, do nothing.
		if (!this.isActive) return;
		
		const currentTime = this.getCurrentTime();
		// Here you could add code to update a display or trigger an event per tick
		this.onTick(currentTime);

		// Check if the timer has reached its end.
		if (this.isCountingDown && currentTime <= 0) {
			this.stop();
			this.onEnd();
		} else if (!this.isCountingDown && currentTime >= this.duration) {
			this.stop();
			this.onEnd();
		}
	}
	play() {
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
	pause() {
		this.isActive = false;
		if (this._intervalId !== null) {
			clearInterval(this._intervalId);
			this._intervalId = null;
		}
	}
	stop() {
		this.isActive = false;
		if (this._intervalId !== null) {
			clearInterval(this._intervalId);
			this._intervalId = null;
		}
		if (this.owner) if (typeof this.owner.stop === 'function') this.owner.stop();
		// Optionally, you could reset currentStartTime here if desired:
		// this.currentStartTime = 0;
	}
	restart() {
		this.currentStartTime = performance.now();
	}
	playFromStart() {
		this.stop();
		this.restart();
		this.play();
	}
} */

/* class gtTickable {
	constructor(
		owner,
		tickInterval = 1000,
		isTickEnabled = false
	) {
		this.owner = owner;
		this.tickInterval = tickInterval;
		this.isTickEnabled = isTickEnabled;
		this.lastUpdateTime = 0;
		this._intervalId = null;
	}
	start() {
		this.setTickEnabled(true);
	}
	setTickEnabled(newTickEnabled) {
		// Ensure the object is enabled before starting ticks.
		if (!this.isEnabled && newTickEnabled) this.isEnabled = true;
		if (newTickEnabled === this.isTickEnabled) return;
		
		this.isTickEnabled = newTickEnabled;
		
		if (newTickEnabled) {
		this.lastUpdateTime = performance.now();
		this._intervalId = setInterval(() => this.tickBase(), this.tickInterval);
		} else {
			if (this._intervalId !== null) {
				clearInterval(this._intervalId);
				this._intervalId = null;
			}
		}
	}
	setTickInterval(newInterval) {
		this.tickInterval = newInterval;
		if (this.isTickEnabled) {
		this.setTickEnabled(false);
		this.setTickEnabled(true);
		}
	}
	tickBase() {
		if (!this.isTickEnabled) return;
		const deltaTime = performance.now() - this.lastUpdateTime;
		this.update(deltaTime);
		this.lastUpdateTime = performance.now();
	}
	update(deltaTime) {
		console.log('Update: ' + deltaTime);
	}
	end() {
		this.setTickEnabled(false);
	}
	remove() {
		this.setTickEnabled(false);
		super.remove();
	}
}

class gtTimer extends gtTickable {
	constructor(
		owner,
		tickInterval = 1000,
		isTickEnabled = false,
		isCountingUpwards,
		duration = 300000
	) {
		super(owner, tickInterval, isTickEnabled);
		this.isCountingUpwards = isCountingUpwards;
		this.duration = duration;
		this.currentTime = 0;
	}
	reset() {
		this.currentTime = 0;
	}
	getCurrentTime() {
		return this.currentTime;
	}
	start() {
		super.start();
		this.reset();
	}
	update(deltaTime) {
		super.update(deltaTime);
		this.currentTime += deltaTime;
		if (this.currentTime >= this.duration) {
			this.trigger();
		}
	}
	trigger() {
		this.setTickEnabled(false);
		this.reset();
		// Notify the owner that the timer has triggered.
		if (this.owner && typeof this.owner.onTriggerTimer === 'function') {
			this.owner.onTriggerTimer(this);
		}
	}
	end() {
		super.end();
		this.reset();
	}
} */

// todo: impl config property subclasses for each EntryType.
/* class deprecated_gtRunTimer {
	constructor(
		isCountingDown = true,
		duration = 300000, // 300000ms = 5 mins
		name = 'timer',
		isActive = false,
		tickResolution = TickInterval.EVERYSECOND, // in milliseconds
		onStart = () => { console.log('onStart'); },
		onTick = (deltaTime) => { console.log('onTick' + deltaTime); },
		onEnd = () => { console.log('onEnd'); }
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
	tick() {
		console.log('tick');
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
	Pause() {
		this.isActive = false;
		if (this._intervalId !== null) {
			clearInterval(this._intervalId);
			this._intervalId = null;
		}
	}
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
		name = 'timer',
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
		// buttonOnPress = () => {},
		// buttonOnRelease = () => {},
		//updateTarget,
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
		//this.updateTarget = updateTarget;

		this.hostElem;
		this.thisElem;
		this.containerElem;
		this.lastValue;
		this.changeListener = () => { this.tryUpdate() }
		this.hostElem = elemByID(this.hostID);
		this.defaultValue = templateParams.value;
		if (this.hostElem) {
			this.hostElem.insertAdjacentHTML('beforeend', this.template(this.templateParams));
			this.thisElem = elemByID(this.templateParams.selfID);
			//if (!this.thisElem) console.log("No selfID for HTML element: "+this.templateParams.selfID)
			this.containerElem = elemByID(this.templateParams.containerID);
			if (this.valueSource == UIValueSource.MULTIVALUE) {
				this.thisElem = [];
				if (elemByID(this.templateParams.selfID+"_secs")) this.thisElem.push(elemByID(this.templateParams.selfID+"_secs"));
				if (elemByID(this.templateParams.selfID+"_mins")) this.thisElem.push(elemByID(this.templateParams.selfID+"_mins"));
				if (elemByID(this.templateParams.selfID+"_hrs")) this.thisElem.push(elemByID(this.templateParams.selfID+"_hrs"));
				if (this.valueSource === UIValueSource.VALUE) {
					for (const item of this.thisElem) {
						item.addEventListener('change', this.changeListener);
					}
				}
				return;
			}
			if (this.valueSource === UIValueSource.VALUE && this.thisElem) {
				this.thisElem.addEventListener('change', this.changeListener);
			}
			if (!buttonClickHold && this.thisElem/*  && isButton(thisElem) */) this.thisElem.addEventListener('click', this.buttonOnClick);
		}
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
			//console.log("getValue: ")
			//console.log(newVal);
			return newVal;
		}
		switch (this.valueSource) {
			case UIValueSource.INNERTEXT:
				return this.thisElem.innerText;
			//break;
			case UIValueSource.VALUE:
				return this.thisElem.value;
			//break;
			default:
				return null;
			//break;
		}
	}
	tryUpdate() {
		const newValue = this.getValue();//this.validate(this.getValue(), this.lastValue);
		//console.log(`Try update - last value: ${this.lastValue} :: new value: ${newValue} :: obj: `+this.owner);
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
		/* if (this.thisElem) {
			this.thisElem.removeEventListener('change', this.listener);
			this.thisElem.removeEventListener('click', this.listener);
			this.thisElem.remove();
		}
		else {
			for (const elem of this.Elem) {
				elem.removeEventListener('change', this.listener);
				elem.removeEventListener('click', this.listener);
				elem.remove();
			}
		} */
		if (IsValid(this.thisElem)) if(typeof this.thisElem.remove === 'function') this.thisElem.remove();
		if (IsValid(this.containerElem)) if(typeof this.containerElem.remove === 'function') this.containerElem.remove();
	}
}



// 03 specific framework classes

class gtConfigManager {
	constructor(owner) {
		this.owner = owner;
		SetPage(AppPage.LOAD);
		this.loadPresets();
		elemByID('btn_new_preset').addEventListener('click', () => this.newPreset());
		elemByID('btn_paste_preset').addEventListener('click', () => this.pastePreset());
		//elemByID('btn_edit_preset').addEventListener('click', () => this.editPreset());
		elemByID('btn_play').addEventListener('click', () => this.goToPlay());
		elemByID('btn_back_from_config').addEventListener('click', () => this.backFromConfig());
		elemByID('btn_copy_preset').addEventListener('click', () => this.copyPreset());
		elemByID('btn_del_preset').addEventListener('click', () => this.deletePreset());
		//elemByID('btn_save_preset').addEventListener('click', () => this.savePreset());
		elemByID('btn_dev_delall').addEventListener('click', () => this.delAll());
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
		this.presets = JSON.parse(localStorage.getItem('gtPresets'));
		if (!this.presets) this.presets = [];//DefaultPresets; // DefaultPresets is not returning empty array when it's supposed to.
		// init button templates
		//console.log(this.presets);
		for (const item of this.presetUI) {
			item.remove();
		};
		this.presetUI = [];
		for (let i = 0; i < this.presets.length; i++) {
			//console.log(this.presets.length);
			let currentPresetUIBinding = new gtUIBinding(
				this,
				UIBindingTypeValueSource.INNERTEXT,
				{
					selfID: 'preset_'+i,
					value: this.presets[i].universal.gameName,
				},
				UIBindingTypeTemplate.BUTTON,
				ValidationFunction.NONE,
				"game_presets"
			);
			//console.log(this.presets[i].universal.gameName);
			currentPresetUIBinding.thisElem.addEventListener('click', () => this.presetClick(i, currentPresetUIBinding.thisElem));
			this.presetUI.push(currentPresetUIBinding);
		};
	}
	presetClick(index, elem) {
		console.log("select preset "+index);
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
		navigator.clipboard.readText().then(
			(text) => {
				this.presets.push(JSON.parse(text));
				this.savePreset(false);
				this.loadPresets();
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
		//console.log(JSON.stringify(this.getCurrentPreset()));
		const text = JSON.stringify(this.getCurrentPreset());
		navigator.clipboard.writeText(text);
	}
	savePreset(useCurrent = true) {
		if (useCurrent) {
			let config = this.owner.gameManager.getCompleteConfig();
			if (this.currentPresetIndex in this.presets) this.setCurrentPreset(config);
			else this.presets.push(config);
		}
		localStorage.setItem('gtPresets', JSON.stringify(this.presets));
	}
	deletePreset() {
		let index = this.currentPresetIndex;
		this.presets.splice(index, 1);
		if (this.presets.length <= 0) localStorage.clear();
		else localStorage.setItem('gtPresets', JSON.stringify(this.presets));
		this.backToLoad();
	}
	delAll() {
		localStorage.clear();
		this.reset();
		this.loadPresets();
	}
	saveTimeoutHandle;
	cancelTimeout() { if (this.saveTimeoutHandle) clearTimeout(this.saveTimeoutHandle); }
	onUpdateValue() {
		console.log("on update value");
		this.cancelTimeout();
		this.saveTimeoutHandle = setTimeout(() => {
			console.log("on save timer exec.");
			this.savePreset();
		}, 1000);
	}
}

class gtGameManager {
	constructor(owner) {
		this.owner = owner;
		elemByID('btn_back_from_game').addEventListener('click', () => this.backFromGame());
		elemByID('btn_start_pause').addEventListener('click', () => this.playPause());
		elemByID('btn_stop').addEventListener('click', () => this.stop());
	}
	universal = new gmUniversal(this);
	gametypeSpecific = new gtModule(this);
	setConfig(preset) {
		this.universal.config = preset.universal;
		this.gametypeSpecific.config = preset.gametypeSpecific;
	}
	getConfig() { return this.owner.configManager.getCompleteConfig; }
	gameState = GameState.STOPPED;
	playPause() {
		if (this.gameState != GameState.PLAYING) {
			this.play();
		}
		else {
			this.pause();
		}
	}
	setPlayBtnIcon(usePause, showText) {
		const playPauseBtnText = $('#btn_start_pause .editable');
		const playPauseBtnIcon = $('#btn_start_pause .fa');
		if (usePause) {
			playPauseBtnIcon.classList.remove('fa-play');
			playPauseBtnIcon.classList.add('fa-pause');
		}
		else {
			playPauseBtnIcon.classList.remove('fa-pause');
			playPauseBtnIcon.classList.add('fa-play');
		}
		playPauseBtnText.innerText = showText;
	}
	initPlay() {
		//init before game can play, i.e. data access and such
		this.universal.onInitPlay();
		this.gametypeSpecific.onInitPlay();
		console.log('init play');
	}
	play() {
		this.gameState = GameState.PLAYING;
		this.setPlayBtnIcon(true, 'Pause');
		this.universal.onPlay();
		this.gametypeSpecific.onPlay();
	}
	pause() {
		this.gameState = GameState.PAUSED;
		this.setPlayBtnIcon(false, 'Resume');
		this.universal.onPause();
		this.gametypeSpecific.onPause();
	}
	stop() {
		this.gameState = GameState.STOPPED;
		this.setPlayBtnIcon(false, 'Start Game');
		this.universal.onStop();
		this.gametypeSpecific.onStop();
	}
	backFromGame() {
		this.stop();
		this.universal.remove();
		this.gametypeSpecific.remove();
		this.owner.configManager.backToLoad();
	}
	updateGametypeSpecific() {
		let value = this.universal.configUI.gameType.getValue();
		//console.log(value);
		let type = getKeyByValue(ObjectiveType, value);
		//console.log(type);
		for (let binding in this.gametypeSpecific.configUI) if (typeof this.gametypeSpecific.configUI[binding].remove === 'function') this.gametypeSpecific.configUI[binding].remove();
		this.gametypeSpecific = ObjectiveTypeClass[type](this);
		//console.log(this.gametypeSpecific);
		//console.log(ObjectiveTypeClass[type](this));
	}
	getCompleteConfig() { return { universal: extractObj(this.universal.configUI), gametypeSpecific: extractObj(this.gametypeSpecific.configUI) } };
	setCompleteConfig(config) {
		setObjData(config.universal, this.universal.configUI); //should automatically set this.gametypeSpecific properly.
		setObjData(config.gametypeSpecific, this.gametypeSpecific.configUI);
	}
	resetConfigUI() {
		resetObjData(this.universal.configUI);
		resetObjData(this.gametypeSpecific.configUI);
	}
}

class gtGameComponent {
	constructor(
		owner,
		initValue,
		insertTarget,
		containerID,
		componentID,
		displayName,
		onStart,
		onTick,
		onEnd
	) {
		this.owner = owner;
		this.initValue = initValue;
		this.insertTarget = insertTarget;
		this.containerID = containerID;
		this.componentID = componentID;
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
			UIBindingTypeTemplate.SIMPLE,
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
		this.UIBinding.setValue(newValue);
	};
	play() {
		this.timer.play();
		console.log(this.componentID+" exec play");
	};
	pause() {
		this.timer.pause();
		console.log(this.componentID+" exec pause");
	};
	stop() {
		this.timer.stop();
		//this.remove();
		console.log(this.componentID+" exec stop");
	};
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
	gameComponents = {};
	clearConfigUI() { for (let binding in this.configUI) if (typeof binding.remove === 'function') binding.remove(); }
	getConfigValue(key) { return this.config[key]; };//return this.configUI[key].getValue();
	onInitPlay() {
		console.log(this.gameComponents);
		for (const key in this.gameComponents) if (this.gameComponents.hasOwnProperty(key)) if (typeof this.gameComponents[key].init === 'function') this.gameComponents[key].init();
	};
	onPlay() {
		for (const key in this.gameComponents) this.gameComponents[key].play();
	};
	onPause() {
		for (const key in this.gameComponents) this.gameComponents[key].pause();
	};
	onStop() {
		for (const key in this.gameComponents) this.gameComponents[key].stop();
	};
}

// 04 implemented classes & data/state

// game element or game component: 

class gmUniversal extends gtModule {
	constructor(owner) {
		super(owner);
	}
	configUI = {
		gameName: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: "c_game_name",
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
				containerID: "c_game_type",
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
				containerID: "c_countdown",
				selfID: 'countdown',
				displayName: 'Countdown',
				value: [0,5],
			},
			UIBindingTypeTemplate.TIMEMMSS,
			ValidationFunction.NONE,
			'gamemode_universal',
		),
		timeLimit: new gtUIBinding(
			this,
			UIValueSource.MULTIVALUE,
			{
				containerID: "c_time_limit",
				selfID: 'time_limit',
				displayName: 'Time Limit',
				value: [0,10,0],
			},
			UIBindingTypeTemplate.TIMEHHMMSS,
			ValidationFunction.NONE,
			'gamemode_universal',
		),
		scoreLimit: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: "c_score_limit",
				selfID: 'score_limit',
				displayName: 'Score Limit',
				value: 100,
			},
			UIBindingTypeTemplate.RANGEDINT,
			ValidationFunction.UINT,
			'gamemode_universal',
		),
		/* teams: new gtUIBinding(
			this,
			UIValueSource.MULTIVALUE,
			{
				selfID: 'teams',
				displayName: 'Teams',
				value: [Team.RED, Team.BLUE],
				options: getValuesAsArray(Team),
			},
			UIBindingTypeTemplate.CHECKBOXES,
			ValidationFunction.UINT,
			'setup_controls',
		), */
	};
	/* gameState = {
		score: [0,0],
		time: 0,
	};
	gameUI = {
		score: new gtUIBinding(

		),
		time: new gtUIBinding(

		),
	}; */
	gameComponents = {
		globalTimer: new gtGameComponent(
			this,
			10,
			'game_ui',
			'global_timer_container',
			'global_timer',
			'Game Timer',
			()=>{
				//console.log('play ');
			},
			()=>{
				console.log(this.gameComponents.globalTimer.timer.getElapsed());
			},//.bind(this.gameComponents.globalTimer),
			()=>{
				//console.log('stop ');
			},
		),
	};
}

class gmTDM extends gtModule {
	constructor(owner) {
		super(owner);
	}
	configUI = {
		pointsPerSpawn: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: "c_points_per_spawn",
				selfID: 'points_per_spawn',
				displayName: 'Points Per Spawn',
				value: 5,
			},
			UIBindingTypeTemplate.RANGEDINT,
			ValidationFunction.UINT,
			'gamemode_typespecific',
		),
		respawnInterval: new gtUIBinding(
			this,
			UIValueSource.MULTIVALUE,
			{
				containerID: "c_respawn_interval",
				selfID: 'respawn_interval',
				displayName: 'Rolling Respawn Interval',
				value: [0,30],
			},
			UIBindingTypeTemplate.TIMEMMSS,
			ValidationFunction.NONE,
			'gamemode_typespecific',
		),
	};
	gameUI = {
		//SHOW A ROLLING RESPAWN TIMER!
		//SHOW A COUNT OF HOW MANY ARE ALLOWED TO SPAWN!
	};
	gameState = {
		
	};
}

class gmKOTH extends gtModule {
	constructor(owner) {
		super(owner);
	}
	configUI = {
		startingTeam: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: "c_starting_team",
				selfID: 'starting_team',
				displayName: 'Starting Team',
				value: "None",
				options: ["None"].concat(getValuesAsArray(Team)),
			},
			UIBindingTypeTemplate.SELECT,
			ValidationFunction.NONE,
			'gamemode_typespecific',
		),
		usableByTeams: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: "c_usable_by_teams",
				selfID: 'usable_by_teams',
				displayName: 'Usable by Teams',
				value: "Any",
				options: ["Any"].concat(getValuesAsArray(Team)),
			},
			UIBindingTypeTemplate.SELECT,
			ValidationFunction.NONE,
			'gamemode_typespecific',
		),
		timeToCap: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: "c_time_to_cap",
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
				containerID: "c_can_only_cap_once",
				selfID: 'can_only_cap_once',
				displayName: 'Can Only Capture Once',
				value: false,
			},
			UIBindingTypeTemplate.BOOL,
			ValidationFunction.BOOL,
			'gamemode_typespecific',
		),
		neutralizeBeforeCap: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: "c_neutralize_before_cap",
				selfID: 'neutralize_before_cap',
				displayName: 'Neutralize Before Capture',
				value: true,
			},
			UIBindingTypeTemplate.BOOL,
			ValidationFunction.BOOL,
			'gamemode_typespecific',
		),
		pointsForCap: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: "c_points_for_cap",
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
				containerID: "c_points_on_ownership",
				selfID: 'points_on_ownership',
				displayName: 'Points on Ownership',
				value: 1,
			},
			UIBindingTypeTemplate.RANGEDINT,
			ValidationFunction.UINT,
			'gamemode_typespecific',
		),

	};
	gameUI = {

	};
	gameState = {
		
	};
}

class gmDisarm extends gtModule {
	constructor(owner) {
		super(owner);
	}
	configUI = {
		usableByTeams: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: "c_usable_by_teams",
				selfID: 'usable_by_teams',
				displayName: 'Usable by Teams',
				value: "Any",
				options: ["Any"].concat(getValuesAsArray(Team)),
			},
			UIBindingTypeTemplate.SELECT,
			ValidationFunction.NONE,
			'gamemode_typespecific',
		),
		timeToArm: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: "c_time_to_arm",
				selfID: 'time_to_arm',
				displayName: 'Time to Arm',
				value: 5,
			},
			UIBindingTypeTemplate.TIMESS,
			ValidationFunction.NONE,
			'gamemode_typespecific',
		),
		timeToTick: new gtUIBinding(//bad, fix
			this,
			UIValueSource.MULTIVALUE,
			{
				containerID: "c_time_to_tick",
				selfID: 'time_to_tick',
				displayName: 'Time to Tick',
				value: [1,0],
			},
			UIBindingTypeTemplate.TIMEMMSS,
			ValidationFunction.NONE,
			'gamemode_typespecific',
		),
		timeToDisarm: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: "c_time_to_disarm",
				selfID: 'time_to_disarm',
				displayName: 'Time to Disarm',
				value: 5,
			},
			UIBindingTypeTemplate.TIMESS,
			ValidationFunction.NONE,
			'gamemode_typespecific',
		),
		pointsForArming: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: "c_points_for_arming",
				selfID: 'points_for_arming',
				displayName: 'Points For Arming',
				value: 25,
			},
			UIBindingTypeTemplate.RANGEDINT,
			ValidationFunction.NONE,
			'gamemode_typespecific',
		),
		pointsForDet: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: "c_points_for_det",
				selfID: 'points_for_det',
				displayName: 'Points For Detonation',
				value: 75,
			},
			UIBindingTypeTemplate.RANGEDINT,
			ValidationFunction.NONE,
			'gamemode_typespecific',
		),
		pointsForDisarm: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: "c_points_for_disarm",
				selfID: 'points_for_disarm',
				displayName: 'Points For Disarm',
				value: 100,
			},
			UIBindingTypeTemplate.RANGEDINT,
			ValidationFunction.NONE,
			'gamemode_typespecific',
		),
		switchFromGameTimer: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: "c_switch_from_game_timer",
				selfID: 'switch_from_game_timer',
				displayName: 'Switch from Game Timer on Armed',
				value: true,
			},
			UIBindingTypeTemplate.BOOL,
			ValidationFunction.BOOL,
			'gamemode_typespecific',
		),
	};
	gameUI = {

	};
	gameState = {
		
	};
}

class gm3T extends gtModule {
	constructor(owner) {
		super(owner);
	}
	configUI = {
		totalPlayers: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: "c_total_players",
				selfID: 'total_players',
				displayName: 'Total Players',
				value: 10,
			},
			UIBindingTypeTemplate.RANGEDINT,
			ValidationFunction.NONE,
			'gamemode_typespecific',
		),
		sheriffCount: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: "c_sheriff_count",
				selfID: 'sheriff_count',
				displayName: 'Sheriff Count',
				value: 1,
			},
			UIBindingTypeTemplate.RANGEDINT,
			ValidationFunction.NONE,
			'gamemode_typespecific',
		),
		traitorCount: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: "c_traitor_count",
				selfID: 'traitor_count',
				displayName: 'Traitor Count',
				value: 2,
			},
			UIBindingTypeTemplate.RANGEDINT,
			ValidationFunction.NONE,
			'gamemode_typespecific',
		),
	};
	gameUI = {

	};
	gameState = {
		
	};
}

class gmTemplate extends gtModule {
	constructor(owner) {
		super(owner);
	}
	configUI = {

	};
	gameUI = {

	};
	gameState = {
		
	};
}

//etc.

// 05 app

class gtApp {
	configManager;
	gameManager;
	goToPlay(){
		console.log("goto play");
		this.gameManager.setConfig(this.configManager.getCurrentPreset());
		this.gameManager.initPlay();
		SetPage(AppPage.GAME);
	}
	init() {
		this.configManager = new gtConfigManager(this);
		this.gameManager = new gtGameManager(this);
	}
}

let app = new gtApp();

document.addEventListener('DOMContentLoaded', app.init());