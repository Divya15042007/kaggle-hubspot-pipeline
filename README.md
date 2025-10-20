# 🚀 Kaggle to HubSpot Data Pipeline

**Automated system to fetch data from Kaggle datasets and push to HubSpot CRM**

## ✨ What It Does

1. **Logs into Kaggle** using Playwright (automated browser)
2. **Downloads CSV dataset** (US Baby Names)
3. **Stores in MySQL** database with Sequelize ORM
4. **Syncs to HubSpot** CRM as contacts via APIically sync it to HubSpot CRM as contacts.

## 🎯 Overview

This project implements an automated pipeline that:
1. Logs into Kaggle using Playwright (headless Chrome)
2. Downloads the US Baby Names dataset
3. Parses the CSV file and extracts Name and Sex fields
4. Stores the data in a MySQL database using Sequelize ORM
5. Syncs the data to HubSpot as contacts via their API

## 🏗️ Architecture

```
┌─────────────┐      ┌──────────────┐      ┌──────────┐      ┌──────────┐
│   Kaggle    │─────▶│  Playwright  │─────▶│  MySQL   │─────▶│ HubSpot  │
│  (Source)   │      │  (Download)  │      │   (DB)   │      │  (CRM)   │
└─────────────┘      └──────────────┘      └──────────┘      └──────────┘
```

## 📁 Project Structure

```
kaggle-hubspot-pipeline/
├── src/
│   ├── config/
│   │   ├── database.js          # Sequelize CLI config
│   │   └── database.ts          # TypeScript database config
│   ├── migrations/
│   │   └── 20251019000001-create-baby-names.js
│   ├── models/
│   │   └── BabyName.ts          # Sequelize model
│   ├── services/
│   │   ├── KaggleDownloader.ts  # Playwright automation
│   │   ├── CsvParser.ts         # CSV parsing & DB storage
│   │   └── HubspotSync.ts       # HubSpot API integration
│   ├── utils/
│   │   └── logger.ts            # Logging utility
│   └── index.ts                 # Main orchestration
├── downloads/                   # Downloaded CSV files
├── .env.example                 # Environment variables template
├── .sequelizerc                 # Sequelize configuration
├── package.json
├── tsconfig.json
└── README.md
```

## 🛠️ Tech Stack

- **Node.js** - Runtime environment
- **TypeScript** - Type-safe development
- **Playwright** - Browser automation for Kaggle login & download
- **Sequelize ORM** - Database operations
- **MySQL** - Data storage
- **HubSpot API Client** - CRM integration

## 📋 Prerequisites

1. **Node.js** (v16 or higher)
2. **MySQL** (v8.0 or higher)
3. **Kaggle Account** with valid credentials
4. **HubSpot Account** with API access token

## 🚀 Setup Instructions

### 1. Install Dependencies

```bash
cd kaggle-hubspot-pipeline
npm install
```

### 2. Install Playwright Browsers

```bash
npx playwright install chromium
```

### 3. Configure MySQL Database

Create a MySQL database:

```sql
CREATE DATABASE kaggle_hubspot_db;
```

### 4. Set Up Environment Variables

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

Edit `.env`:

```env
# Kaggle Credentials
KAGGLE_EMAIL=your_kaggle_email@example.com
KAGGLE_PASSWORD=your_kaggle_password

# MySQL Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_NAME=kaggle_hubspot_db
DB_USER=root
DB_PASSWORD=your_mysql_password

# HubSpot API Configuration
HUBSPOT_ACCESS_TOKEN=your_hubspot_access_token

# Application Settings
DOWNLOAD_PATH=./downloads
HEADLESS=true
```

### 5. Get HubSpot Access Token

