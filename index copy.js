const express = require('express');
const https = require('https');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const dotenv = require('dotenv');

// 環境変数の読み込み。実行時に設定した場合でも利用できる。
dotenv.config();

const app = express();
app.use(express.json());

// CORS設定を直接オリジンを指定
// app.use(cors({
//     origin: 'https://localhost:3001', // 開発用オリジンを指定
// }));

const options = {
    key: fs.readFileSync('ssl/key.pem'),
    cert: fs.readFileSync('ssl/cert.pem')
};

// 静的ファイルを提供
app.use(express.static(path.join(__dirname, 'public')));

// リクエストオリジンをログに出力
app.use((req, res, next) => {
    console.log('Request from origin:', req.headers.origin);
    next();
});

// テキスト評価を行うエンドポイント
app.post('/evaluate-text', async (req, res) => {
    const { text } = req.body;

    const prompt = `この文章に「窓」という言葉が含まれていますか？ テキスト: "${text}"`;
    
    try {
        const { default: fetch } = await import('node-fetch');

        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`, // APIキーを環境変数から取得
            },
            body: JSON.stringify({
                model: 'gpt-4',
                messages: [{ role: 'user', content: prompt }],
            }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            console.error('OpenAI APIエラー:', errorData); // エラーメッセージをログに出力
            return res.status(500).json({ error: errorData.error.message });
        }

        const data = await response.json();
        const content = data.choices[0].message.content;

        // 「窓」を含む場合は3DモデルのURLを返す
        console.log(content)
        const includesWindow = content.includes('はい');

        if (includesWindow) {
            res.json({ modelUrl: '3D/window 2/scene.gltf' }); // モデルのURL
        } else {
            res.json({ message: 'この文章には「窓」という言葉が含まれていません。' });
        }
    } catch (error) {
        console.error('APIエラー:', error); // サーバーエラーをログに出力
        res.status(500).json({ error: '評価中にエラーが発生しました' });
    }
});

// サーバーを起動
const server = https.createServer(options, app).listen(3001, () => {
    console.log('HTTPS listening on 3001...');
});