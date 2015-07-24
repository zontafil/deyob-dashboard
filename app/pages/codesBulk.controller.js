(function(){
	angular
		.module('app')
		.controller('CodesBulk',CodesBulk);

		CodesBulk.$inject = [
			'$scope',
			'$http',
			'$routeParams',
			'viewType',
			'codeModel',
			'campaignModel',
			'userModel',
			'config',
			'security',
			'Upload',
			'logService',
			'lodash'
		];

		function CodesBulk($scope,$http, $routeParams, viewType, codeModel, campaignModel,userModel, config, security, Upload, logService,_){

			//VIEW BINDING
				$scope.alert = {};
				$scope.actionTypes = getActionTypes();
				$scope.codeTypes = getCodeTypes();
				$scope.instantWinValues = getInstantWinValues();
				$scope.actionType = '';
				$scope.codeParams = {};
				$scope.formSubmitted = false;
				$scope.actionCroppedImage = '';
				$scope.imageEdited = false;
				$scope.isRangeValid = true;
				$scope.viewType = viewType; // {bulk, new}
				//external factories
				$scope.logService = logService;
				//methods
				$scope.doBulk = doBulk;
				$scope.rangeChanged = rangeChanged;

			initialize();

			function initialize(){

				userModel.findAll({role:'brand'});
				userModel.bindAll($scope,'brands',{role:'brand'});

				// repopulate campaigns when a brand is selected
				if (security.user.role=='admin') $scope.$watch('codeParams.brand',function(newv,oldv){
					//fix me: don't use watch! use ngChange instead!
					if (newv!=oldv){
						campaignModel.ejectAll();
						campaignModel.findAll({brand:newv})
						.then(function(campaigns){
							$scope.campaigns = campaigns;
							$scope.campaignsIndex = _.indexBy(campaigns,"id");
						})
					}
				})
				else{
					//we are a brand, bind only our campaigns
					campaignModel.findAll({brand:security.user.id});
					campaignModel.bindAll({brand:security.user.id});
				}

				if (viewType=='new') $scope.codeParams.exported = false;

				if (!!$routeParams.idBegin) $scope.codeParams.idBegin = $routeParams.idBegin;
				if (!!$routeParams.idEnd) $scope.codeParams.idEnd = $routeParams.idEnd;
				if ((!!$routeParams.idEnd) && (!!$routeParams.idBegin)) $scope.codeParams.range = parseInt($routeParams.idEnd,16) - parseInt($routeParams.idBegin,16)+1;

				angular.element(document.querySelector('#fileInput')).on('change',handleFileSelect);
			}

			function getInstantWinValues(){
				console.log('asdasd')
				return [
					{
						value: false,
						name: "No"
					},
					{
						value: true,
						name: "Si"
					}					
				]
			}

			function getCodeTypes(){
				return [
					{
						name: 'Fisico',
						value: false
					},
					{
						name: "Digitale",
						value: true
					}
				];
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

			function rangeChanged(){
				$scope.codeParams.range = $scope.codeParams.range || 1;
				$scope.codeParams.idBegin = $scope.codeParams.idBegin || 1;
				$scope.codeParams.idEnd = (parseInt($scope.codeParams.idBegin,16) + $scope.codeParams.range -1).toString(16);
				if (viewType=='new') suggestCodeRange();
			}

			function suggestCodeRange(){
				if ((!!$scope.codeParams.idBegin) || (!!$scope.codeParams.idEnd)){
					$http.get(config.API.baseUrl+'codeblock/near',{params:{
						begin:$scope.codeParams.idBegin,
						end:$scope.codeParams.idEnd,
					}})
					.success(function(data,status){
						var idBegin = $scope.codeParams.idBegin || $scope.codeParams.idEnd;
						var idEnd = $scope.codeParams.idEnd || $scope.codeParams.idBegin;
						if (parseInt(idBegin,16)>parseInt(idEnd,16)) idBegin = [idEnd,idEnd=idBegin][0];
						if ((parseInt(idBegin,16)>parseInt(data.end,16)) && (parseInt(idEnd,16)<parseInt(data.next,16))){
							$scope.isRangeValid = true;
							$scope.codeSuggestion = "ID/range valido";
						}
						else {
							$scope.isRangeValid = false;
							$scope.codeSuggestion = "ID/range non valido. ID libero piu vicino: "+(parseInt(data.end,16)+1)+" con "+data.emptyAfter+" codici liberi";
						}
					})
					.error(function(data,status){

					})
				}

			}

			function doBulk(valid){
				$scope.formSubmitted = true;
				if (valid){
					var codeParams = $scope.codeParams;
					var range = parseInt(codeParams.idEnd,16) - parseInt(codeParams.idBegin,16) +1;
					var actionType = $scope.actionType;
					var recordsToUpdate = $scope.codeParams.idEnd - $scope.codeParams.idBegin +1;
					// if ((!!codeParams.campaign) || (!!codeParams.brand) || (!!actionType)){
					if (true){

						var method = (viewType=='new') ? 'post' : 'put';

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
						  method: method,
						  fields: codeParams,
						  headers: {'Authorization': 'bearer '+localStorage.getItem("token")}, // only for html5
						}
						if (!!blob) uploadConfig.file = blob; // single file or a list of files. list is only for html5,

						Upload.upload(uploadConfig)
						.success(function(data,status){
							if (status==200) $scope.alert = {type:'success',text:range+' codici aggiornati con successo'};
							else if ((status==400) && (data.errorCode==5001)) $scope.alert = {type:'danger',text:"Impossibile modificare i codici. Range non valido"};
							else if ((status==400) && (data.errorCode==5002)) $scope.alert = {type:'danger',text:"Impossibile modificare tutti i codici. Modificati "+data.records+" codici."};
							else if (data.summary) $scope.alert = {type:'danger',text:"Errore: "+data.summary};
							else $scope.alert = {type:'danger',text:"Errore: Impossibile creare i codici"};

							if (viewType=="new") {
								$scope.codeParams = {};
								$scope.formSubmitted = false;
								$scope.codeSuggestion = "";
							}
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

			function buildEmbedYoutubeCode(link){
				if (!!link){
					//compute video link for iframe and thumb
					var regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#\&\?]*).*/;
					var match = link.match(regExp);
					var videoId = match[7];
					if (match&&match[7].length==11){
						var embedLink = 'https://www.youtube.com/embed/'+videoId;
						var thumb = 'http://img.youtube.com/vi/'+videoId+'/mqdefault.jpg';
						return '<iframe src="'+embedLink+'" frameborder="0" allowfullscreen></iframe>';
					}
					else return '';
				}
				else return '';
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


	        function dataURItoBlob(dataURI, callback) {
			    var byteCharacters = atob(dataURI.split(',')[1]);
			    var mimeString = dataURI.split(',')[0].split(':')[1].split(';')[0]
			    var byteNumbers = new Array(byteCharacters.length);
				for (var i = 0; i < byteCharacters.length; i++) {
				    byteNumbers[i] = byteCharacters.charCodeAt(i);
				}
				var byteArray = new Uint8Array(byteNumbers);
				return blob = new Blob([byteArray], {type: mimeString});
			}

		}
})();