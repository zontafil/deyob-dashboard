(function(){
	angular
		.module('app')
		.controller('Codes',Codes);

		Codes.$inject = ['$scope','$location', 'codeModel', 'campaignModel','userModel', 'security', '$q','$http','config'];

		function Codes($scope,$location, codeModel, campaignModel, userModel, security, $q,$http,config){


			$scope.deleteSelected = deleteSelected;
			$scope.codeFilter = {};
			$scope.loadCodes = loadCodes;
			$scope.editBlock = editBlock;
			$scope.removeFilter = removeFilter;
			$scope.baseUrl = config.API.baseUrl;

			$scope.gridOptions = {
			  enableFiltering: true,
			  showFooter: true,
		      rowHeight: 36,
			  headerHeight: 77,
			  offsetTop: 140,
			  enableRowSelection: true,
			  multiSelect: true,
			  showGridFooter: true,
			  onRegisterApi: onRegisterApi,
			  columnDefs: [
			    // { name: 'ID', field:'id', width: 150},
			    { name: 'Tracking Code',field: 'trackingCode' },
			    { name: 'Scan',field:'scanTick', cellTemplate: '<div class="cell-center" ng-bind-html="COL_FIELD"></div>', width: 80},
			    { name: 'Azione',field:'actionTick', cellTemplate: '<div class="cellTemplatel-center" ng-bind-html="COL_FIELD"></div>', width: 80},
			    { name: 'Campagna',field:'campaignObj.name' },
			  ],
			  data: []
			};

			initialize();

			function initialize(){

				//customize for current user role
				if (security.user.role=='admin'){
					$scope.gridOptions.columnDefs.push({
						name: 'Brand',
						field: 'brandObj.name'
					})
				}

				campaignModel.ejectAll();
				campaignModel.findAll();
				campaignModel.bindAll($scope,"campaigns");
				userModel.findAll({role:"brand"});
				userModel.bindAll($scope,"brands",{role:"brand"});


				$scope.$watch('codeFilter',function(newv,oldv){
					if (newv!=oldv){

						if (!Object.keys($scope.codeFilter).length) $scope.blocks = [];
						else reloadBlocks();

					}

				},true)

			}

			function editBlock(block){
				if (!!block){
					$location.path("/codes/bulk/"+block.begin+"/"+block.end);
				}
			}

			function removeFilter(type){
				if (!!type) delete $scope.codeFilter[type];
			}

			function loadCodes(block){
				if (!!block){
					$scope.currentBlock = block;
					codeModel.ejectAll();
					codeModel.findAll({
						where:{
							trackingCode:{">=":block.begin,"<=":block.end}
						},
						sort: "trackingCode ASC",
						limit:200})
					.then(function(codes){

						$scope.gridOptions.data = formatCodes(codes);
					})
				}
			}
			function reloadBlocks(){
				$scope.gridOptions.data = [];
				$http.get(config.API.baseUrl+'codeblock',{params:{
					campaign: $scope.codeFilter.campaign,
					brand: $scope.codeFilter.brand,
					action: $scope.codeFilter.action
				}})
				.then(function(data){
					if (data.status==200) $scope.blocks = data.data;

					//find minimum block and print to table
					var minBlock = {};
					$scope.blocks.forEach(function(block){
						if ((!minBlock.begin) || (block.begin<minBlock.begin)) minBlock = block;
					})

					if (!!minBlock.begin) loadCodes(minBlock); 

				})
			}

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

			function formatCodes(codes){
				
					codes.forEach(codePopulate);
					codes.forEach(function(code){
						if (!!code.action) code.actionTick = '&#10004;';
						else code.actionTick = '';
						if (!!code.scan) code.scanTick = '&#10004;';
						else code.scanTick = '';
					})
					$scope.gridOptions.data = codes;

					return codes;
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