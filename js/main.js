var slideshow, slideSelect;
window.onload = function(){

	// PRELOADER
	Q.all([
		Loader.loadAssets(Loader.manifestPreload),
		Words.convert("words.html")
	]).then(function(){

		// CHANGE DOM
		document.body.removeChild($("#preloader"));
		$("#main").style.display = "block";
		$("#footer").style.display = "block";

		var main = $("#main");
		var stage = $("#slideshow");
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
		$("#sound").onclick = function(){
			_soundIsOn = !_soundIsOn;
			Howler.mute(!_soundIsOn);
			$("#sound").setAttribute("sound", _soundIsOn?"on":"off");
		};

		// LOAD REAL THINGS
		Loader.loadAssets(
			Loader.manifest,
			function(){
				publish("preloader/done");
			},
			function(ratio){
				publish("preloader/progress", [ratio]);
			}
		);

		// First slide!
		slideshow.nextSlide();

	});

};
