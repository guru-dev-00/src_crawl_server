import _guruServer from 'guru-server';

namespace core {
    export class app {
        private guruServer: _guruServer;
        constructor() {
            this.guruServer = new _guruServer();
            this.guruServer.run();

            require('./@global/errors');
            require('./@modules/tossMini');
        }

        public getServer = (): any => {
            return this.guruServer.getServer();
        };
    }
}
export = new core.app();
