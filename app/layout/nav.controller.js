(function(){
	angular
		.module('app')
		.controller('Nav',Nav);

		Nav.$inject = ['$scope','$location', 'config','security', 'Utils'];

		function Nav($scope,$location,config,security, Utils){
			$scope.config = config;
			$scope.security = security;
			$scope.logout = logout;
			$scope.Utils = Utils;

			function logout(){
				security.logout();
				$location.path("/login");
			}
		}
})();