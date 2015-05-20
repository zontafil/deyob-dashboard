(function(){
	angular
		.module('app')
		.controller('CodesBulk',CodesBulk);

		CodesBulk.$inject = ['$scope','$http', 'codeModel', 'campaignModel','userModel', 'config','security', 'Upload', 'logService'];

		function CodesBulk($scope,$http, codeModel, campaignModel,userModel, config, security, Upload, logService){

			$scope.doBulk = doBulk;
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
			$scope.actionType = '';
			$scope.codeParams = {};
			$scope.formSubmitted = false;
			$scope.actionCroppedImage = '';
			$scope.imageEdited = false;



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

				angular.element(document.querySelector('#fileInput')).on('change',handleFileSelect);
			}

			function doBulk(valid){
				$scope.formSubmitted = true;
				if (valid){
					var codeParams = $scope.codeParams;
					var actionType = $scope.actionType;
					var recordsToUpdate = $scope.codeParams.idEnd - $scope.codeParams.idBegin +1;
					if ((!!codeParams.campaign) || (!!codeParams.brand) || (!!actionType)){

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

						Upload.upload(uploadConfig)
						.success(function(data,status){
							if (status==200) $scope.alert = {type:'success',text:data.records+' codici aggiornati con successo'};
							else $scope.alert = {type:'warning',text:data.records+' di '+recordsToUpdate+' aggiornati con successo'};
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
						var embedLink = '//www.youtube.com/embed/'+videoId;
						var thumb = 'http://img.youtube.com/vi/'+videoId+'/mqdefault.jpg';
						return '<iframe dimension-from-context dimension-config="{{dimensionConfig}}" ng-src="{{video.embedLink}}" frameborder="0" allowfullscreen></iframe>';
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