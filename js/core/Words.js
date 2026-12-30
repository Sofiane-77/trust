window.Words = {};
Words.text = null;

Words.get = function(id){
	return Words.text[id];
};

Words.convert = function(filepath){
	var deferred = Q.defer();
	var request = new XMLHttpRequest();
	request.open("GET", filepath);
	request.timeout = Loader.timeout;

	function fail(){
		deferred.reject(new Error("Could not load " + filepath + " (HTTP " + request.status + ")"));
	}
	request.onerror = request.ontimeout = fail;
	request.onload = function(){
		if(request.status < 200 || request.status >= 300){
			fail();
			return;
		}

		var template = document.createElement("template");
		template.innerHTML = request.responseText;
		var texts = {};
		template.content.querySelectorAll("p[id]").forEach(function(paragraph){
			texts[paragraph.id] = paragraph.innerHTML;
		});
		if(!texts.title || !texts.intro || !texts.loading || !texts.loading_done){
			deferred.reject(new Error("Required texts are missing from " + filepath));
			return;
		}
		Words.text = texts;
		deferred.resolve(texts);
	};
	request.send();
	return deferred.promise;
};
