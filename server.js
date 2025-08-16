require('dotenv').config();
const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const { Groq } = require('groq-sdk');
const nodemailer = require('nodemailer');

const app = express();
const port = process.env.PORT || 3000;
const upload = multer({ dest: 'uploads/' });

app.use(express.static('public'));
app.use(express.json());

// Initialize Groq client
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Email transporter (configure for Gmail or other SMTP)
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

// API to generate summary
app.post('/api/generate', upload.single('transcript'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }
        const transcriptPath = path.join(__dirname, req.file.path);
        const transcript = fs.readFileSync(transcriptPath, 'utf-8');
        fs.unlinkSync(transcriptPath); // Clean up file

        const prompt = req.body.prompt || 'Summarize the meeting notes.';

        const completion = await groq.chat.completions.create({
            messages: [
                { role: 'system', content: `You are an AI summarizer. Follow this instruction: ${prompt}` },
                { role: 'user', content: transcript },
            ],
            model: 'llama3-70b-8192',
            temperature: 0.7,
            max_tokens: 1024,
        });

        const summary = completion.choices[0].message.content;
        res.json({ summary });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to generate summary' });
    }
});

// API to send email
app.post('/api/send', async (req, res) => {
    try {
        const { summary, recipients } = req.body;
        if (!summary || !recipients) {
            return res.status(400).json({ error: 'Missing summary or recipients' });
        }

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: recipients, // Comma-separated string
            subject: 'Meeting Summary',
            text: summary,
        };

        await transporter.sendMail(mailOptions);
        res.json({ message: 'Email sent successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to send email' });
    }
});

app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});