(function(){
	angular
		.module('app')
		.controller('Campaigns',Campaigns);

		Campaigns.$inject = ['$scope','campaignModel','campaignTypeModel'];

		function Campaigns($scope,campaignModel, campaignTypeModel){

			$scope.gridOptions = {
			  enableFiltering: true,
			  showFooter: true,
			  rowHeight: 36,
			  enableRowSelection: true,
			  enableRowHeaderSelection: false,
			  columnDefs: [
			    { name: 'Nome', field:'name' },
			    { name: 'Data di inizio',field: 'dateStart' },
			    { name: 'Data di fine',field:'dateEnd' },
			    { name: 'Tipologia',field:'typeObj.name' },
			  ],
			  data: []
			};

			// $scope.gridOptions.multiSelect = false;
			// $scope.gridOptions.modifierKeysToMultiSelect = false;
			$scope.gridOptions.noUnselect = true;

			initialize();

			function initialize(){
				campaignModel.findAll()
				.then(function(campaigns){
					$scope.gridOptions.data = campaigns;


					campaigns.forEach(campaignPopulate);
				})
			}

			function campaignPopulate(campaign){
			    if (!!campaign){
			        campaignTypeModel.findAll()
			        .then(function(types){
			            var populatedObj;
			            types.forEach(function(type){
			                if (type.id == campaign.type) populatedObj = type;
			            })

			            if (!!populatedObj) {
			                campaign.typeObj = populatedObj;
			            }
			        })

			    }
			}
		}
})();