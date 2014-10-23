// (function(){
  angular
    .module('caseificioSanRoccoApp')
    .config(function ($routeProvider) {
      $routeProvider
        .when('/', {
          templateUrl: 'pages/main.html',
          controller: 'Main',
          controllerAs: 'main'
        })
        .otherwise({
          redirectTo: '/'
        });
    });  
// })()
