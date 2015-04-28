(function(){
	angular
		.module('app')
		.controller('Nav',Nav);

		Nav.$inject = ['$scope','Utils'];

		function Nav($scope,Utils){
			$scope.Utils = Utils;
			$scope.lol = 'asd'
		}
})();