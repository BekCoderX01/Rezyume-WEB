import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import type { AuthConfig } from '../auth.ts';
import { createRequireOwner } from '../middleware/requireOwner.ts';

interface DocumentEntry {
  fileName: string;
  downloadName: string;
}

const DOCUMENT_MAP: Record<string, DocumentEntry> = Object.assign(
  Object.create(null) as Record<string, DocumentEntry>,
  {
    resume: {
      fileName: 'resume.pdf',
      downloadName: 'Toychiyev_Otabek_Resume.pdf',
    },
    'cover-letter': {
      fileName: 'cover-letter.pdf',
      downloadName: 'Toychiyev_Otabek_Cover_Letter.pdf',
    },
  },
);

export function createDocumentRoutes(
  options: AuthConfig & { privateAssetsDir: string },
): Router {
  const router = Router();
  const requireOwnerMiddleware = createRequireOwner(options);

  router.get('/:docId/download', requireOwnerMiddleware, (req, res) => {
    const rawDocId = req.params.docId;
    const docId = Array.isArray(rawDocId) ? rawDocId[0] : rawDocId;

    const entry =
      typeof docId === 'string' && Object.hasOwn(DOCUMENT_MAP, docId)
        ? DOCUMENT_MAP[docId]
        : undefined;

    if (!entry) {
      res.setHeader('Cache-Control', 'no-store');
      res.status(404).json({ error: 'Document not found' });
      return;
    }

    const filePath = path.join(options.privateAssetsDir, entry.fileName);
    let stat: fs.Stats;
    try {
      stat = fs.statSync(filePath);
    } catch {
      res.setHeader('Cache-Control', 'no-store');
      res.status(404).json({ error: 'Document not found' });
      return;
    }

    if (!stat.isFile()) {
      res.setHeader('Cache-Control', 'no-store');
      res.status(404).json({ error: 'Document not found' });
      return;
    }

    res.status(200);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${entry.downloadName}"`);
    res.setHeader('Cache-Control', 'no-store, private');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Length', String(stat.size));

    const stream = fs.createReadStream(filePath);
    stream.on('error', () => {
      if (!res.headersSent) {
        res.status(500).json({ error: 'Failed to read document' });
      } else {
        res.destroy();
      }
    });
    res.on('close', () => {
      if (!res.writableEnded) {
        stream.destroy();
      }
    });
    stream.pipe(res);
  });

  return router;
}
