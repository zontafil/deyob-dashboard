(function(){
	angular
		.module('app')
		.controller('Brands',Brands);

		Brands.$inject = ['$scope','$window', 'userModel'];

		function Brands($scope,$window,userModel){

			// $scope.getTableHeight = function() {
			//        var rowHeight = 36; // your row height
			//        var headerHeight = 77; // your header height

			//        return {
			//           height: ($scope.gridOptions.data.length * rowHeight + headerHeight) + "px"
			//        };
			//     };


			$scope.gridOptions = {
			  enableFiltering: true,
			  showFooter: true,
			  rowHeight: 36,
			  headerHeight: 77,
			  offsetTop: 75,
			  enableRowSelection: true,
			  enableRowHeaderSelection: false,
			  columnDefs: [
			    { name: 'Nome', field:'name' },
			    { name: 'Username', field:'username' },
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
				userModel.findAll()
				.then(function(brands){
					$scope.gridOptions.data = brands;
				})
			}

		}
})();