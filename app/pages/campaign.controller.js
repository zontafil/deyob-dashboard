(function(){
	angular
		.module('app')
		.controller('Campaign',Campaign);

		Campaign.$inject = ['$scope','$routeParams','$location', 'campaignModel', 'userModel', 'Upload', 'config'];

		function Campaign($scope,$routeParams,$location, campaignModel, userModel, Upload, config){
			initialize();

			$scope.baseUrlAssets = config.API.baseUrlAssets;
			$scope.myImage='';
			$scope.myCroppedImage='';
			$scope.imageEdited = false;
			$scope.dtStart = new Date();
			$scope.dtStop = new Date();
			$scope.campaign = {};
			$scope.save = save;
			$scope.campaignTypes = config.campaignTypes;
			$scope.format = 'dd.MM.yyyy';
			$scope.openDateStart = openDateStart;
			$scope.openDateStop = openDateStop;
			$scope.dateOptions = {
			  formatYear: 'yy',
			  startingDay: 1,
			  class: 'datepicker'
			};

			function openDateStart($event) {
			  $event.preventDefault();
			  $event.stopPropagation();

			  $scope.openedStart = true;
			};
			function openDateStop($event) {
			  $event.preventDefault();
			  $event.stopPropagation();

			  $scope.openedStop = true;
			};



			function save(){
				var id;

				//rebuild typeName
				config.campaignTypes.forEach(function(type){
					if (type.type==$scope.campaign.type) $scope.campaign.typeName = type.typeName;
				})


				if ((id=$routeParams.id)!='new'){
					campaignModel.save($scope.campaign)
					.then(postSave);
				}
				else{
					campaignModel.create($scope.campaign)
					.then(function(campaign){
						$scope.campaign = campaign;
						postSave();
					})					
				}
			}

			function postSave(){
				//upload image
				if  (($scope.imageEdited) && (!!$scope.myCroppedImage)){
                	var blob = dataURItoBlob($scope.myCroppedImage)
                    Upload.upload({
                      url: config.API.baseUrl+'campaign/'+$scope.campaign.id+'/image', // upload.php script, node.js route, or servlet url
                      method: 'POST',
                      headers: {'Authorization': 'bearer '+localStorage.getItem("token")}, // only for html5
                      file: blob, // single file or a list of files. list is only for html5,
                    }).success(function(data, status, headers, config) {
                        if (status==200){
                        	$scope.campaign.image = data;
				        }
				        $location.path('/campaigns');
                    });
				}
				else $location.path('/campaigns');
			}

			function handleFileSelect(evt) {

			  var file=evt.currentTarget.files[0];
			  var reader = new FileReader();
			  reader.onload = function (evt) {
			    $scope.$apply(function($scope){
			    	$scope.imageEdited = true;
			      $scope.myImage=evt.target.result;
			    });
			  };
			  console.log($scope.myImage)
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

			function initialize(){
				var id;
				if ((id=$routeParams.id)!='new'){
					//fetch campaign
					campaignModel.find(id);
					campaignModel.bindOne($scope,'campaign',id);
				}

				userModel.ejectAll();
				userModel.findAll({role:'brand'});
				userModel.bindAll($scope,'brands');

				angular.element(document.querySelector('#fileInput')).on('change',handleFileSelect);

			}
		}
})();

	