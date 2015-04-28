(function(){
    angular
        .module('app')
        .factory('campaignTypeModel',campaignTypeModel);

        campaignTypeModel.$inject = ['DS'];

        function campaignTypeModel(DS){

            return DS.defineResource({
                name: 'campaignType'
            });
        }
})();