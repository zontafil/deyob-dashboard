(function(){
    angular
        .module('app')
        .factory('brandModel',BrandModel);

        BrandModel.$inject = ['DS'];

        function BrandModel(DS){

            return DS.defineResource({
                name: 'brand'
            });
        }
})();