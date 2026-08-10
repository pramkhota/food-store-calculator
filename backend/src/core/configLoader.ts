import fs from 'fs';
import path from 'path';
import { CampaignDetails, StoreSettings } from './types';

export const loadAndDeduplicateConfig = () => {
    const rawData = fs.readFileSync(path.join(__dirname, '../config/store.config.json'), 'utf-8');
    const parsed = JSON.parse(rawData);

    // Deduplicate products by ID (Keep the first unique occurrence)
    const uniqueProducts = Array.from(new Map(parsed.products.map((p: any) => [p.id, p])).values());
    
    // Deduplicate campaigns by ID
    const uniqueCampaigns = Array.from(new Map(parsed.campaigns.map((c: any) => [c.id, c])).values());

    return { 
        store_settings: parsed.store_settings as StoreSettings,
        products: uniqueProducts, 
        campaigns: uniqueCampaigns as CampaignDetails[] 
    };
};