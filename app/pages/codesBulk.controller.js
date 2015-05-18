(function(){
	angular
		.module('app')
		.controller('CodesBulk',CodesBulk);

		CodesBulk.$inject = ['$scope','$http', 'codeModel', 'campaignModel','userModel', 'config','security'];

		function CodesBulk($scope,$http, codeModel, campaignModel,userModel, config, security){

			$scope.doBulk = doBulk;
			$scope.alert = {};

			initialize();

			function initialize(){

				userModel.findAll({role:'brand'});
				userModel.bindAll($scope,'brands',{role:'brand'});

				// repopulate campaigns when a brand is selected
				if (security.user.role=='admin') $scope.$watch('codeParams.brand',function(newv,oldv){
					if (newv!=oldv){
						campaignModel.findAll({brand:newv});
						campaignModel.bindAll($scope,'campaigns',{brand:newv});
					}
				})
				else{
					//we are a brand, bind only our campaigns
					campaignModel.findAll({brand:security.user.id});
					campaignModel.bindAll({brand:security.user.id});
				}
			}

			function doBulk(){
				var codeParams = $scope.codeParams;
				var recordsToUpdate = $scope.codeParams.idEnd - $scope.codeParams.idBegin +1;
				if ((!!codeParams.campaign) || (!!codeParams.brand) || (!!codeParams.link)){
					$http.post(config.API.baseUrl+'code/bulk',codeParams)
					.success(function(data,status){
						if (status==200) $scope.alert = {type:'success',text:data.records+' codici aggiornati con successo'};
						else $scope.alert = {type:'warning',text:data.records+' di '+recordsToUpdate+' aggiornati con successo'};
					})
					.error(function(err,status){
						$scope.alert = {type:'warning',text:'Errore: '+err};
					})	
				}
				else{
					$scope.alert = {
						type: 'warning',
						text: 'Nessuna azione richiesta. 0 codici aggiornati'
					}
				}
			}

		}
})();