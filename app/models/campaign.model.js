(function(){
    angular
        .module('app')
        .factory('campaignModel',campaignModel);

        campaignModel.$inject = ['DS'];

        function campaignModel(DS){

            return DS.defineResource({
                name: 'campaign',
                belongsTo:{
                    campaignType:{
                        localField: 'typeObj',
                        localKey: 'type',
                    }
                },
            });
        }
})();