import { chromium, Browser, Page } from 'playwright';
import * as fs from 'fs';
import * as path from 'path';
import dotenv from 'dotenv';

dotenv.config();

export class KaggleDownloader {
  private browser: Browser | null = null;
  private page: Page | null = null;
  private downloadPath: string;

  constructor() {
    this.downloadPath = process.env.DOWNLOAD_PATH || './downloads';
    this.ensureDownloadDirectory();
  }

  private ensureDownloadDirectory(): void {
    if (!fs.existsSync(this.downloadPath)) {
      fs.mkdirSync(this.downloadPath, { recursive: true });
      console.log(`✓ Created download directory: ${this.downloadPath}`);
    }
  }

  async initialize(): Promise<void> {
    console.log('🚀 Initializing Playwright browser...');
    const headless = process.env.HEADLESS === 'true';
    
    this.browser = await chromium.launch({
      headless: headless,
      downloadsPath: this.downloadPath,
    });

    const context = await this.browser.newContext({
      acceptDownloads: true,
    });

    this.page = await context.newPage();
    console.log('✓ Browser initialized successfully');
  }

  async login(): Promise<void> {
    if (!this.page) {
      throw new Error('Browser not initialized. Call initialize() first.');
    }

    const email = process.env.KAGGLE_EMAIL;
    const password = process.env.KAGGLE_PASSWORD;

    if (!email || !password) {
      throw new Error('KAGGLE_EMAIL and KAGGLE_PASSWORD must be set in .env file');
    }

    console.log('🔐 Logging into Kaggle...');
    console.log('📌 MANUAL LOGIN MODE ENABLED');
    console.log('   Please login manually in the browser window.');
    console.log('   The script will wait for you to complete the login.\n');
    
    // Navigate to Kaggle login page
    await this.page.goto('https://www.kaggle.com/account/login', {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    console.log('  ✓ Login page loaded');
    console.log('  ⏳ Waiting for you to login manually...');
    console.log('  👉 Please complete the login in the browser window');
    console.log('  👉 The script will automatically continue once you are logged in\n');

    // Wait for user to manually login - check every 2 seconds
    let loginSuccess = false;
    let attempts = 0;
    const maxAttempts = 90; // 3 minutes total (90 * 2 seconds)

    while (!loginSuccess && attempts < maxAttempts) {
      await this.page.waitForTimeout(2000);
      attempts++;
      
      const currentUrl = this.page.url();
      
      // Check if we're on Kaggle homepage or any page other than login
      if (!currentUrl.includes('/account/login') && 
          !currentUrl.includes('accounts.google.com/signin') &&
          currentUrl.includes('kaggle.com')) {
        loginSuccess = true;
        console.log('\n✓ Login detected! Continuing with automation...');
        break;
      }
      
      // Show progress every 10 attempts (20 seconds)
      if (attempts % 10 === 0) {
        console.log(`  ⏳ Still waiting... (${attempts * 2} seconds elapsed)`);
      }
    }

    if (!loginSuccess) {
      await this.page.screenshot({ path: 'login-timeout.png', fullPage: true });
      throw new Error('Login timeout - Please login within 3 minutes. Screenshot saved: login-timeout.png');
    }

    // Give it a moment to fully load
    await this.page.waitForTimeout(3000);
    await this.page.screenshot({ path: 'login-success.png', fullPage: true });
    console.log('  📸 Screenshot saved: login-success.png');
    console.log('✓ Successfully logged into Kaggle\n');
  }

  async downloadDataset(): Promise<string> {
    if (!this.page) {
      throw new Error('Browser not initialized. Call initialize() first.');
    }

    console.log('📥 Navigating to dataset page...');
    
    const datasetUrl = 'https://www.kaggle.com/datasets/thedevastator/us-baby-names-by-year-of-birth?select=babyNamesUSYOB-full.csv';
    
    await this.page.goto(datasetUrl, {
      waitUntil: 'networkidle',
    });

    console.log('  ✓ Dataset page loaded');
    await this.page.waitForTimeout(3000);

    // Look for the download button
    const downloadPromise = this.page.waitForEvent('download', { timeout: 60000 });
    
    // Try multiple selectors for the download button
    const downloadButton = this.page.locator(
      'button:has-text("Download"), a:has-text("Download"), [aria-label*="Download"]'
    ).first();

    if (await downloadButton.isVisible({ timeout: 10000 }).catch(() => false)) {
      console.log('  ✓ Download button found, clicking...');
      await downloadButton.click();
    } else {
      // Alternative: try to find and click on the specific CSV file
      console.log('  ⚠ Direct download button not found, trying alternative method...');
      
      // Look for the file in the data explorer
      const csvLink = this.page.locator('a:has-text("babyNamesUSYOB-full.csv")').first();
      
      if (await csvLink.isVisible({ timeout: 10000 }).catch(() => false)) {
        await csvLink.click();
        await this.page.waitForTimeout(2000);
        
        // Now try to download
        const fileDownloadButton = this.page.locator('button:has-text("Download"), [aria-label*="Download"]').first();
        await fileDownloadButton.click();
      } else {
        throw new Error('Could not find download button or CSV file link');
      }
    }

    console.log('  ⏳ Waiting for download to complete...');
    const download = await downloadPromise;
    
    const suggestedFileName = download.suggestedFilename();
    console.log(`  📦 Downloaded file: ${suggestedFileName}`);
    
    // Save the downloaded file temporarily
    const tempFilePath = path.join(this.downloadPath, suggestedFileName);
    await download.saveAs(tempFilePath);
    console.log(`  ✓ File saved: ${tempFilePath}`);

    // Check if it's a ZIP file
    if (suggestedFileName.endsWith('.zip')) {
      console.log('  📦 Detected ZIP file, extracting CSV...');
      
      try {
        const AdmZip = require('adm-zip');
        const zip = new AdmZip(tempFilePath);
        const zipEntries = zip.getEntries();
        
        console.log(`  📋 ZIP contains ${zipEntries.length} file(s)`);
        
        // Find the CSV file in the ZIP
        const csvEntry = zipEntries.find((entry: any) => 
          entry.entryName.toLowerCase().includes('babynames') && 
          entry.entryName.toLowerCase().endsWith('.csv')
        );
        
        if (csvEntry) {
          console.log(`  ✓ Found CSV in ZIP: ${csvEntry.entryName}`);
          
          // Extract to downloads folder with proper name
          const csvFilePath = path.join(this.downloadPath, 'babyNamesUSYOB-full.csv');
          const csvContent = zip.readFile(csvEntry);
          
          if (csvContent) {
            fs.writeFileSync(csvFilePath, csvContent);
            console.log(`  ✓ CSV extracted successfully: ${csvFilePath}`);
            
            // Delete the ZIP file
            fs.unlinkSync(tempFilePath);
            console.log('  🗑️  ZIP file removed');
            
            return csvFilePath;
          } else {
            throw new Error('Failed to read CSV content from ZIP');
          }
        } else {
          console.log('  ⚠️  CSV not found in ZIP. ZIP contents:');
          zipEntries.forEach((entry: any) => console.log(`     - ${entry.entryName}`));
          throw new Error('CSV file not found in ZIP archive');
        }
      } catch (error) {
        console.error('  ❌ Error extracting ZIP:', error);
        throw error;
      }
    }

    // If it's already a CSV file, rename it properly
    const finalCsvPath = path.join(this.downloadPath, 'babyNamesUSYOB-full.csv');
    
    if (tempFilePath !== finalCsvPath) {
      if (fs.existsSync(finalCsvPath)) {
        fs.unlinkSync(finalCsvPath);
      }
      fs.renameSync(tempFilePath, finalCsvPath);
      console.log(`  ✓ File renamed to: ${finalCsvPath}`);
    }
    
    console.log(`✓ CSV file ready: ${finalCsvPath}`);
    return finalCsvPath;
  }

  async close(): Promise<void> {
    if (this.browser) {
      console.log('\n⏸️  Browser will remain open for manual inspection.');
      console.log('   Close the browser window manually when done.');
      console.log('   Press Ctrl+C in terminal to exit the program.\n');
      
      // Keep the process alive so browser stays open
      await new Promise(() => {}); // This will never resolve, keeping browser open
    }
  }

  async run(): Promise<string> {
    try {
      await this.initialize();
      await this.login();
      const filePath = await this.downloadDataset();
      return filePath;
    } finally {
      await this.close();
    }
  }
}
