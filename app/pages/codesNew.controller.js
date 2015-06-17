(function(){
	angular
		.module('app')
		.controller('CodesNew',CodesNew);

		CodesNew.$inject = ['$scope','$http','config','userModel','security','campaignModel','logService'];

		function CodesNew($scope,$http,config,userModel,security,campaignModel,logService){

			//view binding
			$scope.codeParams = {};
			$scope.isRangeValid = true;
			$scope.formSubmitted = false;
			$scope.genCodes = genCodes;
			$scope.campaigns = [];
			$scope.actionCroppedImage = '';
			$scope.imageEdited = false;
			$scope.actionType = '';
			$scope.alert = {};
			$scope.logService = logService;
			$scope.actionTypes = [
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
			$scope.suggestCodeRange = suggestCodeRange;

			init();

			function init(){

				userModel.findAll({role:'brand'});
				userModel.bindAll($scope,'brands',{role:'brand'});

				// repopulate campaigns when a brand is selected
				if (security.user.role=='admin') $scope.$watch('codeParams.brand',function(newv,oldv){
					if (newv!=oldv){
						campaignModel.findAll({brand:newv});
						campaignModel.bindAll($scope,'campaigns');
					}
				})
				else{
					//we are a brand, bind only our campaigns
					campaignModel.findAll({brand:security.user.id});
					campaignModel.bindAll({brand:security.user.id});
				}

				angular.element(document.querySelector('#fileInput')).on('change',handleFileSelect);

			}

			function handleFileSelect(evt) {

			  var file=evt.currentTarget.files[0];
			  var reader = new FileReader();
			  reader.onload = function (evt) {
			    $scope.$apply(function($scope){
			      $scope.imageEdited = true;
			      $scope.actionImage=evt.target.result;
			    });
			  };
			  // console.log($scope.actionImage)
			  reader.readAsDataURL(file);

			};


			function genCodes(valid){
				$scope.formSubmitted = true;
				if (valid){

					var blob;
					if (!!actionType){
						if (actionType=='youtube') codeParams.action = buildEmbedYoutubeCode($scope.youtubeLink);
						else if (actionType=='empty') codeParams.action = '';
						else if (actionType=='html') {
							codeParams.action = $scope.actionHtml;
							if ($scope.imageEdited) blob = dataURItoBlob($scope.actionCroppedImage)
						}
					}

					var uploadConfig = {
					  url: config.API.baseUrl+'code/bulk', // upload.php script, node.js route, or servlet url
					  method: 'POST',
					  fields: codeParams,
					  headers: {'Authorization': 'bearer '+localStorage.getItem("token")}, // only for html5
					}
					if (!!blob) uploadConfig.file = blob; // single file or a list of files. list is only for html5,
				}
			}

			function suggestCodeRange(){
				if ((!!$scope.idBegin) || (!!$scope.idEnd)){
					$http.get(config.API.baseUrl+'codeblock/near',{params:{
						begin:$scope.idBegin,
						end:$scope.idEnd,
					}})
					.success(function(data,status){
						var idBegin = $scope.idBegin || $scope.idEnd;
						var idEnd = $scope.idEnd || $scope.idBegin;
						if (idBegin>idEnd) idBegin = [idEnd,idEnd=idBegin][0];

						if ((data.next==0) && (idBegin>data.end)) {
							$scope.isRangeValid = true;
							$scope.codeSuggestion = "ID/range valido";
						}
						else if ((data.next!=0) && (idBegin>data.end) && (idEnd<data.next)){
							$scope.isRangeValid = true;
							$scope.codeSuggestion = "ID/range valido";
						}
						else if (data.next==0){
							$scope.isRangeValid = false;
							$scope.codeSuggestion = "ID/range non valido. ID libero piu vicino: "+(data.end+1);
						}
						else {
							$scope.isRangeValid = false;
							$scope.codeSuggestion = "ID/range non valido. ID libero piu vicino: "+(data.end+1)+" con "+data.emptyAfter+" codici liberi";
						}
					})
					.error(function(data,status){

					})
				}
			}
		}
})();