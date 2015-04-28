(function(){
	angular
		.module('app')
		.controller('App',App);

		App.$inject = ['$scope','config'];

		function App($scope,config){
			$scope.config = config;
		}
})();