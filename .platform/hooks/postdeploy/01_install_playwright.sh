#!/bin/bash
set -e

echo "=========================================="
echo "Playwright 브라우저 설치 확인"
echo "=========================================="

cd /var/app/current

# Playwright 브라우저 설치 확인 및 설치
if ! [ -d "/root/.cache/ms-playwright/chromium" ]; then
    echo "Playwright 브라우저 설치 중..."
    npx playwright install chromium --with-deps || echo "Playwright 설치 실패 (수동 설치 필요)"
else
    echo "Playwright 브라우저 이미 설치됨"
fi

echo "Playwright 설치 완료"
