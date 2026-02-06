const express = require('express');
const https = require('https');
const bodyParser = require('body-parser');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();

const options = {
    key: fs.readFileSync('ssl/key.pem'),
    cert: fs.readFileSync('ssl/cert.pem')
};

app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.json());

app.post('/processText', (req, res) => {
    const inputText = req.body.text;

    const pythonProcess = spawn('python', ['gpt.py', inputText]);
    
    pythonProcess.stdout.on('data', (data) => {
        res.send(data.toString().trim());
    });

    pythonProcess.stderr.on('data', (data) => {
        console.error(`stderr: ${data}`);
    });

    pythonProcess.on('close', (code) => {
        if (code !== 0) {
            res.status(500).send('Error processing request');
        }
    });
});

https.createServer(options, app).listen(3002, () =>
    console.log('HTTPS listening on 3002...')
);