import { executeCrawl } from '../@modules/tossMini';

interface RequestParams {
    startAt: string; // yyyy-MM-dd 
    endAt: string; // yyyy-MM-dd
}

interface ResponseResult {
    success: boolean;
    data: TossMini.AdGroupItem[];
    error?: string;
}

interface VariableBundle extends RequestParams {
    startAt: string;
    endAt: string;
    result: TossMini.AdGroupItem[];
}

export = __api({ version: '1.0.0' }).post<RequestParams, ResponseResult>((req, res) => {
    return checkAndGetParameters(req.body)
        .then(_executeCrawl)
        .then(_returnResult)
        .catch(_handleError);
});

const checkAndGetParameters = (params: RequestParams): Promise<VariableBundle> => {
    return Promise.resolve().then(() => {
        __apiParams.verify(params.startAt, { message: 'startAt', type: __type.isString, require: true, compare: (src: string) => src.match(/^\d{4}-\d{2}-\d{2}$/) !== null });
        __apiParams.verify(params.endAt, { message: 'endAt', type: __type.isString, require: true, compare: (src: string) => src.match(/^\d{4}-\d{2}-\d{2}$/) !== null });

        return {
            ...params,
            result: [],
        } as VariableBundle;
    });
};

const _executeCrawl = async (vb: VariableBundle): Promise<VariableBundle> => {
    __logging.info(`[API] 크롤링 요청: ${vb.startAt} ~ ${vb.endAt}`);
    vb.result = await executeCrawl(vb.startAt, vb.endAt);
    return vb;
};

const _returnResult = (vb: VariableBundle): Promise<ResponseResult> => {
    return Promise.resolve({
        success: true,
        data: vb.result,
    });
};

const _handleError = (error: Error): Promise<ResponseResult> => {
    __logging.error(`[API] 크롤링 실패: ${error.message}`);
    return Promise.resolve({
        success: false,
        data: [],
        error: error.message,
    });
};
