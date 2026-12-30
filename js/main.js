var slideshow, slideSelect;
window.onload = function(){
	var main = $("#main");
	var footer = $("#footer");
	var stage = $("#slideshow");
	var preloader = $("#preloader");
	var retry = $("#retry-loading");
	var keyboardNavigation = false;

	retry.onclick = function(){ window.location.reload(); };
	function showError(error){
		console.error(error);
		main.style.display = "none";
		footer.style.display = "none";
		preloader.hidden = false;
		$("#loading-status").textContent = "Le jeu n’a pas pu se charger. Réessayez.";
		retry.hidden = false;
		retry.focus();
	}
	subscribe("slideshow/error", showError);
	document.addEventListener("keydown", function(){ keyboardNavigation = true; });
	document.addEventListener("pointerdown", function(){ keyboardNavigation = false; });

	Q.fcall(function(){
		return Q.all([
			Loader.loadAssets(Loader.manifestPreload),
			Words.convert("words.html?v13")
		]);
	}).then(function(){
		preloader.hidden = true;
		main.style.display = "block";
		footer.style.display = "block";
		var fitStage = function(){
			var width = main.clientWidth;
			var height = main.clientHeight;
			// The desktop scene uses 960 × 540 coordinates with 8 px of clearance per edge.
			stage.style.setProperty("--scene-scale", Math.min(1, width / 976, height / 556));
			stage.style.setProperty("--machine-scale", Math.min(1, (width - 32) / 700));
			stage.style.setProperty("--payoffs-scale", Math.min(1, (width - 56) / 300));
		};
		fitStage();
		new ResizeObserver(fitStage).observe(main);
		subscribe("slideshow/slideChange", function(){
			main.scrollTop = 0;
			if(keyboardNavigation && !main.contains(document.activeElement)) main.focus();
		});

		// Slideshow
		slideshow = new Slideshow({
			dom: stage,
			slides: SLIDES
		});

		// Slide Select
		slideSelect = new SlideSelect({
			dom: $("#select"),
			slides: SLIDES
		});
		slideSelect.dom.style.display = "none";
		subscribe("start/game", function(){
			slideSelect.dom.style.display = "block";
			$("#translations").style.display = "none";

			// [FOR DEBUGGING]
			publish("slideshow/next");
			//publish("slideshow/scratch", ["credits"]);

		});

		// SOUND
		var _soundIsOn = true;
		var sound = $("#sound");
		sound.onclick = function(){
			_soundIsOn = !_soundIsOn;
			Howler.mute(!_soundIsOn);
			sound.setAttribute("sound", _soundIsOn?"on":"off");
			sound.setAttribute("aria-pressed", _soundIsOn);
		};

		slideshow.nextSlide();
		return Loader.loadAssets(Loader.manifest, function(ratio){
			publish("preloader/progress", [ratio]);
		});
	}).then(function(){
		publish("preloader/done");
	}).catch(showError);

};
