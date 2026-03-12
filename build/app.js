"use strict";
const guru_server_1 = require("guru-server");
var core;
(function (core) {
    class app {
        constructor() {
            this.getServer = () => {
                return this.guruServer.getServer();
            };
            this.guruServer = new guru_server_1.default();
            this.guruServer.run();
            require('./@global/errors');
            require('./@modules/tossMini');
        }
    }
    core.app = app;
})(core || (core = {}));
module.exports = new core.app();
//# sourceMappingURL=app.js.map