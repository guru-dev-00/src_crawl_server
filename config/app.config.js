module.exports = {
    name: 'crawl-server',
    version: '1.0.0',
    port: 9000,
    apiRoot: '/build/controllers',
    appSettings: {
        host: 'http://localhost:8080',
        endpoints: {
            tcAdmin: 'https://admin-dev.treasurecomics.com',
            port: 443,
        },
    },
    logging: {
        level: 'info',
    },
};
