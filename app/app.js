'use strict';

/**
 * @ngdoc overview
 * @name caseificioSanRoccoApp
 * @description
 * # caseificioSanRoccoApp
 *
 * Main module of the application.
 */
angular
  .module('caseificioSanRoccoApp', [
    'ngAnimate',
    'ngCookies',
    'ngResource',
    'ngRoute',
    'ngSanitize',
    'ngTouch'
  ])
  .config(function ($routeProvider) {
    $routeProvider
      .when('/', {
        templateUrl: 'views/main.html',
        controller: 'MainCtrl'
      })
      .when('/about', {
        templateUrl: 'views/about.html',
        controller: 'AboutCtrl'
      })
      .otherwise({
        redirectTo: '/'
      });
  });
