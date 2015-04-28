(function(){
	angular
		.module('app')
		.controller('Brands',Brands);

		Brands.$inject = ['$scope','brandModel'];

		function Brands($scope,brandModel){


			$scope.gridOptions = {
			  enableFiltering: true,
			  showFooter: true,
			  rowHeight: 36,
			  enableRowSelection: true,
			  enableRowHeaderSelection: false,
			  columnDefs: [
			    { name: 'Nome', field:'name' },
			    { name: 'Billing City',field: 'location' },
			    { name: 'Sito Web',field:'link' },
			    { name: 'Telefono',field:'phone' },
			  ],
			  data: []
			};

			// $scope.gridOptions.multiSelect = false;
			// $scope.gridOptions.modifierKeysToMultiSelect = false;
			$scope.gridOptions.noUnselect = true;

			initialize();

			function initialize(){
				brandModel.findAll()
				.then(function(brands){
					$scope.gridOptions.data = brands;
				})
			}

		}
})();