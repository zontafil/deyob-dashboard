(function(){
	angular
		.module('app')
		.controller('Dashboard',Dashboard);

		Dashboard.$inejct = ['$scope','$http', 'config'];

		function Dashboard($scope,$http, config){

			$scope.range = 'day';
			$scope.scanTotal = 0;
			$scope.locations = [];
			$scope.genderChart = [];
			$scope.osChart = [];

			$scope.d = [ [1,6.5],[2,6.5],[3,7],[4,8],[5,7.5],[6,7],[7,6.8],[8,7],[9,7.2],[10,7],[11,6.8],[12,7] ];

			$scope.d0_1 = [ [0,7],[1,6.5],[2,12.5],[3,7],[4,9],[5,6],[6,11],[7,6.5],[8,8],[9,7] ];

			$scope.d0_2 = [ [0,4],[1,4.5],[2,7],[3,4.5],[4,3],[5,3.5],[6,6],[7,3],[8,4],[9,3] ];

			$scope.d1_1 = [ [10, 120], [20, 70], [30, 70], [40, 60] ];

			$scope.d1_2 = [ [10, 50],  [20, 60], [30, 90],  [40, 35] ];

			$scope.d1_3 = [ [10, 80],  [20, 40], [30, 30],  [40, 20] ];

			$scope.d2 = [];

			initialize();

			function initialize(){
				loadStats($scope.range);


			}

			function loadStats(range){
				var scope = $scope;
				scope.countries = [];
				return $http.get(config.API.baseUrl+'dashboard/'+range)
				.success(function(data,status){
					if (status==200){
						$scope.countries = data.countries;
						$scope.scanTotal = data.total;
						$scope.locations = data.locations;
						$scope.genderChart = [ 
							{label: 'Uomo', data: data.male},
							{label: 'Donna', data: data.female},
						];
						$scope.osChart = [ 
							{label: 'iOS', data: data.ios},
							{label: 'android', data: data.android},
							{label: 'Windows Phone', data: data.winphone},
						];

						var datesFull = [];
						data.dates.forEach(function(date){
							var trunc = new Date(0);
							var untrunc = new Date(date)
							trunc.setFullYear(untrunc.getFullYear());
							trunc.setFullMonth(untrunc.getFullMonth());
							trunc.setFullDate(untrunc.getFullDate());
							var ts = trunc.getTime();
							
							datesFull.forEach(function(d){
								if (d[0]==ts) d[1]++;
								else datesFull.push([ts,1]);
							})

						})

						$scope.datesFull = datesFull;
					}
				})
				.error(function(err,status){

				})
			}


		}
})();