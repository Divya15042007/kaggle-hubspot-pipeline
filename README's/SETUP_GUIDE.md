# Setup Guide

Complete step-by-step guide to set up and run the Kaggle to HubSpot pipeline.

## 📋 Prerequisites Checklist

Before starting, ensure you have:

- [ ] **Node.js** v16 or higher installed
- [ ] **MySQL** v8.0 or higher installed and running
- [ ] **Kaggle account** with valid credentials
- [ ] **HubSpot account** (free trial or paid)
- [ ] **Git** installed (optional, for version control)
- [ ] **Code editor** (VS Code recommended)

## 🚀 Step-by-Step Setup

### Step 1: Install Node.js

**Windows:**
1. Download from [nodejs.org](https://nodejs.org/)
2. Run the installer
3. Verify installation:
```bash
node --version
npm --version
```

**macOS:**
```bash
brew install node
```

**Linux:**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### Step 2: Install MySQL

**Windows:**
1. Download MySQL Installer from [mysql.com](https://dev.mysql.com/downloads/installer/)
2. Run installer and select "Developer Default"
3. Set root password during installation
4. Start MySQL service

**macOS:**
```bash
brew install mysql
brew services start mysql
mysql_secure_installation
```

**Linux:**
```bash
sudo apt update
sudo apt install mysql-server
sudo systemctl start mysql
sudo mysql_secure_installation
```

### Step 3: Create MySQL Database

Open MySQL command line:

```bash
mysql -u root -p
```

Create the database:

```sql
CREATE DATABASE kaggle_hubspot_db;
SHOW DATABASES;
EXIT;
```

### Step 4: Clone or Download Project

Navigate to your projects directory:

```bash
cd "C:\Users\manish kumar sharma\CascadeProjects\kaggle-hubspot-pipeline"
```

### Step 5: Install Project Dependencies

```bash
npm install
```

This will install:
- TypeScript and ts-node
- Playwright for browser automation
- Sequelize ORM and MySQL driver
- HubSpot API client
- CSV parser
- dotenv for environment variables

### Step 6: Install Playwright Browsers

```bash
npx playwright install chromium
```

This downloads the Chromium browser needed for automation.

### Step 7: Configure Environment Variables

1. Copy the example file:
```bash
copy .env.example .env
```

2. Edit `.env` file with your credentials:

```env
# Kaggle Credentials
KAGGLE_EMAIL=your_email@example.com
KAGGLE_PASSWORD=your_password

# MySQL Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_NAME=kaggle_hubspot_db
DB_USER=root
DB_PASSWORD=your_mysql_password

# HubSpot API Configuration
HUBSPOT_ACCESS_TOKEN=your_hubspot_token

# Application Settings
DOWNLOAD_PATH=./downloads
HEADLESS=true
```

### Step 8: Get HubSpot Access Token

1. **Sign up for HubSpot** (if you don't have an account):
   - Go to [hubspot.com](https://www.hubspot.com/)
   - Click "Get started free"
   - Complete registration

2. **Create a Private App**:
   - Log into your HubSpot account
   - Click Settings (gear icon) in top right
   - Navigate to: Integrations → Private Apps
   - Click "Create a private app"

3. **Configure the App**:
   - **Basic Info tab**:
     - Name: "Kaggle Data Sync"
     - Description: "Syncs baby names from Kaggle"
   
   - **Scopes tab** (grant these permissions):
     - `crm.objects.contacts.read`
     - `crm.objects.contacts.write`

4. **Create and Copy Token**:
   - Click "Create app"
   - Copy the access token
   - Paste it in your `.env` file as `HUBSPOT_ACCESS_TOKEN`

### Step 9: Run Database Migrations

```bash
npm run migrate
```

This creates the `baby_names` table with proper schema and indexes.

**Expected output:**
```
Sequelize CLI [Node: 18.x.x]

Loaded configuration file "src/config/database.js".
Using environment "development".
== 20251019000001-create-baby-names: migrating =======
== 20251019000001-create-baby-names: migrated (0.234s)
```

### Step 10: Build the TypeScript Project

```bash
npm run build
```

This compiles TypeScript to JavaScript in the `dist/` folder.

**Expected output:**
```
> kaggle-hubspot-pipeline@1.0.0 build
> tsc
```

### Step 11: Run the Pipeline

```bash
npm start
```

Or for development mode with source maps:

```bash
npm run dev
```

## 🎯 Expected Execution Flow

When you run the pipeline, you'll see:

```
🚀 Starting Kaggle to HubSpot Pipeline

==================================================

📊 Step 1: Testing database connection...
✓ Database connection established successfully

📥 Step 2: Downloading data from Kaggle...
🚀 Initializing Playwright browser...
✓ Browser initialized successfully
🔐 Logging into Kaggle...
  ✓ Email entered
  ✓ Password entered
  ✓ Sign in button clicked
✓ Successfully logged into Kaggle
📥 Navigating to dataset page...
  ✓ Dataset page loaded
  ✓ Download button found, clicking...
  ⏳ Waiting for download to complete...
✓ File downloaded successfully: ./downloads/babyNamesUSYOB-full.csv
✓ Browser closed

💾 Step 3: Parsing CSV and storing in database...
📊 Parsing CSV file and storing in database...
  ⏳ Processed 10000 rows...
  ⏳ Processed 20000 rows...
  ✓ CSV parsing complete. Total rows: 25000
  ✓ Unique name-sex combinations: 15000
  ⏳ Stored 1000/15000 records...
  ⏳ Stored 2000/15000 records...
✓ Successfully stored 15000 records in database

🔗 Step 4: Testing HubSpot connection...
✓ HubSpot client initialized
🔍 Testing HubSpot API connection...
✓ HubSpot API connection successful

📤 Step 5: Syncing data to HubSpot...
⚠️  Note: Syncing large datasets may take time due to API rate limits
🔄 Starting sync of all unsynced contacts...
📦 Processing batch of 50 records...
📤 Syncing 50 contacts to HubSpot...
  ⏳ Processing batch 1/5...
    ✓ Created contact: Emma (F) - ID: 12345
    ✓ Created contact: Liam (M) - ID: 12346
✓ Sync complete: 50 successful, 0 failed

==================================================
✅ Pipeline completed successfully!
==================================================

📊 Summary:
  • Records stored in database: 15000
  • Contacts synced to HubSpot: 50

✓ All operations completed successfully
✓ Database connection closed
```

## 🔧 Troubleshooting

### Issue: "Cannot connect to MySQL"

**Solution:**
1. Verify MySQL is running:
```bash
# Windows
net start MySQL80

# macOS/Linux
sudo systemctl status mysql
```

2. Check credentials in `.env`
3. Test connection:
```bash
mysql -u root -p -h localhost
```

### Issue: "Kaggle login failed"

**Solution:**
1. Verify credentials in `.env`
2. Try manual login at kaggle.com
3. Check if Kaggle requires 2FA (not supported)
4. Run with `HEADLESS=false` to see browser:
```env
HEADLESS=false
```

### Issue: "HubSpot API error 401"

**Solution:**
1. Verify access token is correct
2. Check token hasn't expired
3. Verify app has correct scopes:
   - `crm.objects.contacts.read`
   - `crm.objects.contacts.write`

### Issue: "Module not found"

**Solution:**
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
```

### Issue: "Playwright browser not found"

**Solution:**
```bash
npx playwright install chromium
```

### Issue: "Port 3306 already in use"

**Solution:**
1. Check if another MySQL instance is running
2. Change `DB_PORT` in `.env` to different port
3. Stop conflicting service

### Issue: "Permission denied on downloads folder"

**Solution:**
```bash
# Windows
mkdir downloads
icacls downloads /grant Everyone:F

# macOS/Linux
mkdir -p downloads
chmod 755 downloads
```

## 🧪 Testing Your Setup

### Test 1: Database Connection

```bash
mysql -u root -p -e "USE kaggle_hubspot_db; SHOW TABLES;"
```

Expected output:
```
+-------------------------------+
| Tables_in_kaggle_hubspot_db   |
+-------------------------------+
| baby_names                    |
| SequelizeMeta                 |
+-------------------------------+
```

### Test 2: Check Migrations

```bash
mysql -u root -p -e "USE kaggle_hubspot_db; DESCRIBE baby_names;"
```

Expected output:
```
+---------------------+-----------------+------+-----+---------+----------------+
| Field               | Type            | Null | Key | Default | Extra          |
+---------------------+-----------------+------+-----+---------+----------------+
| id                  | int             | NO   | PRI | NULL    | auto_increment |
| name                | varchar(100)    | NO   | MUL | NULL    |                |
| sex                 | enum('M','F')   | NO   | MUL | NULL    |                |
| synced_to_hubspot   | tinyint(1)      | NO   | MUL | 0       |                |
| hubspot_contact_id  | varchar(50)     | YES  |     | NULL    |                |
| created_at          | datetime        | NO   |     | NULL    |                |
| updated_at          | datetime        | NO   |     | NULL    |                |
+---------------------+-----------------+------+-----+---------+----------------+
```

### Test 3: TypeScript Compilation

```bash
npm run build
```

Should complete without errors and create `dist/` folder.

### Test 4: Environment Variables

Create a test script `test-env.js`:

```javascript
require('dotenv').config();
console.log('Kaggle Email:', process.env.KAGGLE_EMAIL ? '✓ Set' : '✗ Missing');
console.log('DB Host:', process.env.DB_HOST ? '✓ Set' : '✗ Missing');
console.log('HubSpot Token:', process.env.HUBSPOT_ACCESS_TOKEN ? '✓ Set' : '✗ Missing');
```

Run it:
```bash
node test-env.js
```

## 📊 Verifying Results

### Check Database Records

```bash
mysql -u root -p -e "USE kaggle_hubspot_db; SELECT COUNT(*) as total FROM baby_names;"
```

### Check Synced Records

```bash
mysql -u root -p -e "USE kaggle_hubspot_db; SELECT COUNT(*) as synced FROM baby_names WHERE synced_to_hubspot = 1;"
```

### Check HubSpot Contacts

1. Log into HubSpot
2. Navigate to Contacts → Contacts
3. You should see newly created contacts with baby names

## 🔄 Running Again

The pipeline is idempotent and can be run multiple times:

1. **Re-download**: Downloads CSV again (overwrites existing)
2. **Re-parse**: Skips duplicates in database
3. **Re-sync**: Only syncs unsynced records

To force a complete re-sync:

```sql
-- Reset sync status
UPDATE baby_names SET synced_to_hubspot = 0, hubspot_contact_id = NULL;
```

Then run:
```bash
npm start
```

## 📝 Development Workflow

### Making Code Changes

1. Edit TypeScript files in `src/`
2. Rebuild:
```bash
npm run build
```
3. Run:
```bash
npm start
```

### Using Development Mode

```bash
npm run dev
```

This uses `ts-node` to run TypeScript directly without compilation.

### Adding New Dependencies

```bash
npm install package-name
npm install --save-dev @types/package-name
```

### Creating New Migrations

```bash
npx sequelize-cli migration:generate --name migration-name
```

Edit the generated file in `src/migrations/`, then run:

```bash
npm run migrate
```

## 🎓 Next Steps

1. **Review the code**: Read through `CODE_DESCRIPTION.md`
2. **Check production recommendations**: See `PRODUCTION_RECOMMENDATIONS.md`
3. **Customize for your needs**: Modify services as needed
4. **Set up monitoring**: Add logging and alerting
5. **Deploy to production**: Follow deployment guide

## 📚 Additional Resources

- [Main README](./README.md) - Project overview
- [Code Description](./CODE_DESCRIPTION.md) - Detailed code explanation
- [Production Recommendations](./PRODUCTION_RECOMMENDATIONS.md) - Production deployment guide

## 💡 Tips

- Use `HEADLESS=false` during development to see browser actions
- Check `downloads/` folder for downloaded CSV files
- Monitor MySQL slow query log for performance issues
- Use HubSpot's free tier for testing (up to 1,000 contacts)
- Keep your `.env` file secure and never commit it

## 🆘 Getting Help

If you encounter issues:

1. Check the troubleshooting section above
2. Review error messages carefully
3. Check logs in console output
4. Verify all prerequisites are met
5. Ensure all environment variables are set correctly

## ✅ Setup Complete!

Once you've completed all steps and the pipeline runs successfully, you're ready to use the system. Consider setting up automated scheduling (cron jobs) for regular syncs.
