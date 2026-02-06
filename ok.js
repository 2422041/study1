const express = require('express');
const https = require('https');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();

// CORSの設定
app.use(cors({
    origin: process.env.ALLOWED_ORIGIN || '*', // 許可されたオリジンを設定（開発中は'*'も可能）
}));

// HTTPS用の証明書を設定（必要であれば）
const options = {
    key: fs.readFileSync('ssl/key.pem'),
    cert: fs.readFileSync('ssl/cert.pem')
};

// 公開フォルダーの設定
app.use(express.static(path.join(__dirname, 'public')));

// ルートにアクセスされたときにindex.htmlを返す
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// HTTPSサーバーを3001ポートで起動
const server = https.createServer(options, app).listen(3001, () => {
    console.log('HTTPS listening on port 3001...');
});

// エラーハンドリング
server.on('error', (error) => {
    console.error('エラーが発生しました:', error);
});