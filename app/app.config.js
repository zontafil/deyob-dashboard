(function(){
    var config = {
        logging:{
          http: true
        },
        API:{
          baseUrl: 'http://localhost:14050/apiv1/',
          baseUrlAssets: 'http://localhost:14050/apiv1/store/',
          // baseUrl: 'http://52.25.62.75:14050/apiv1/',
          // baseUrlAssets: 'http://52.25.62.75:14050/apiv1/store/',
          // baseUrl: 'http://api.deyob.com/apiv1/',
          // baseUrlAssets: 'http://api.deyob.com/apiv1/store/',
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
        },
        campaignTypes:[
          {
            type: 1,
            typeName: 'lotteria'
          },
          {
            type: 3,
            typeName: 'raccolta punti'
          },
          {
            type: 4,
            typeName: 'acquisto prodotti'
          },
          {
            type: 2,
            typeName: 'instant win'
          },
        ]
    }

    angular
        .module('app')
        .constant('config',config)
        .config(['$locationProvider', function($location) {
          $location.hashPrefix('!');
        }]);
})();
