window.Loader = {};

Loader.manifest = {};
Loader.manifestPreload = {};
Loader.sounds = {};
Loader.timeout = 30000;

(function(){
	PIXI.loader.use(function(resource, next){
		// Pixi's spritesheet callback assumes its image was loaded successfully.
		if(resource.error) resource.onAfterMiddleware.detachAll();
		next();
	});

	// Effects are optional. Keep the existing playback calls valid for missing sounds.
	var silentSound = {
		play: function(){},
		volume: function(){ return this; },
		loop: function(){ return this; },
		stereo: function(){ return this; }
	};

	function loadSound(key, src, onProgress){
		var deferred = Q.defer();
		var sound = new Howl({src: [src], preload: false});
		var finished = false;
		var timer = setTimeout(function(){ onError(null, "Loading timed out"); }, Loader.timeout);
		Loader.sounds[key] = sound;

		function finish(error){
			if(finished) return;
			finished = true;
			clearTimeout(timer);
			sound.off("load", onLoad);
			sound.off("loaderror", onError);
			if(error){
				Loader.sounds[key] = silentSound;
				sound.unload();
				console.warn("Could not load sound", src, error);
			}
			onProgress();
			deferred.resolve();
		}
		function onLoad(){ finish(); }
		function onError(id, error){ finish(error || "Audio unavailable"); }

		sound.once("load", onLoad);
		sound.once("loaderror", onError);
		sound.load();
		return deferred.promise;
	}

	function loadVisuals(assets, onProgress){
		if(!assets.length) return Q.resolve();
		var deferred = Q.defer();
		var loader = PIXI.loader;
		assets.forEach(function(asset){ loader.add(asset[0], asset[1]); });

		var timer = setTimeout(function(){ finish(new Error("Loading images timed out")); }, Loader.timeout);
		var progress = loader.onProgress.add(onProgress);
		var error = loader.onError.once(function(cause, loader, resource){
			finish(new Error("Could not load " + resource.url + ": " + cause.message));
		});
		var complete = loader.onComplete.once(function(){ finish(); });

		function finish(cause){
			clearTimeout(timer);
			progress.detach();
			error.detach();
			complete.detach();
			if(cause){
				Q.nextTick(function(){ loader.reset(); });
				deferred.reject(cause);
			}else{
				deferred.resolve();
			}
		}

		loader.load();
		return deferred.promise;
	}

	Loader.loadAssets = function(manifest, progressCallback){
		var assets = Object.keys(manifest).map(function(key){ return [key, manifest[key]]; });
		var total = assets.reduce(function(count, asset){
			// A sprite sheet includes the JSON and its image.
			return count + (asset[1].endsWith(".json") ? 2 : 1);
		}, 0);
		var loaded = 0;
		function onProgress(){
			loaded++;
			if(progressCallback) progressCallback(Math.min(1, loaded / total));
		}
		var visuals = [];
		var pending = [];
		assets.forEach(function(asset){
			if(asset[1].endsWith(".mp3")) pending.push(loadSound(asset[0], asset[1], onProgress));
			else visuals.push(asset);
		});
		pending.push(loadVisuals(visuals, onProgress));
		return Q.all(pending);
	};
})();

Loader.addToManifest = function(manifest, keyValues){
	for(var key in keyValues){
		manifest[key] = keyValues[key];
	}
};
