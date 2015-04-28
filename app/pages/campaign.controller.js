(function(){
	angular
		.module('app')
		.controller('Campaign',Campaign);

		Campaign.$inject = ['$scope','$routeParams','$location', 'campaignModel', 'campaignTypeModel'];

		function Campaign($scope,$routeParams,$location, campaignModel, campaignTypeModel){
			initialize();

			$scope.dtStart = new Date();
			$scope.dtStop = new Date();
			$scope.campaign = {};
			$scope.save = save;
			$scope.format = 'dd.MM.yyyy';
			$scope.openDateStart = openDateStart;
			$scope.openDateStop = openDateStop;
			$scope.dateOptions = {
			  formatYear: 'yy',
			  startingDay: 1,
			  class: 'datepicker'
			};

			function openDateStart($event) {
			  $event.preventDefault();
			  $event.stopPropagation();

			  $scope.openedStart = true;
			};
			function openDateStop($event) {
			  $event.preventDefault();
			  $event.stopPropagation();

			  $scope.openedStop = true;
			};



			function save(){
				console.log('saving')
				if ((id=$routeParams.id)!='new'){
					console.log('1')
					campaignModel.save($scope.campaign)
					.then(function(){
						$location.path('/campaigns');
					})
				}
				else{
					console.log('2')

					//FIXME --- HARDCODING OF BRAND ID
					$scope.campaign.user = 1;

					campaignModel.create($scope.campaign)
					.then(function(){
						$location.path('/campaigns');
					})					
				}
			}

			function initialize(){
				if ((id=$routeParams.id)!='new'){
					//fetch campaign
					campaignModel.find(id);
					campaignModel.bindOne($scope,'campaign',id);
				}

				campaignTypeModel.findAll();
				campaignTypeModel.bindAll($scope,'campaignTypes');

			}
		}
})();

	