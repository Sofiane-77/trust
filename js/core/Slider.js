/**************************************
{
	x:0, y:0, width:433,
	min:1, max:25, step:1,
	message: "rules/turns"
}
**************************************/
function Slider(config){

	var self = this;
	self.id = config.id;

	// Create DOM
	var dom = document.createElement("div");
	dom.className = "slider";
	dom.style.left = config.x+"px";
	dom.style.top = config.y+"px";
	dom.style.width = config.width+"px";
	self.dom = dom;

	// Background
	var bg = document.createElement("div");
	bg.className = "slider_bg";
	dom.appendChild(bg);

	// Knob
	var knob = document.createElement("div");
	knob.className = "slider_knob";
	dom.appendChild(knob);

	// Set value
	self.value = 0;
	var _paramToValue = function(param){
		var value = config.min + (config.max-config.min)*param;
		value = Math.round(value/config.step)*config.step;
		return value;
	};
	var _valueToParam = function(value){
		var param = (value-config.min)/(config.max-config.min); // to (0-1)
		return param;
	};
	self.setValue = function(value){
		self.value = value;
		var param = _valueToParam(self.value);
		// Percentage placement keeps both knob edges inside a resized track.
		knob.style.left = (param * 100) + "%";
		knob.style.transform = "translateX(" + (-param * 100) + "%)";
	};
	self.setParam = function(param){
		self.setValue(_paramToValue(param));
	};
	if(config.message) listen(self, config.message, self.setValue);

	var _updateFromPointer = function(event){
		var track = dom.getBoundingClientRect();
		var knobWidth = knob.getBoundingClientRect().width;
		if(track.width <= knobWidth) return;
		var param = (event.clientX - track.left - knobWidth / 2) / (track.width - knobWidth);
		param = Math.max(0, Math.min(1, param));
		var value = _paramToValue(param);

		// Publish these changes! (only if ACTUALLY changed)
		if(self.value != value){
			if(config.message) publish(config.message, [value]);
			if(config.onchange) config.onchange(value);
		}

	};
	dom.addEventListener("pointerdown", function(event){
		if(event.button !== 0 || !event.isPrimary) return;
		dom.setPointerCapture(event.pointerId);
		if(config.onselect) config.onselect();
		_updateFromPointer(event);
	});
	dom.addEventListener("pointermove", function(event){
		if(dom.hasPointerCapture(event.pointerId)) _updateFromPointer(event);
	});


	////////////////////////////////////////

	// Add...
	self.add = function(){
		_add(self);
	};

	// Remove...
	self.remove = function(){
		unlisten(self);
		_remove(self);
	};

}
