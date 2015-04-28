(function(){
    var config = {
        logging:{
          http: true
        },
        API:{
          baseUrl: 'http://localhost:1337/apiv1/',
          baseUrlAssets: 'http://localhost:1337/',
          idAttribute: 'id',
        },
        lang:{
          langs: ['it','en','de','fr'],
          defaultLang: 'it'
        },
        url:{
          prefix: '/#!'
        },
        theme:{
          asideColor: 'bg-black'
        },
        aside:{
          folded: false
        }
    }

    angular
        .module('app')
        .constant('config',config)
        .config(['$locationProvider', function($location) {
          $location.hashPrefix('!');
        }]);
})();
