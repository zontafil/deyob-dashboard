(function(){
    angular
        .module('app')
        .factory('campaignModel',campaignModel);

        campaignModel.$inject = ['DS'];

        function campaignModel(DS){

            return DS.defineResource({
                name: 'campaign',
                // hasMany:{
                //     awards:{
                //         localField: 'awards',
                //     }
                // }

            });
        }
})();