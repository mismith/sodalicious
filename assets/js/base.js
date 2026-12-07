angular.module('sodalicious', ['firebaseHelper'])
	
	.run(function(){
		FastClick.attach(document.body);
	})
	
	.config(["$firebaseHelperProvider", function($firebaseHelperProvider){
		$firebaseHelperProvider.namespace('sodalicious');
	}])
		
	.controller('AppCtrl', ["$scope", "$firebaseHelper", "$timeout", function($scope, $firebaseHelper, $timeout){
		var now = function(){ return new Date; };
		var startTime = +now();
		$scope.startTimer = function(){
			startTime = +now();
		};
		
		// Read the public count only; click history is intentionally private.
		var clicks = new Firebase('https://sodalicious.firebaseio.com/clicks');
		var countRef = new Firebase('https://sodalicious.firebaseio.com/count');
		$scope.count = $firebaseHelper.object('count');
		var loaded = $scope.count.$loaded();
		$scope.pop = function(){
			if ($scope.popping || $scope.popped) return;
			$scope.popping = true;
			$scope.popError = false;
			loaded.then(function(){
				countRef.transaction(function(count){
					return (count || 0) + 1;
				}, function(error, committed){
					$scope.$evalAsync(function(){
						$scope.popping = false;
						if (error || !committed) {
							$scope.popError = true;
							return;
						}
						$scope.popped = true;
						clicks.push({
							timestamp: now().toString(),
							waited: Math.min(31536000, Math.max(0, Math.round((+now() - startTime) / 1000))),
							useragent: navigator.userAgent.slice(0, 2048),
						});
						$timeout(function(){ $scope.poppedDone = true; }, 600);
					});
				}, false);
			}, function(){
				$scope.popping = false;
				$scope.popError = true;
			});
		};
		
		$scope.friendlyCount = function(count){
			if(count < 1000) return count;
			else if(count < 1000000) return Math.floor(count / 100) / 10 + 'K';
			else if (count < 1000000000) return Math.floor(count / 100000) / 10 + 'M';
			
			return count;
		};
		
		var info;
		$scope.info = function(set){
			if(set) info = (info == set ? null : set);
			return info;
		};
	}])
	
	.directive('popper', function(){
		return function($scope, $element, $attrs){
			var rand = function(min, max){
					return (Math.random() * (max - min)) + min;
				},
				i = $scope.$eval($attrs.popper),
				popped = false;
			
			$scope.$watch('popped', function(v){
				if(v && ! popped){
					var transform = 'scale3d(1, 1, 1) translate3d(' + rand(-1000, 1000) + 'px, -200px, 50px) rotateX(-220deg) rotate(' + rand(-540, 270) + 'deg)',
						transitionDelay = i * 30 + 'ms';
					
					$element.css({
						webkitTransitionDelay: transitionDelay,
						mozTransitionDelay: transitionDelay,
						msTransitionDelay: transitionDelay,
						oTransitionDelay: transitionDelay,
						transitionDelay: transitionDelay,
						webkitTransform: transform,
						mozTransform: transform,
						msTransform: transform,
						oTransform: transform,
						transform: transform,
						opacity: 0,
					});
				}
			});
		};
	});