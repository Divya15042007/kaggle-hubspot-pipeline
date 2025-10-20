import { Client } from '@hubspot/api-client';
import BabyName from '../models/BabyName';
import dotenv from 'dotenv';

dotenv.config();

export interface HubSpotContact {
  properties: {
    firstname: string;
    lastname?: string;
    gender?: string;
  };
}

export class HubspotSync {
  private client: Client;
  private batchSize: number = 10; // HubSpot API rate limits

  constructor() {
    const accessToken = process.env.HUBSPOT_ACCESS_TOKEN;
    
    if (!accessToken) {
      throw new Error('HUBSPOT_ACCESS_TOKEN must be set in .env file');
    }

    this.client = new Client({ accessToken });
    console.log('✓ HubSpot client initialized');
  }

  async syncContacts(records: BabyName[]): Promise<number> {
    console.log(`📤 Syncing ${records.length} contacts to HubSpot...`);
    
    let successCount = 0;
    let failCount = 0;

    for (let i = 0; i < records.length; i += this.batchSize) {
      const batch = records.slice(i, i + this.batchSize);
      
      console.log(`  ⏳ Processing batch ${Math.floor(i / this.batchSize) + 1}/${Math.ceil(records.length / this.batchSize)}...`);

      for (const record of batch) {
        try {
          const contact = await this.createContact(record);
          
          if (contact && contact.id) {
            // Mark as synced in database
            await record.update({
              syncedToHubspot: true,
              hubspotContactId: contact.id,
            });
            
            successCount++;
          }
        } catch (error: any) {
          console.error(`  ❌ Failed to sync contact ${record.name}:`, error.message);
          failCount++;
        }
      }

      // Add delay to respect rate limits
      if (i + this.batchSize < records.length) {
        await this.delay(1000); // 1 second delay between batches
      }
    }

    console.log(`✓ Sync complete: ${successCount} successful, ${failCount} failed`);
    return successCount;
  }

  private async createContact(record: BabyName): Promise<any> {
    const properties: any = {
      firstname: record.name,
      lastname: 'Baby', // Default lastname since we only have first names
    };

    // Add gender as a custom property (you may need to create this property in HubSpot first)
    if (record.sex === 'M') {
      properties.gender = 'Male';
    } else if (record.sex === 'F') {
      properties.gender = 'Female';
    }

    // Create a unique email for each contact (required by HubSpot)
    // In production, you'd want actual email addresses
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    properties.email = `${record.name.toLowerCase().replace(/[^a-z0-9]/g, '')}_${timestamp}_${random}@example.com`;

    try {
      const response = await this.client.crm.contacts.basicApi.create({
        properties,
        associations: [],
      });

      console.log(`    ✓ Created contact: ${record.name} (${record.sex}) - ID: ${response.id}`);
      return response;
    } catch (error: any) {
      // Check if it's a duplicate email error
      if (error.message && error.message.includes('duplicate')) {
        console.log(`    ⚠ Contact already exists: ${record.name}`);
        // Still mark as synced to avoid retrying
        return { id: 'existing' };
      }
      throw error;
    }
  }

  async syncAllUnsynced(batchSize: number = 100): Promise<number> {
    console.log('🔄 Starting sync of all unsynced contacts...');
    
    let totalSynced = 0;
    let hasMore = true;

    while (hasMore) {
      // Fetch unsynced records
      const records = await BabyName.findAll({
        where: {
          syncedToHubspot: false,
        },
        limit: batchSize,
      });

      if (records.length === 0) {
        hasMore = false;
        break;
      }

      console.log(`\n📦 Processing batch of ${records.length} records...`);
      const synced = await this.syncContacts(records);
      totalSynced += synced;

      console.log(`  ✓ Batch complete. Total synced so far: ${totalSynced}`);
    }

    console.log(`\n✅ All unsynced contacts processed. Total synced: ${totalSynced}`);
    return totalSynced;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async testConnection(): Promise<boolean> {
    try {
      console.log('🔍 Testing HubSpot API connection...');
      await this.client.crm.contacts.basicApi.getPage(1);
      console.log('✓ HubSpot API connection successful');
      return true;
    } catch (error: any) {
      console.error('❌ HubSpot API connection failed:', error.message);
      return false;
    }
  }
}
