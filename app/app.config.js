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
            typeName: 'Estrazione'
          },
          {
            type: 3,
            typeName: 'Raccolta Punti'
          },
          {
            type: 4,
            typeName: 'Carta Fedeltà'
          },
          {
            type: 2,
            typeName: 'Instant Win'
          },
          {
            type: 5,
            typeName: 'Virale'
          },
        ],
        viralTypes:[
          {
            value: 1,
            name: "Mother Code"
          },
          {
            value: 2,
            name: "Spot Code"
          }
        ],
        actionTypes:[
          {
            name: "Youtube link",
            value: 1
          },
          {
            name: "Testo e immagine",
            value: 2
          },
          {
            name: "Nessuna",
            value: 0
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
