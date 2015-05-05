(function(){
	angular
		.module('app')
		.controller('Codes',Codes);

		Codes.$inject = ['$scope','codeModel', 'campaignModel','userModel', 'security'];

		function Codes($scope,codeModel, campaignModel,userModel, security){

			$scope.gridOptions = {
			  enableFiltering: true,
			  showFooter: true,
		      rowHeight: 36,
			  headerHeight: 77,
			  offsetTop: 75,
			  enableRowSelection: true,
			  enableRowHeaderSelection: true,
			  multiSelect: false,
			  enableSelectAll: true,
			  selectionRowHeaderWidth: 35,
			  multiSelect: true,
			  showGridFooter: true,
			  columnDefs: [
			    { name: 'ID', field:'id' },
			    { name: 'Tracking Code',field: 'trackingCode' },
			    { name: 'Scan',field:'scan' },
			    { name: 'Campagna',field:'campaignObj.name' },
			  ],
			  data: []
			};

			// $scope.gridOptions.modifierKeysToMultiSelect = true;
			// $scope.gridOptions.noUnselect = true;

			initialize();

			function initialize(){

				//customize for current user role
				if (security.user.role=='admin'){
					$scope.gridOptions.columnDefs.push({
						name: 'Brand',
						field: 'brandObj.name'
					})
				}

				codeModel.findAll()
				.then(function(codes){
					codes.forEach(codePopulate);
					$scope.gridOptions.data = codes;
				});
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
			        });
			        userModel.findAll({role:'brand'})
			        .then(function(brands){
			            var populatedObj;
			            brands.forEach(function(brand){
			                if (brand.id == code.brand) populatedObj = brand;
			            })

			            if (!!populatedObj) {
			                code.brandObj = populatedObj;
			            }
			        });
			    }
			}

		}
})();