(function(){
	angular
		.module('app')
		.controller('CodesBulk',CodesBulk);

		CodesBulk.$inject = ['$scope','$http', 'codeModel', 'campaignModel', 'config'];

		function CodesBulk($scope,$http, codeModel, campaignModel, config){

			$scope.doBulk = doBulk;
			$scope.alert = {};

			initialize();

			function initialize(){
				campaignModel.findAll();
				campaignModel.bindAll($scope,'campaigns');
			}

			function doBulk(){
				var codeParams = $scope.codeParams;
				var recordsToUpdate = $scope.codeParams.idEnd - $scope.codeParams.idBegin +1;
				if ((!!codeParams.campaign)){
					$http.post(config.API.baseUrl+'code/bulk',codeParams)
					.success(function(data,status){
						if (status==200) $scope.alert = {type:'success',msg:data.records+' codici aggiornati con successo'};
						else $scope.alert = {type:'warning',msg:data.records+' di '+recordsToUpdate+' aggiornati con successo'};
					})
					.error(function(err,status){
						$scope.alert = {type:'warning',msg:'Errore: '+err};
					})	
				}
				else{
					$scope.alert = {
						type: 'warning',
						msg: 'Nessuna azione richiesta. 0 codici aggiornati'
					}
				}
			}

		}
})();