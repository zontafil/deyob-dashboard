(function(){
	angular
		.module('app')
		.controller('News',News);

		News.$inject = ['$scope','config', 'newsModel','logService','lodash','newsModel','imagenewsModel','Upload'];

		function News($scope,config, newsModel,logService,_,newsModel,imagenewsModel,Upload){

			$scope.showDetail = false;
			$scope.isNew = false;
			$scope.addNews = addNews;
			$scope.cancel = cancel;
			$scope.save = save;
			$scope.newsDetailObj = {};
			$scope.logService = logService;
			$scope.selectNews = selectNews;
			$scope.deleteNews = deleteNews;
			$scope.addImage = addImage;
			$scope.deleteImage = deleteImage;
			$scope.myCroppedImage = '';
			$scope.config = config;


			initialize();

			function initialize(){
				newsModel.findAll();
				newsModel.bindAll($scope,'newsList');

				addNews();

				angular.element(document.querySelector('#fileInput')).on('change',handleFileSelect);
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

			function save(valid){
				$scope.formSubmitted = true;
				if (valid){
					if (!$scope.newsDetailObj.id){
						//create new news
						newsModel.create($scope.newsDetailObj)
						.then(function(news){
							selectNews(news)
							$scope.alert = {type:"success",text:"Notizia salvata con successo"};
						});
					}
					else{
						//update
						var news = angular.copy($scope.newsDetailObj);
						delete news.images;
						newsModel.update(news.id,news)
						.then(function(news){
							$scope.alert = {type:"success",text:"Notizia salvata con successo"};
						})
					}
				}
			}
			function addNews(){
				$scope.showDetail = true;
				$scope.formSubmitted = false;
				$scope.isNew = true;
				$scope.newsDetailObj = {
					title: '',
					description:'',
					html: ''
				}
			}
			function cancel(){
				if ($scope.isNew) $scope.newsDetailObj = {};
				else{
					var newsListObj = _.indexBy($scope.newsList,'id');
					$scope.newsDetailObj = angular.copy(newsListObj[$scope.newsDetailObj.id]);
				}
				return false;
			}
			function selectNews(news){
				if (!!news){
					$scope.isNew = false;
					$scope.newsDetailObj = angular.copy(news);
					$scope.showDetail = true;
					$scope.imageEdited = false;
					delete $scope.myImage 
				}
			}
			function deleteNews(){
				if (!!$scope.newsDetailObj.id){
					newsModel.destroy($scope.newsDetailObj.id)
					.then(function(){
						$scope.alert = {type:"success",text:"Notizia eliminata con successo"};
						$scope.newsDetailObj = {};
						$scope.showDetail = false;
					})
				}
			}
			function deleteImage(image){
				if (!!image){
					var id = image.id;
					imagenewsModel.inject(image);
					imagenewsModel.destroy(id)
					.then(function(){
						$scope.newsDetailObj.images.forEach(function(img,i){
							if (img.id==id) $scope.newsDetailObj.images.splice(i,1);
						})
						var news = newsModel.get($scope.newsDetailObj.id);
						if (!!news) news.images.forEach(function(img,i){
							if (img.id==id) news.images.splice(i,1);
						})
						$scope.alert = {type:"success",text:"Immagine eliminata con successo"};
					})
				}
			}
	        function dataURItoBlob(dataURI, callback) {
			    var byteCharacters = atob(dataURI.split(',')[1]);
			    var mimeString = dataURI.split(',')[0].split(':')[1].split(';')[0]
			    var byteNumbers = new Array(byteCharacters.length);
				for (var i = 0; i < byteCharacters.length; i++) {
				    byteNumbers[i] = byteCharacters.charCodeAt(i);
				}
				var byteArray = new Uint8Array(byteNumbers);
				return new Blob([byteArray], {type: mimeString});
			}
			function addImage(){
				if (!!$scope.myCroppedImage){
                	var blob = dataURItoBlob($scope.myCroppedImage)
                    Upload.upload({
                      url: config.API.baseUrl+'imagenews', // upload.php script, node.js route, or servlet url
                      method: 'POST',
                      headers: {'Authorization': 'bearer '+localStorage.getItem("token")}, // only for html5
                      file: blob, // single file or a list of files. list is only for html5,
                      fields:{
                      	news: $scope.newsDetailObj.id
                      }
                    }).success(function(data, status, headers, config) {
                        if ((status==200) || (status==201)) {
                        	$scope.newsDetailObj.images.push(data);
                        	var news = newsModel.get($scope.newsDetailObj.id);
                        	if (!!news) news.images.push(data);
                        	$scope.alert = {type:"success",text:"Immagine aggiunta con successo"};
				        }
                    });
				}
			}
		};
})();