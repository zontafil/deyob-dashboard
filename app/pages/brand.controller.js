(function(){
	angular
		.module('app')
		.controller('Brand',Brand);

		Brand.$inject = ['$scope','$routeParams','$location', 'brandModel'];

		function Brand($scope,$routeParams,$location, brandModel){
			initialize();

			$scope.save = save;

			function save(){
				var id='';
				if ((id=$routeParams.id)!='new'){
					brandModel.save($scope.brand)
					.then(function(){
						$location.path('/brands');
					})
				}
				else{
					brandModel.create($scope.brand)
					.then(function(){
						$location.path('/brands');
					})					
				}
			}

			function initialize(){
				var id;
				if ((id=$routeParams.id)!='new'){
					//fetch brand
					brandModel.find(id);
					brandModel.bindOne($scope,'brand',id);
				}
			}
		}
})();