(function(){
	angular
		.module('app')
		.controller('Aside',Aside);

		Aside.$inject = ['$scope','$location', 'config', 'security'];

		function Aside($scope,$location, config,security){
			$scope.config = config;
			$scope.security = security;
			$scope.logout = logout;

			function logout(){
				security.logout();
				$location.path("/login");
			}
		}
})();