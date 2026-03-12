"use strict";
const tossMini_1 = require("../@modules/tossMini");
const checkAndGetParameters = (params) => {
    return Promise.resolve().then(() => {
        __apiParams.verify(params.startAt, { message: 'startAt', type: __type.isString, require: true, compare: (src) => src.match(/^\d{4}-\d{2}-\d{2}$/) !== null });
        __apiParams.verify(params.endAt, { message: 'endAt', type: __type.isString, require: true, compare: (src) => src.match(/^\d{4}-\d{2}-\d{2}$/) !== null });
        return Object.assign(Object.assign({}, params), { result: [] });
    });
};
const _executeCrawl = async (vb) => {
    __logging.info(`[API] 크롤링 요청: ${vb.startAt} ~ ${vb.endAt}`);
    vb.result = await (0, tossMini_1.executeCrawl)(vb.startAt, vb.endAt);
    return vb;
};
const _returnResult = (vb) => {
    return Promise.resolve({
        success: true,
        data: vb.result,
    });
};
const _handleError = (error) => {
    __logging.error(`[API] 크롤링 실패: ${error.message}`);
    return Promise.resolve({
        success: false,
        data: [],
        error: error.message,
    });
};
module.exports = __api({ version: '1.0.0' }).post((req, res) => {
    return checkAndGetParameters(req.body)
        .then(_executeCrawl)
        .then(_returnResult)
        .catch(_handleError);
});
//# sourceMappingURL=post.1.0.0.js.map