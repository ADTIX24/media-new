import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface StoredInquiry {
  id: string;
  referenceCode: string;
  name: string;
  phone: string;
  service: string;
  packageTier?: string;
  message: string;
  createdAt: string;
}

const storedInquiries: StoredInquiry[] = [
  {
    id: 'seed-1',
    referenceCode: 'ADIX-2026-8410',
    name: 'مجموعة الرؤية العقارية',
    phone: '+962779769501',
    service: 'تصميم مواقع احترافية',
    packageTier: 'تحول مؤسسي 3D',
    message: 'تطوير منصة عقارية تفاعلية ثلاثية الأبعاد لعرض الوحدات السكنية.',
    createdAt: '2026-11-28T09:30:00.000Z',
  },
];

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '15mb' }));

  app.post('/api/sync-logo', (req, res) => {
    const { logoDataUrl } = req.body ?? {};
    if (
      typeof logoDataUrl === 'string' &&
      /^data:image\/(png|webp|jpeg|jpg|svg\+xml);base64,[A-Za-z0-9+/=\s]+$/i.test(
        logoDataUrl.trim()
      )
    ) {
      try {
        const cleanUrl = logoDataUrl.trim();
        const targetTs = path.join(__dirname, 'src/utils/defaultLogoData.ts');
        const tsContent = `// Default transparent ADIX Media logo DataURL for Vercel & production deployments\nexport const DEFAULT_ADIX_LOGO_DATA_URL = ${JSON.stringify(cleanUrl)};\n`;
        const currentContent = fs.existsSync(targetTs) ? fs.readFileSync(targetTs, 'utf8') : '';
        if (currentContent !== tsContent) {
          fs.writeFileSync(targetTs, tsContent, 'utf8');
          const b64Match = cleanUrl.match(/^data:image\/[a-z+]+;base64,(.+)$/i);
          if (b64Match) {
            fs.writeFileSync(
              path.join(__dirname, 'public/adix-logo.png'),
              Buffer.from(b64Match[1], 'base64')
            );
          }
        }
        res.json({ synced: true });
        return;
      } catch {
        res.status(500).json({ synced: false });
        return;
      }
    }
    res.status(400).json({ synced: false });
  });

  app.get('/api/inquiries', (_req, res) => {
    res.json({ inquiries: storedInquiries });
  });

  app.post('/api/inquiries', (req, res) => {
    const { name, phone, service, packageTier, message } = req.body ?? {};
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      res.status(400).json({ error: 'يرجى إدخال الاسم الكامل بشكل صحيح.' });
      return;
    }
    if (!phone || typeof phone !== 'string' || !/^[+\d][\d\s-]{6,18}$/.test(phone.trim())) {
      res.status(400).json({ error: 'يرجى إدخال رقم جوال صحيح.' });
      return;
    }
    if (!service || typeof service !== 'string') {
      res.status(400).json({ error: 'يرجى اختيار الخدمة المطلوبة.' });
      return;
    }
    if (!message || typeof message !== 'string' || message.trim().length < 8) {
      res.status(400).json({ error: 'يرجى كتابة نبذة مختصرة عن مشروعك (8 أحرف على الأقل).' });
      return;
    }

    const referenceCode = `ADIX-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const inquiry: StoredInquiry = {
      id: `inq-${Date.now()}`,
      referenceCode,
      name: name.trim(),
      phone: phone.trim(),
      service: service.trim(),
      packageTier: packageTier ? String(packageTier).trim() : undefined,
      message: message.trim(),
      createdAt: new Date().toISOString(),
    };
    storedInquiries.unshift(inquiry);
    res.status(201).json({ inquiry });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ADIX Media server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
