"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.executeCrawl = executeCrawl;
const playwright_1 = require("playwright");
const fs = require("fs");
const LOGIN_URL = 'https://business.toss.im/account/sign-in';
const EMAIL = 'theendd@gurucompany.co.kr';
const PASSWORD_BASE64 = 'a3JpYWdzNDE5ISE=';
const PASSWORD = Buffer.from(PASSWORD_BASE64, 'base64').toString('utf-8');
const SESSION_FILE = './browser-session.json';
async function login(context) {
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
    }
    catch (_a) {
        await page.screenshot({ path: 'debug_login_fail.png' });
        throw new Error('이메일 입력 필드를 찾을 수 없습니다');
    }
    try {
        await page.fill('input[placeholder="Email"]', EMAIL, { timeout: 3000 });
    }
    catch (_b) {
        try {
            await page.getByRole('textbox', { name: '이메일' }).fill(EMAIL, { timeout: 3000 });
        }
        catch (_c) {
            await page.fill('input[type="email"], input[name="email"]', EMAIL, { timeout: 3000 });
        }
    }
    try {
        await page.fill('input[placeholder="Password"]', PASSWORD, { timeout: 3000 });
    }
    catch (_d) {
        try {
            await page.getByLabel('비밀번호').fill(PASSWORD, { timeout: 3000 });
        }
        catch (_e) {
            await page.fill('input[type="password"]', PASSWORD, { timeout: 3000 });
        }
    }
    try {
        await page.click('button[type="submit"]', { timeout: 3000 });
    }
    catch (_f) {
        await page.getByRole('button', { name: '로그인' }).click({ timeout: 3000 });
    }
    __logging.info('[LOGIN] 토스 앱 푸시 인증 대기 중... (최대 120초)');
    try {
        await page.waitForURL('https://business.toss.im/dashboard/home', { timeout: 120000 });
        await page.waitForLoadState('networkidle');
    }
    catch (_g) {
        throw new __errors.crawl.err_login_timeout();
    }
    __logging.info(`[LOGIN] 로그인 완료 - 현재 URL: ${page.url()}`);
}
async function crawlData(context, startDate, endDate) {
    var _a;
    const pages = context.pages();
    const page = pages.length > 0 ? pages[0] : await context.newPage();
    const CONSOLE_URL = 'https://apps-in-toss.toss.im/console/workspaces/27/mini-app/9485/in-app-ads-v2';
    await page.goto(CONSOLE_URL, { waitUntil: 'networkidle' });
    if (page.url().includes('sign-in')) {
        throw new __errors.crawl.err_session_expired();
    }
    const TARGET_URL = `https://apps-in-toss.toss.im/console/api-public/v3/appsintossconsole/workspaces/27/mini-app/9485/in-app-ads-v2/placement-groups?includeReport=true&reportStartDate=${startDate}&reportEndDate=${endDate}`;
    const response = await context.request.get(TARGET_URL);
    const content = await response.text();
    const data = JSON.parse(content);
    if (data.resultType !== 'SUCCESS' || !data.success) {
        throw new __errors.crawl.err_toss_api_fail();
    }
    const results = [];
    for (const group of data.success) {
        const dailyReports = (_a = group.report) === null || _a === void 0 ? void 0 : _a.dailyReports;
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
async function executeCrawl(startDate, endDate) {
    let browser;
    try {
        let contextOptions = {};
        if (fs.existsSync(SESSION_FILE)) {
            contextOptions = { storageState: SESSION_FILE };
        }
        browser = await playwright_1.chromium.launch({ headless: true });
        const context = await browser.newContext(contextOptions);
        await login(context);
        await context.storageState({ path: SESSION_FILE });
        return await crawlData(context, startDate, endDate);
    }
    finally {
        if (browser) {
            await browser.close();
        }
    }
}
//# sourceMappingURL=tossMini.js.map