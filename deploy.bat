@echo off
cd /d D:\wwwroot\BouskouraMarket
git pull origin main
npm install
pm2 restart bouskoura-market