1. Go to [HubSpot Developer Account](https://app.hubspot.com/)
2. Navigate to Settings → Integrations → Private Apps
3. Create a new private app
4. Grant permissions: `crm.objects.contacts.write` and `crm.objects.contacts.read`
5. Copy the access token to your `.env` file

### 6. Run Database Migrations

```bash
npm run migrate
```

### 7. Build the Project

```bash
npm run build
```

### 8. Run the Pipeline

```bash
npm start
```

Or for development with auto-reload:

```bash
npm run dev
```

## 📊 Database Schema

### Table: `baby_names`

| Column              | Type         | Description                          |
|---------------------|--------------|--------------------------------------|
| id                  | INTEGER      | Primary key (auto-increment)         |
| name                | VARCHAR(100) | Baby name                            |
| sex                 | ENUM('M','F')| Gender (M=Male, F=Female)            |
| synced_to_hubspot   | BOOLEAN      | Sync status flag                     |
| hubspot_contact_id  | VARCHAR(50)  | HubSpot contact ID (nullable)        |
| created_at          | DATETIME     | Record creation timestamp            |
| updated_at          | DATETIME     | Record update timestamp              |

**Indexes:**
- `name` - For faster name lookups
- `sex` - For gender-based queries
- `synced_to_hubspot` - For efficient sync status checks

## 🔄 Pipeline Flow

### Step 1: Kaggle Download
- Launches headless Chrome browser
- Navigates to Kaggle login page
- Authenticates with provided credentials
- Downloads the baby names CSV file

### Step 2: CSV Parsing
- Reads the downloaded CSV file
- Extracts `Name` and `Sex` fields
- Removes duplicates (same name-sex combination)
- Validates data format

### Step 3: Database Storage
- Stores records in MySQL using Sequelize
- Batch inserts for performance (1000 records per batch)
- Handles duplicates gracefully
- Tracks sync status

### Step 4: HubSpot Sync
- Fetches unsynced records from database
- Creates contacts in HubSpot via API
- Respects API rate limits (10 contacts per batch)
- Marks successfully synced records
- Handles errors and retries

## 🎨 Key Features

### ✅ Robust Error Handling
- Comprehensive try-catch blocks
- Detailed error logging
- Graceful failure recovery

### ✅ Rate Limiting
- Respects HubSpot API limits
- Batch processing with delays
- Prevents API throttling

### ✅ Data Validation
- Type checking with TypeScript
- Sequelize model validation
- CSV format verification

### ✅ Idempotency
- Duplicate detection
- Sync status tracking
- Safe re-runs without data duplication

### ✅ Performance Optimization
- Batch database inserts
- Database indexing
- Efficient CSV streaming

## 📝 Code Description

### Core Services

#### 1. **KaggleDownloader.ts**
Handles browser automation using Playwright:
- Initializes headless Chrome browser
- Performs login authentication
- Navigates to dataset page
- Triggers and manages file download
- Returns downloaded file path

#### 2. **CsvParser.ts**
Manages CSV processing and database operations:
- Streams CSV file for memory efficiency
- Parses rows and extracts required fields
- Normalizes data (e.g., sex values)
- Removes duplicates using Map
- Performs batch inserts to MySQL
- Provides methods to fetch unsynced records

#### 3. **HubspotSync.ts**
Integrates with HubSpot CRM API:
- Initializes HubSpot API client
- Creates contacts with proper field mapping
- Implements batch processing with rate limiting
- Handles duplicate contacts gracefully
- Updates sync status in database
- Provides connection testing utility

#### 4. **BabyName.ts (Model)**
Sequelize model definition:
- Defines table schema and data types
- Implements TypeScript interfaces
- Configures field mappings
- Enables ORM operations

### Configuration Files

- **database.js/ts**: Database connection configuration
- **.sequelizerc**: Sequelize CLI paths
- **tsconfig.json**: TypeScript compiler options
- **package.json**: Dependencies and scripts

## 📊 Expected Output

When you run the pipeline, you'll see:

```
🚀 Starting Kaggle to HubSpot Pipeline

==================================================

📊 Step 1: Testing database connection...
✓ Database connection established successfully

📥 Step 2: Downloading data from Kaggle...
✓ File downloaded successfully

💾 Step 3: Parsing CSV and storing in database...
✓ Successfully stored 15000 records in database

🔗 Step 4: Testing HubSpot connection...
✓ HubSpot API connection successful

📤 Step 5: Syncing data to HubSpot...
✓ Successfully synced 50 contacts to HubSpot

==================================================
✅ Pipeline completed successfully!
==================================================

📊 Summary:
  • Records stored in database: 15000
  • Contacts synced to HubSpot: 50
```

## 🧪 Testing

To test individual components:

```typescript
// Test database connection
import sequelize from './src/config/database';
await sequelize.authenticate();

// Test Kaggle download
import { KaggleDownloader } from './src/services/KaggleDownloader';
const downloader = new KaggleDownloader();
await downloader.run();

// Test HubSpot connection
import { HubspotSync } from './src/services/HubspotSync';
const hubspot = new HubspotSync();
await hubspot.testConnection();
```

## 🔧 Troubleshooting

### Common Issues

1. **Kaggle Login Fails**
   - Verify credentials in `.env`
   - Check if Kaggle changed their login page structure
   - Try with `HEADLESS=false` to see the browser

2. **Database Connection Error**
   - Ensure MySQL is running
   - Verify database credentials
   - Check if database exists

3. **HubSpot API Error**
   - Verify access token is valid
   - Check API permissions
   - Review rate limits

## 📚 Additional Resources

- [Playwright Documentation](https://playwright.dev/)
- [Sequelize Documentation](https://sequelize.org/)
- [HubSpot API Documentation](https://developers.hubspot.com/docs/api/crm/contacts)
- [TypeScript Documentation](https://www.typescriptlang.org/)

## 📄 License

ISC

## 👤 Author

Created as part of a technical assignment.
