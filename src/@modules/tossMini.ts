import { chromium, BrowserContext } from 'playwright';
import * as fs from 'fs';

// ============================================
// 상수
// ============================================

const LOGIN_URL = 'https://business.toss.im/account/sign-in';
const EMAIL = 'theendd@gurucompany.co.kr';
const PASSWORD_BASE64 = 'a3JpYWdzNDE5ISE=';
const PASSWORD = Buffer.from(PASSWORD_BASE64, 'base64').toString('utf-8');
const SESSION_FILE = './browser-session.json';

// ============================================
// 로그인 로직
// ============================================

async function login(context: BrowserContext): Promise<void> {
    const pages = context.pages();
    const page = pages.length > 0 ? pages[0] : await context.newPage();

    __logging.info(`[LOGIN] 로그인 페이지로 이동: ${LOGIN_URL}`);
    await page.goto(LOGIN_URL, { waitUntil: 'networkidle' });
    await page.waitForLoadState('domcontentloaded');

    __logging.info(`[LOGIN] 현재 URL: ${page.url()}`);

    if (!page.url().includes('sign-in')) {
        __logging.info('[LOGIN] 이미 로그인되어 있습니다 (세션 유효)');
        return;
    }

    __logging.info('[LOGIN] 로그인 필요 - 자격 증명 입력 중...');

    try {
        await page.waitForSelector('input', { timeout: 30000 });
    } catch {
        await page.screenshot({ path: 'debug_login_fail.png' });
        throw new Error('이메일 입력 필드를 찾을 수 없습니다');
    }

    // 이메일 입력
    try {
        await page.fill('input[placeholder="Email"]', EMAIL, { timeout: 3000 });
    } catch {
        try {
            await page.getByRole('textbox', { name: '이메일' }).fill(EMAIL, { timeout: 3000 });
        } catch {
            await page.fill('input[type="email"], input[name="email"]', EMAIL, { timeout: 3000 });
        }
    }

    // 비밀번호 입력
    try {
        await page.fill('input[placeholder="Password"]', PASSWORD, { timeout: 3000 });
    } catch {
        try {
            await page.getByLabel('비밀번호').fill(PASSWORD, { timeout: 3000 });
        } catch {
            await page.fill('input[type="password"]', PASSWORD, { timeout: 3000 });
        }
    }

    // 로그인 버튼 클릭
    try {
        await page.click('button[type="submit"]', { timeout: 3000 });
    } catch {
        await page.getByRole('button', { name: '로그인' }).click({ timeout: 3000 });
    }

    __logging.info('[LOGIN] 토스 앱 푸시 인증 대기 중... (최대 120초)');

    try {
        // 푸시 인증 완료 후 대시보드 페이지에 도달할 때까지 대기
        await page.waitForURL('https://business.toss.im/dashboard/home', { timeout: 120000 });
        await page.waitForLoadState('networkidle');
    } catch {
        throw new __errors.crawl.err_login_timeout();
    }

    __logging.info(`[LOGIN] 로그인 완료 - 현재 URL: ${page.url()}`);
}

// ============================================
// 크롤링 로직
// ============================================

async function crawlData(
    context: BrowserContext,
    startDate: string,
    endDate: string
): Promise<TossMini.AdGroupItem[]> {
    const pages = context.pages();
    const page = pages.length > 0 ? pages[0] : await context.newPage();

    // 먼저 콘솔 페이지에 접속하여 세션 활성화
    const CONSOLE_URL = 'https://apps-in-toss.toss.im/console/workspaces/27/mini-app/9485/in-app-ads-v2';
    await page.goto(CONSOLE_URL, { waitUntil: 'networkidle' });

    if (page.url().includes('sign-in')) {
        throw new __errors.crawl.err_session_expired();
    }

    const TARGET_URL = `https://apps-in-toss.toss.im/console/api-public/v3/appsintossconsole/workspaces/27/mini-app/9485/in-app-ads-v2/placement-groups?includeReport=true&reportStartDate=${startDate}&reportEndDate=${endDate}`;

    const response = await context.request.get(TARGET_URL);
    const content = await response.text();
    const data: TossMini.TossApiResponse = JSON.parse(content);

    if (data.resultType !== 'SUCCESS' || !data.success) {
        throw new __errors.crawl.err_toss_api_fail();
    }

    const results: TossMini.AdGroupItem[] = [];

    for (const group of data.success) {
        const dailyReports = group.report?.dailyReports;

        if (!dailyReports || dailyReports.length === 0) {
            continue;
        }

        const filteredReports = dailyReports.filter((report) => {
            return report.date >= startDate && report.date <= endDate;
        });

        if (filteredReports.length === 0) {
            continue;
        }

        results.push({
            adKey: group.groupId,
            dailyReports: filteredReports.map((report) => ({
                date: report.date,
                impression: report.impression,
                ecpm: report.ecpm,
                estimatedEarning: report.estimatedEarning,
            })),
        });
    }

    return results;
}

// ============================================
// 메인 크롤링 함수 (export)
// ============================================

export async function executeCrawl(startDate: string, endDate: string): Promise<TossMini.AdGroupItem[]> {
    let browser;

    try {
        let contextOptions = {};
        if (fs.existsSync(SESSION_FILE)) {
            contextOptions = { storageState: SESSION_FILE };
        }

        browser = await chromium.launch({ headless: true });
        const context = await browser.newContext(contextOptions);

        await login(context);

        await context.storageState({ path: SESSION_FILE });

        return await crawlData(context, startDate, endDate);
    } finally {
        if (browser) {
            await browser.close();
        }
    }
}
