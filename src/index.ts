import dotenv from 'dotenv';
import sequelize from './config/database';
import { KaggleDownloader } from './services/KaggleDownloader';
import { CsvParser } from './services/CsvParser';
import { HubspotSync } from './services/HubspotSync';

dotenv.config();

async function main() {
  console.log('🚀 Starting Kaggle to HubSpot Pipeline\n');
  console.log('='.repeat(50));

  try {
    // Step 1: Test database connection
    console.log('\n📊 Step 1: Testing database connection...');
    await sequelize.authenticate();
    console.log('✓ Database connection established successfully');

    // Step 2: Download data from Kaggle
    console.log('\n📥 Step 2: Downloading data from Kaggle...');
    const downloader = new KaggleDownloader();
    const csvFilePath = await downloader.run();
    console.log(`✓ CSV file downloaded: ${csvFilePath}`);

    // Step 3: Parse CSV and store in database
    console.log('\n💾 Step 3: Parsing CSV and storing in database...');
    const parser = new CsvParser();
    const recordCount = await parser.parseAndStore(csvFilePath);
    console.log(`✓ Stored ${recordCount} records in database`);

    // Step 4: Test HubSpot connection
    console.log('\n🔗 Step 4: Testing HubSpot connection...');
    const hubspot = new HubspotSync();
    const hubspotConnected = await hubspot.testConnection();
    
    if (!hubspotConnected) {
      throw new Error('Failed to connect to HubSpot API. Please check your access token.');
    }

    // Step 5: Sync data to HubSpot
    console.log('\n📤 Step 5: Syncing data to HubSpot...');
    console.log('⚠️  Note: Syncing large datasets may take time due to API rate limits');
    
    // Sync in smaller batches to avoid overwhelming the API
    const syncedCount = await hubspot.syncAllUnsynced(50);
    console.log(`✓ Successfully synced ${syncedCount} contacts to HubSpot`);

    // Summary
    console.log('\n' + '='.repeat(50));
    console.log('✅ Pipeline completed successfully!');
    console.log('='.repeat(50));
    console.log(`\n📊 Summary:`);
    console.log(`  • Records stored in database: ${recordCount}`);
    console.log(`  • Contacts synced to HubSpot: ${syncedCount}`);
    console.log(`\n✓ All operations completed successfully`);

  } catch (error: any) {
    console.error('\n❌ Pipeline failed with error:');
    console.error(error.message);
    console.error('\nStack trace:');
    console.error(error.stack);
    process.exit(1);
  } finally {
    // Close database connection
    await sequelize.close();
    console.log('\n✓ Database connection closed');
  }
}

// Run the main function
main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
