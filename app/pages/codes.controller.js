(function(){
	angular
		.module('app')
		.controller('Codes',Codes);

		Codes.$inject = ['$scope','codeModel', 'campaignModel'];

		function Codes($scope,codeModel, campaignModel){

			$scope.gridOptions = {
			  enableFiltering: true,
			  showFooter: true,
		      rowHeight: 36,
			  headerHeight: 77,
			  offsetTop: 75,
			  enableRowSelection: true,
			  enableRowHeaderSelection: false,
			  columnDefs: [
			    { name: 'ID', field:'id' },
			    { name: 'Tracking Code',field: 'trackingCode' },
			    { name: 'Campagna',field:'campaignObj.name' },
			    { name: 'Scan',field:'scan' },
			  ],
			  data: []
			};

			// $scope.gridOptions.multiSelect = false;
			// $scope.gridOptions.modifierKeysToMultiSelect = false;
			$scope.gridOptions.noUnselect = true;

			initialize();

			function initialize(){
				codeModel.findAll()
				.then(function(codes){
					$scope.gridOptions.data = codes;

					codes.forEach(codePopulate);
				})
			}

			function codePopulate(code){
			    if (!!code){
			    	if (!code.scan) code.scan=false;
			        campaignModel.findAll()
			        .then(function(campaigns){
			            var populatedObj;
			            campaigns.forEach(function(campaign){
			                if (campaign.id == code.campaign) populatedObj = campaign;
			            })

			            if (!!populatedObj) {
			                code.campaignObj = populatedObj;
			            }
			        })
			    }
			}

		}
})();