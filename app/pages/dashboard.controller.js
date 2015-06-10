(function(){
	angular
		.module('app')
		.controller('Dashboard',Dashboard);

		Dashboard.$inject = ['$scope','$http', 'config', 'dashboardModel','campaignModel', 'security'];

		function Dashboard($scope,$http, config, dashboardModel,campaignModel, security){


			$scope.filter = {};
			$scope.campaign = 'all';
			$scope.range = 'day';
			$scope.scanTotal = 0;
			$scope.locations = [];
			$scope.lastCodesView = false; //true if we are viewing last codes instead of general stats
			$scope.changeMap = changeMap;

			// DATE RAGE PICKER OPTIONS
				$scope.datePickerOptions = {
					ranges: {
				           'Ultime 100 scansioni': [new Date(-4000000), '0'],
				           'Oggi': [moment(), moment()],
				           'Ieri': [moment().subtract(1, 'days'), moment().subtract(1, 'days')],
				           'Ultimi 7 giorni': [moment().subtract(6, 'days'), moment()],
				           'Ultimi 30 giorni': [moment().subtract(29, 'days'), moment()],
				           'Ultimo anno': [moment().subtract(1, 'year').startOf('month'), moment().endOf('month')]
					},
				}


			//CHARTS OPTIONS
				$scope.genderData = [];
				$scope.newUserData = [];
				$scope.osData = [];
				$scope.plotData = [];
		  	    $scope.plotOptions = {
		  	          colors: [ '#23b7e5','#fad733' ],
		  	          series: { shadowSize: 2 },
		  	          xaxis:{ mode: 'time',minTickSize: [1,'day'],font: { color: '#ccc' } },
		  	          yaxis:{ font: { color: '#ccc' } },
		  	          grid: { hoverable: true, clickable: true, borderWidth: 0, color: '#ccc' },
		  	          tooltip: true,
		  	          tooltipOpts: { content: '%s of %x.1 is %y.4',  defaultTheme: false, shifts: { x: 0, y: 20 } }
		  	        };
		  	    $scope.genderOptions = {
			  	          series: { pie: { show: true, innerRadius: 0.5, stroke: { width: 0 }, label: { show: true, threshold: 0.05 } } },
			  	          colors: ['#27c24c','#23b7e5'],
			  	          grid: { hoverable: true, clickable: true, borderWidth: 0, color: '#ccc' },   
			  	          tooltip: true,
			  	          tooltipOpts: { content: '%s: %p.0%' }
			  	};
			  	$scope.osOptions = {
			  	          series: { pie: { show: true, innerRadius: 0.5, stroke: { width: 0 }, label: { show: true, threshold: 0.05 } } },
			  	          colors: ['#27c24c','#23b7e5','#f05050'],
			  	          grid: { hoverable: true, clickable: true, borderWidth: 0, color: '#ccc' },   
			  	          tooltip: true,
			  	          tooltipOpts: { content: '%s: %p.0%' }
			  	};
			  	$scope.ageOptions = {                
	                colors: [ '#23b7e5'],
	                series: { shadowSize: 2 },
	                xaxis:{ font: { color: '#ccc' } },
	                yaxis:{ font: { color: '#ccc' }, min:0 },
	                grid: { hoverable: true, clickable: true, borderWidth: 0, color: '#ccc' },
	                // tooltip: true,
	                // tooltipOpts: { content: '%s of %x.1 is %y.4',  defaultTheme: false, shifts: { x: 0, y: 20 } }
                };
			  	$scope.mapOptions = {
			  		container: $('#geo-map'),            
		            map: 'world_mill_en',
		            markers: [],
		            zoomOnScroll: false,
		            normalizeFunction: 'polynomial',
		            backgroundColor: '#fff',
		            regionStyle: {
		              initial: {
		                _fill: '#e8eff0',
		                fill: '#E5EAEB'
		              },
		             hover: {
		                fill: '#8d83c6'
		              },
		            },
		            markerStyle: {
		              initial: {
		                fill: '#23b7e5',
		                stroke: '#23b7e5'
		              }
		        	},
		        };



			initialize();

			function initialize(){
				$scope.filter.range = rangeToTime('day');
				loadStats($scope.filter);

				$scope.$watch('range',function(newv,oldv){
					if (newv!=oldv) {
						if (newv.startDate)
						if (newv.startDate<0) {
							delete $scope.filter.range;
							loadLastCodesStat($scope.filter,100);
						}
						else{
							$scope.filter.range = rangeObjToTime(newv);
							loadStats($scope.filter);
						}
					}
				})
				$scope.$watch('campaign',function(newv,oldv){
					if (newv!=oldv){
						if (newv=='all') delete $scope.filter.campaign;
						else $scope.filter.campaign = newv;

						if ($scope.range.startDate<0){
							delete $scope.filter.range;
							loadLastCodesStat($scope.filter,100);
						}
						else loadStats($scope.filter);
					}
				})

				var filter = (security.user.role=='brand') ? {brand:security.user.uid} : {};

				campaignModel.ejectAll();
				campaignModel.findAll(filter);
				campaignModel.inject({
					id:'all',
					name:'Tutte le campagne'
				})
				campaignModel.bindAll($scope,'campaigns');
			}

			function changeMap(mapType){
				if (!!mapType){
					$scope.mapOptions.map = mapType;
					$scope.map = $('#geo-map').vectorMap('get','mapObject');
					$scope.map.remove();
					$('#geoMap').empty();
					$scope.map = $('#geo-map').vectorMap($scope.mapOptions);
				}
			}

			function rangeToTime(range){
				//convert string range to timestamp range
				var to = new Date();
				var from = new Date();
				if (range=='day') from.setDate(from.getDate()-1);
				else if (range=='week') from.setDate(from.getDate()-7);
				else if (range=='month') from.setMonth(from.getMonth()-1);
				else if (range=='year') from.setFullYear(from.getFullYear()-1);
				else from = null;

				var time = '';
				if (!!from) time = from.getTime()+'-'+to.getTime();

				return time;
			}
			function rangeObjToTime(range){
				return (range.startDate.getTime()+'-'+range.endDate.getTime());
			}

			function loadStats(filter){

				dashboardModel.ejectAll();
				dashboardModel.findAll(filter)
				.then(function(data){

					$scope.lastCodesView = false;

					data = (data.length) ? data[0] : {};

					$scope.countries = data.countries;
					$scope.scanTotal = data.total;

					//build countries and cities data
						var countries = {}, cities = {};
						if (!!data.locations) data.locations.forEach(function(loc){
							if (!countries[loc.countryCode]){
								countries[loc.countryCode] = {
									countryCode:loc.countryCode,
									country: loc.country,
									value: 1
								}
							}
							else countries[loc.countryCode].value++;

							if (!cities[loc.name]){
								cities[loc.name] = {
									name:loc.name,
									value: 1
								}
							}
							else cities[loc.name].value++;
						})

						$scope.countries = [], $scope.cities = [];
						for (var i in countries){
							$scope.countries.push(countries[i]);
						}
						for (var i in cities){
							$scope.cities.push(cities[i]);
						}

					//rebuild new User Chart
						$scope.newUserData = [ 
							{label: 'nuovi utenti', data: data.totalNew},
							{label: 'utenti di ritorno', data: data.totalReturning},
						];
						$.plot('#new-user-chart',$scope.newUserData,$scope.genderOptions);

					//rebuild gender Chart
						$scope.genderData = [ 
							{label: 'Uomo', data: data.male},
							{label: 'Donna', data: data.female},
						];
						$.plot('#gender-chart',$scope.genderData,$scope.genderOptions);

					//rebuild os Chart
						$scope.osData = [ 
							{label: 'iOS', data: data.os.ios},
							{label: 'android', data: data.os.android},
							{label: 'Windows Phone', data: data.os.winphone},
						];
						$.plot('#os-chart',$scope.osData,$scope.osOptions);

					//rebuild age Chart
						$scope.ageData = [
			                { data: data.ages, bars: { show: true, barWidth: 10, fillColor: { colors: [{ opacity: 0.2 }, { opacity: 0.4}] } } }
						];
						$.plot('#age-chart',$scope.ageData,$scope.ageOptions);

					//rebuild plot chart
						$scope.plotData = [
			  	          { data: data.dates, label: 'Scansioni totali', points: { show: true }, lines: { show: true, fill: true, fillColor: { colors: [{ opacity: 0.1 }, { opacity: 0.1}] } } }, 
			  	          { data: data.datesNew, label: 'Nuovi utenti', points: { show: true, radius: 4 }, lines: { show: true, fill: true, fillColor: { colors: [{ opacity: 0.1 }, { opacity: 0.1}] } } }
			  	        ];
						if ($scope.range=='day') $scope.plotOptions.xaxis.minTickSize = [1,'hour'];
						else $scope.plotOptions.xaxis.minTickSize = [1,'day'];
						$.plot('#scan-plot',$scope.plotData,$scope.plotOptions);

					//rebuild geo map
						if (!$scope.map){
							$scope.mapOptions.markers = data.locations;
							$scope.map = $('#geo-map').vectorMap($scope.mapOptions);
						}
						else{
							$scope.map = $('#geo-map').vectorMap('get','mapObject');
							$scope.map.removeAllMarkers();
							$scope.map.addMarkers(data.locations);
							$scope.mapOptions.markers = data.locations;
						}

				})
				.catch(function(err,status){

				})
			}

			function loadLastCodesStat(filter,num){
				//load last num scans
				$http.get(config.API.baseUrl+'dashboard/last/'+num,{params:filter})
				.success(function(data,status){
					if (status==200){
						if ((!!data) && (data.length)){
							$scope.lastCodesView = true;

							
						}
					}
				})
				.error(function(data,status){

				})
			}


		}
})();