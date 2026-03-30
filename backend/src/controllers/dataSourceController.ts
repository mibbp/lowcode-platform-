import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import axios from 'axios';

const prisma = new PrismaClient();

export const getDataSources = async (req: Request, res: Response) => {
  try {
    const sources = await prisma.dataSource.findMany();
    res.json(sources);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const createDataSource = async (req: Request, res: Response) => {
  try {
    const { name, type, config } = req.body;
    const newSource = await prisma.dataSource.create({
      data: { name, type, config }
    });
    res.json(newSource);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const updateDataSource = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const { name, type, config } = req.body;
    const updated = await prisma.dataSource.update({
      where: { id },
      data: { name, type, config }
    });
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteDataSource = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    await prisma.dataSource.delete({ where: { id } });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// ============================================
// PROXY ENDPOINT
// Parses the data source config and fetches real external data
// ============================================
export const proxyDataSource = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  try {
    const source = await prisma.dataSource.findUnique({ where: { id } });
    if (!source) {
      return res.status(404).json({ error: 'Data Source not found' });
    }

    const config = JSON.parse(source.config);
    
    if (source.type === 'API') {
      let { url, method = 'GET', headers = {} } = config;
      
      // Dynamic Parameter Replacement: Replace {{key}} in URL with req.query[key]
      const urlMatches = url.match(/{{(.*?)}}/g);
      if (urlMatches) {
        urlMatches.forEach((match: string) => {
          const key = match.replace(/{{|}}/g, '');
          const val = (req.query[key] as string) || '';
          url = url.replace(match, encodeURIComponent(val));
        });
      }

      // Proxy to the external URL
      const response = await axios({
        url,
        method,
        headers,
      });
      res.json(response.data);
    } else {
      res.status(400).json({ error: 'Only API data sources are supported for now' });
    }
  } catch (error: any) {
    res.status(500).json({ error: 'Proxy Request Failed', details: error.message });
  }
};
