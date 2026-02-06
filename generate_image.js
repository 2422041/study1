const express = require('express');
const https = require('https');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config(); // 環境変数の読み込み

const app = express();
app.use(express.json());
app.use(cors({
    origin: process.env.ALLOWED_ORIGIN || 'https://your-allowed-origin.com', // 環境変数からオリジンを取得
}));

const options = {
    key: fs.readFileSync('ssl/key.pem'),
    cert: fs.readFileSync('ssl/cert.pem')
};

app.use(express.static(path.join(__dirname, 'public')));

const pythonPath = path.join(__dirname, '.venv', 'bin', 'python'); // macOS/Linux
const pythonNounsScript = path.join(__dirname, 'extract_nouns.py'); // 名詞抽出スクリプト

const executePythonScript = (scriptPath, args, res, callback) => {
    const pythonProcess = spawn(pythonPath, [scriptPath, ...args], {
        env: { ...process.env } // 環境変数を渡す
    });

    pythonProcess.stdout.on('data', (data) => {
        callback(data.toString());
    });

    pythonProcess.stderr.on('data', (data) => {
        console.error('Pythonエラー:', data.toString());
        res.status(500).json({ error: 'Pythonエラーが発生しました' });
    });
    
    pythonProcess.on('exit', (code) => {
        if (code !== 0) {
            console.error(`Pythonプロセスがエラーコード ${code} で終了しました。`);
            res.status(500).json({ error: 'Pythonプロセスが異常終了しました' });
        }
    });
};

app.post('/determine-color', async (req, res) => {
    const { text } = req.body;

    // バリデーション
    if (!text || typeof text !== 'string') {
        return res.status(400).json({ error: '有効なテキストを提供してください' });
    }

    // GPT APIに色を特定させるためのプロンプトを準備
    const prompt = `この文章から色を決定してください: "${text}"`;

    try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
            },
            body: JSON.stringify({
                model: 'gpt-4o-mini',
                messages: [{ role: 'user', content: prompt }],
                max_tokens: 10 // 色名を取得するためのトークンサイズ
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            return res.status(500).json({ error: errorData.error.message });
        }

        const data = await response.json();
        const color = data.choices[0].message.content.trim(); // 色名を取得

        res.json({ color }); // クライアントに色名を返す

    } catch (error) {
        console.error('APIエラー:', error);
        res.status(500).json({ error: '色決定に失敗しました' });
    }
});

const server = https.createServer(options, app).listen(3002, () => {
    console.log('HTTPS listening on 3002...');
});