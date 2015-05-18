(function(){
	angular
		.module('app')
		.controller('CodesExport',CodesExport);

		CodesExport.$inject = ['$scope','logService','config'];

		function CodesExport($scope,logService,config){
			$scope.codeParams = {};
			$scope.codesExport = codesExport;
			$scope.logService = logService;
			$scope.baseUrl = config.API.baseUrl;

			function codesExport(){
				$http.post(config.API.baseUrl+'code/bulk',codeParams)
				.success(function(data,status){
					if (status==200) $scope.alert = {type:'success',msg:data.records+' codici aggiornati con successo'};
					else $scope.alert = {type:'warning',msg:data.records+' di '+recordsToUpdate+' aggiornati con successo'};
				})
			}
		}
})();