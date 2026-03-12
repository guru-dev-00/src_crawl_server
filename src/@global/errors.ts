const errors = {
    crawl: {
        err_login_timeout: __defineError({
            status: 499,
            code: 'err_login_timeout',
            message: '로그인 시간 초과 - 토스 앱 푸시 인증 필요',
        }),
        err_session_expired: __defineError({
            status: 499,
            code: 'err_session_expired',
            message: '세션 만료 - 재로그인 필요',
        }),
        err_toss_api_fail: __defineError({
            status: 499,
            code: 'err_toss_api_fail',
            message: '토스 API 응답 실패',
        }),
        err_crawl_fail: __defineError({
            status: 499,
            code: 'err_crawl_fail',
            message: '크롤링 실패',
        }),
    },
};

__errors.set(errors);

type Types<T> = T;
declare namespace guru {
    export interface errors extends Types<typeof errors> {}
}
