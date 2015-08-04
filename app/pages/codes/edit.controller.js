(function(){
	angular
		.module('app')
		.controller('CodesEdit',CodesEdit);

		CodesEdit.$inject = [
			'$scope',
			'$location',
			'codeModel',
			'campaignModel',
			'userModel',
			'security',
			'$q',
			'$http',
			'config',
			"codeblockModel",
			"Upload"
		];

		function CodesEdit($scope,$location, codeModel, campaignModel, userModel, security, $q,$http,config,codeblockModel,Upload){


			$scope.deleteSelected = deleteSelected;
			$scope.codeFilter = {};
			$scope.loadCodes = loadCodes;
			$scope.editBlock = editBlock;
			$scope.removeFilter = removeFilter;
			$scope.baseUrl = config.API.baseUrl;
			$scope.reloadCampaigns = reloadCampaigns;
			$scope.actionTypes = getActionTypes();
			$scope.selectBlock = selectBlock;
			$scope.codeParams = {};
			$scope.codeFilter = {};
			$scope.assignBlocks = assignBlocks;
			$scope.selectAssignedFilter = selectAssignedFilter;

			initialize();

			function initialize(){

				$scope.assignedFilter = "all";

				userModel.findAll({role:"brand"});
				userModel.bindAll($scope,"brands",{role:"brand"});

				reloadBlocks();

			}

			function selectAssignedFilter(filter){
				if (filter){
					if (filter=="all") codeblockModel.bindAll($scope,"blocks");
					if (filter=="assigned") codeblockModel.bindAll($scope,"blocks",{assigned: true});
					if (filter=="unassigned") codeblockModel.bindAll($scope,"blocks",{assigned: false});
					$scope.assignedFilter = filter;
				}
			}

			function assignBlocks(block){
				if (block){
					var codeParams = $scope.codeParams;
					var range = codeParams.range;
					var actionType = $scope.actionType;

					var blob;
					if (actionType){
						if (actionType=='youtube') codeParams.action = buildEmbedYoutubeCode($scope.youtubeLink);
						else if (actionType=='empty') codeParams.action = '';
						else if (actionType=='html') {
							codeParams.action = $scope.actionHtml;
							if ($scope.imageEdited) blob = dataURItoBlob($scope.actionCroppedImage)
						}
					}

					var uploadConfig = {
					  url: config.API.baseUrl+'code/bulk', // upload.php script, node.js route, or servlet url
					  method: "put",
					  fields: codeParams,
					  headers: {'Authorization': 'bearer '+localStorage.getItem("token")}, // only for html5
					}
					if (blob) uploadConfig.file = blob; // single file or a list of files. list is only for html5,

					Upload.upload(uploadConfig)
					.success(function(data,status){
						if (status==200) $scope.alert = {type:'success',text:range+' codici aggiornati con successo'};
						else if ((status==400) && (data.errorCode==5001)) $scope.alert = {type:'danger',text:"Impossibile modificare i codici. Range non valido"};
						else if ((status==400) && (data.errorCode==5002)) $scope.alert = {type:'danger',text:"Impossibile modificare tutti i codici. Modificati "+data.records+" codici."};
						else if (data.summary) $scope.alert = {type:'danger',text:"Errore: "+data.summary};
						else $scope.alert = {type:'danger',text:"Errore: Impossibile creare i codici"};

					})

				}
			}

			function selectBlock(block){
				if (block){
					$scope.codeFilter.block = block;
					$scope.codeParams.idBegin = block.begin;
					$scope.codeParams.range = block.end - block.begin+1;
				}
			}

			function getActionTypes(){
				return [
					{
						name: '',
						value: ''
					},
					{
						name: "Youtube link",
						value: 'youtube'
					},
					{
						name: "Testo e immagine",
						value: 'html'
					},
					{
						name: "Nessuna",
						value: 'empty'
					},
				];
			}


			function reloadCampaigns(){
				if ($scope.codeParams.brand){
					campaignModel.ejectAll();
					campaignModel.findAll({brand:$scope.codeParams.brand});
					campaignModel.bindAll($scope,"campaigns");
				}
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
				codeblockModel.findAll($scope.codeFilter);
				codeblockModel.bindAll($scope,"blocks");
				// $http.get(config.API.baseUrl+'codeblock',{params:{
				// 	campaign: $scope.codeFilter.campaign,
				// 	brand: $scope.codeFilter.brand,
				// 	action: $scope.codeFilter.action
				// }})
				// .then(function(data){

				// 	if (data.status==200) $scope.blocks = data.data;

				// 	//find minimum block and print to table
				// 	// var minBlock = {};
				// 	// $scope.blocks.forEach(function(block){
				// 	// 	if ((!minBlock.begin) || (block.begin<minBlock.begin)) minBlock = block;
				// 	// })

				// 	// if (!!minBlock.begin) loadCodes(minBlock); 

				// })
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