(function(){
	angular
		.module('app')
		.controller('Aside',Aside);

		function Aside($scope,config){
			$scope.config = config;
		}
})();