import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes
  app.post('/api/send-nudge', async (req, res) => {
    const { to, message, behaviorTitle, behaviorThumbnail, behaviorUrl } = req.body;

    if (!to || !message) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    try {
      // Create a transporter using SMTP
      // Note: If credentials are missing, we should fail gracefully but this is a demo.
      // In production, you'd use a real service or a checked config.
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_PORT === '465',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      const mailOptions = {
        from: process.env.SMTP_FROM || '"Gentle Nudge" <nudge@gentlenudge.app>',
        to,
        subject: `A gentle nudge regarding: ${behaviorTitle}`,
        text: `${message}\n\nThis message was sent anonymously via Gentle Nudge. We promote a culture of respectful behavior.`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
            <h2 style="color: #6366f1;">A Gentle Nudge</h2>
            <p>${message}</p>
            <div style="margin: 20px 0; border: 1px solid #ddd; border-radius: 8px; overflow: hidden;">
              <img src="${behaviorThumbnail}" alt="${behaviorTitle}" style="width: 100%; display: block;" />
              <div style="padding: 10px; background: #f9f9f9;">
                <strong>Behavior:</strong> ${behaviorTitle}
              </div>
            </div>
            <p style="font-size: 0.8em; color: #666; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px;">
              This message was sent anonymously via <strong>Gentle Nudge</strong>. <br/>
              We promote a culture of respectful behavior.
            </p>
          </div>
        `,
      };

      // In a real scenario, this would send. 
      // For this environment, if SMTP isn't configured, we might want to "mock" it 
      // so the UI shows success, but tell the user in logs.
      if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
        console.log('SMTP credentials not configured. Mocking email send:', mailOptions);
        // Simulate a delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        return res.json({ success: true, mocked: true });
      }

      await transporter.sendMail(mailOptions);
      res.json({ success: true });
    } catch (error: any) {
      console.error('Error sending email:', error);
      res.status(500).json({ error: 'Failed to send email nudge', details: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
