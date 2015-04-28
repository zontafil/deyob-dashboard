(function(){
  angular
    .module('app')
    .config(function ($routeProvider) {
      $routeProvider
        .when('/dashboard', {
          templateUrl: 'pages/dashboard.html',
          controller: 'Dashboard',
        })
        .when('/brands/:id', {
          templateUrl: 'pages/brand.html',
          controller: 'Brand',
        })
        .when('/brands', {
          templateUrl: 'pages/brands.html',
          controller: 'Brands',
        })
        .when('/campaigns/:id', {
          templateUrl: 'pages/campaign.html',
          controller: 'Campaign',
        })
        .when('/campaigns', {
          templateUrl: 'pages/campaigns.html',
          controller: 'Campaigns',
        })
        .when('/codes/bulk', {
          templateUrl: 'pages/codesBulk.html',
          controller: 'CodesBulk',
        })
        .when('/codes', {
          templateUrl: 'pages/codes.html',
          controller: 'Codes',
        })
        .otherwise({
          redirectTo: '/dashboard'
        });
    });  
})();
