(function(){
    var config = {
        logging:{
          http: true
        },
        API:{
          baseUrl: 'http://52.11.63.46:14050/apiv1/',
          baseUrlAssets: 'http://52.11.63.46:14050/',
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
