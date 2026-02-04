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
		<div id='${params.containerID}'>
			<h4>${params.displayName}</h4>
			${params.options.map(option => `<label class='line-item wb wb-switch'>${option}<input type='checkbox' value='${option}' /></label>`).join('')}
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
		$id(AppPage[key]).hide();
	});
	$id(page).show();
}

// 02 base framework classes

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
		this.presets = JSON.parse(localStorage.getItem('gtPresets'));
		if (!this.presets) this.presets = [];//DefaultPresets; // DefaultPresets is not returning empty array when it's supposed to.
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
		$id('btn_start').addEventListener('click', () => this.play());
		$id('btn_resume').addEventListener('click', () => this.play());
		$id('btn_pause').addEventListener('click', () => this.pause());
	}
	universal = new gmUniversal(this);
	gametypeSpecific = new gtModule(this);
	setConfig(preset) {
		this.universal.config = preset.universal;
		this.gametypeSpecific.config = preset.gametypeSpecific;
	}
	getConfig() { return this.owner.configManager.getCompleteConfig; }
	gameState = GameState.STOPPED;/* 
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
				$id('btn_start').classList.remove('hide');
			break;
		}
	}
	initPlay() {
		//init before game can play, i.e. data access and such
		this.updatePlayBtns();
		this.universal.onInitPlay();
		this.gametypeSpecific.onInitPlay();
	}
	play() {
		this.gameState = GameState.PLAYING;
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
		this.gameState = GameState.STOPPED;
		this.updatePlayBtns();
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
		let type = getKeyByValue(ObjectiveType, value);
		for (let binding in this.gametypeSpecific.configUI) if (typeof this.gametypeSpecific.configUI[binding].remove === 'function') this.gametypeSpecific.configUI[binding].remove();
		this.gametypeSpecific = ObjectiveTypeClass[type](this);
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
		// Hide countdown, show game timer
		if (this.components.countdownTimer.uiBinding.containerElem) {
			this.components.countdownTimer.uiBinding.containerElem.hide();
		}
		if (this.components.globalTimer.uiBinding.containerElem) {
			this.components.globalTimer.uiBinding.containerElem.show();
		}
		this.components.globalTimer.play();
	}

	onInitPlay() {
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
	}
	configUI = {
		pointsPerSpawn: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: 'c_points_per_spawn',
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
				containerID: 'c_respawn_interval',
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
	components = {
		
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
			UIValueSource.VALUE,
			{
				containerID: 'c_usable_by_teams',
				selfID: 'usable_by_teams',
				displayName: 'Usable by Teams',
				value: 'Any',
				options: ['Any'].concat(getValuesAsArray(Team)),
			},
			UIBindingTypeTemplate.SELECT,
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
		neutralizeBeforeCap: new gtUIBinding(
			this,
			UIValueSource.VALUE,
			{
				containerID: 'c_neutralize_before_cap',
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
	gameUI = {

	};
	components = {
		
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
				containerID: 'c_usable_by_teams',
				selfID: 'usable_by_teams',
				displayName: 'Usable by Teams',
				value: 'Any',
				options: ['Any'].concat(getValuesAsArray(Team)),
			},
			UIBindingTypeTemplate.SELECT,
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
			ValidationFunction.NONE,
			'gamemode_typespecific',
		),
		timeToTick: new gtUIBinding(//bad, fix
			this,
			UIValueSource.MULTIVALUE,
			{
				containerID: 'c_time_to_tick',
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
				containerID: 'c_time_to_disarm',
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
				containerID: 'c_points_for_arming',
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
				containerID: 'c_points_for_det',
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
				containerID: 'c_points_for_disarm',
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
	gameUI = {

	};
	components = {
		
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
				containerID: 'c_total_players',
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
				containerID: 'c_sheriff_count',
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
				containerID: 'c_traitor_count',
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
	components = {
		
	};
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

document.addEventListener('DOMContentLoaded', () => app.init());