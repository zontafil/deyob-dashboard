(function(){
	angular
		.module('app')
		.controller('Codes',Codes);

		Codes.$inject = ['$scope','codeModel', 'campaignModel','userModel', 'security', '$q'];

		function Codes($scope,codeModel, campaignModel,userModel, security, $q){

			$scope.deleteSelected = deleteSelected;

			$scope.gridOptions = {
			  enableFiltering: true,
			  showFooter: true,
		      rowHeight: 36,
			  headerHeight: 77,
			  offsetTop: 75,
			  enableRowSelection: true,
			  multiSelect: true,
			  showGridFooter: true,
			  onRegisterApi: onRegisterApi,
			  columnDefs: [
			    { name: 'ID', field:'id', width: 150},
			    { name: 'Tracking Code',field: 'trackingCode' },
			    { name: 'Scan',field:'scanTick', cellTemplate: '<div class="cell-center" ng-bind-html="COL_FIELD"></div>', width: 80},
			    { name: 'Azione',field:'actionTick', cellTemplate: '<div class="cell-center" ng-bind-html="COL_FIELD"></div>', width: 80},
			    { name: 'Campagna',field:'campaignObj.name' },
			  ],
			  data: []
			};

			initialize();

			function onRegisterApi(gridApi){
			      //set gridApi on scope
			      $scope.gridApi = gridApi;
			      gridApi.selection.on.rowSelectionChanged($scope,function(row){});

			 };

			 function deleteSelected(){
			 	var sel = $scope.gridApi.selection.getSelectedRows();
			 	if (!!sel) sel.forEach(function(item){
			 		
			 	})
			 }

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
					codes.forEach(function(code){
						if (!!code.action) code.actionTick = '&#10004;';
						else code.actionTick = '';
						if (!!code.scan) code.scanTick = '&#10004;';
						else code.scanTick = '';
					})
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