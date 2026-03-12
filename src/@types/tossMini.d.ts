declare namespace TossMini {
    /** 토스 API 일별 리포트 (내부) */
    export interface DailyReport {
        date: string;
        groupCount: number;
        impression: number;
        ecpm: number;
        estimatedEarning: number;
        impressionPerUser: number;
    }

    /** 토스 API 광고 그룹 (내부) */
    export interface PlacementGroup {
        groupId: string;
        name: string;
        categoryId: number;
        adFormat: string;
        displayName: string;
        state: string;
        report?: {
            summary: {
                totalGroupCount: number;
                totalImpression: number;
                ecpm: number;
                totalEstimatedEarning: number;
            };
            dailyReports: DailyReport[];
        };
        [key: string]: any;
    }

    /** 토스 API 응답 */
    export interface TossApiResponse {
        resultType: 'SUCCESS' | 'FAIL';
        success?: PlacementGroup[];
        error?: any;
    }

    /** 일별 리포트 응답 아이템 */
    export interface DailyReportItem {
        date: string;
        impression: number;
        ecpm: number;
        estimatedEarning: number;
    }

    /** 광고 그룹별 응답 아이템 */
    export interface AdGroupItem {
        adKey: string;
        dailyReports: DailyReportItem[];
    }
}