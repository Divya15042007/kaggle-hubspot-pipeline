# Code Description

This document provides a detailed explanation of the codebase structure and implementation.

## 📁 Project Structure

```
kaggle-hubspot-pipeline/
├── src/
│   ├── config/              # Configuration files
│   ├── migrations/          # Database migration scripts
│   ├── models/              # Sequelize ORM models
│   ├── services/            # Core business logic
│   ├── utils/               # Utility functions
│   └── index.ts             # Main entry point
├── downloads/               # Downloaded CSV files
├── dist/                    # Compiled JavaScript output
└── node_modules/            # Dependencies
```

## 🔧 Core Components

### 1. Configuration Layer (`src/config/`)

#### `database.ts`
- **Purpose**: Establishes Sequelize connection to MySQL database
- **Key Features**:
  - Loads environment variables using `dotenv`
  - Configures connection pooling (max: 5, min: 0)
  - Sets connection timeouts (acquire: 30s, idle: 10s)
  - Disables SQL query logging for production

#### `database.js`
- **Purpose**: Sequelize CLI configuration for migrations
- **Key Features**:
  - Separate configurations for development and production
  - Uses environment variables for credentials
  - Supports connection pooling in production mode

### 2. Database Layer (`src/migrations/` & `src/models/`)

#### Migration: `20251019000001-create-baby-names.js`
- **Purpose**: Creates the `baby_names` table schema
- **Schema Definition**:
  - `id`: Auto-incrementing primary key
  - `name`: VARCHAR(100) - Baby name
  - `sex`: ENUM('M', 'F') - Gender
  - `synced_to_hubspot`: BOOLEAN - Sync status flag
  - `hubspot_contact_id`: VARCHAR(50) - HubSpot contact ID
  - `created_at`: DATETIME - Record creation timestamp
  - `updated_at`: DATETIME - Auto-updated timestamp
- **Indexes**:
  - Index on `name` for faster lookups
  - Index on `sex` for gender-based queries
  - Index on `synced_to_hubspot` for efficient sync checks

#### Model: `BabyName.ts`
- **Purpose**: Sequelize ORM model for baby names
- **Key Features**:
  - TypeScript interfaces for type safety
  - Field mappings (camelCase to snake_case)
  - Automatic timestamp management
  - Validation rules for data integrity

### 3. Service Layer (`src/services/`)

#### `KaggleDownloader.ts`
**Purpose**: Automates Kaggle login and dataset download using Playwright

**Key Methods**:

1. **`initialize()`**
   - Launches Chromium browser (headless or visible)
   - Creates browser context with download capabilities
   - Configures downloads path

2. **`login()`**
   - Navigates to Kaggle login page
   - Fills in email and password from environment variables
   - Submits login form
   - Waits for successful authentication
   - Handles login errors gracefully

3. **`downloadDataset()`**
   - Navigates to specific dataset URL
   - Locates download button using multiple selectors
   - Triggers file download
   - Waits for download completion
   - Returns downloaded file path

4. **`run()`**
   - Orchestrates the full download process
   - Ensures browser cleanup in finally block
   - Returns path to downloaded CSV file

**Error Handling**:
- Validates environment variables
- Handles missing login elements
- Provides detailed error messages
- Ensures browser cleanup on failure

#### `CsvParser.ts`
**Purpose**: Parses CSV files and stores data in MySQL database

**Key Methods**:

1. **`parseAndStore(filePath: string)`**
   - Streams CSV file for memory efficiency
   - Extracts `Name` and `Sex` fields (handles multiple column name variations)
   - Normalizes sex values (Male/M → M, Female/F → F)
   - Removes duplicates using Map data structure
   - Performs batch inserts (1000 records per batch)
   - Returns total count of stored records

2. **`getUnsyncedRecords(limit: number)`**
   - Fetches records where `syncedToHubspot = false`
   - Limits result set for batch processing
   - Returns array of BabyName model instances

3. **`markAsSynced(id: number, hubspotContactId: string)`**
   - Updates record sync status
   - Stores HubSpot contact ID for reference
   - Used after successful sync to HubSpot

**Data Processing**:
- Handles various CSV column naming conventions
- Validates data before insertion
- Logs progress every 10,000 rows
- Uses `ignoreDuplicates` option for idempotency

#### `HubspotSync.ts`
**Purpose**: Syncs database records to HubSpot CRM as contacts

**Key Methods**:

1. **`constructor()`**
   - Initializes HubSpot API client with access token
   - Validates token presence
   - Sets batch size for rate limiting

2. **`syncContacts(records: BabyName[])`**
   - Processes records in batches (10 per batch)
   - Creates HubSpot contacts via API
   - Updates database sync status
   - Implements 1-second delay between batches
   - Returns count of successfully synced contacts

3. **`createContact(record: BabyName)`**
   - Maps database fields to HubSpot properties
   - Generates unique email addresses (required by HubSpot)
   - Sets firstname, lastname, and gender properties
   - Handles duplicate contact errors gracefully
   - Returns created contact with ID

4. **`syncAllUnsynced(batchSize: number)`**
   - Fetches unsynced records in batches
   - Continues until no more unsynced records
   - Tracks total synced count
   - Provides progress updates

5. **`testConnection()`**
   - Validates HubSpot API credentials
   - Tests API connectivity
   - Returns boolean success status

**Rate Limiting**:
- Batch size of 10 contacts per batch
- 1-second delay between batches
- Prevents API throttling

**Error Handling**:
- Catches and logs individual contact failures
- Continues processing on errors
- Handles duplicate email errors
- Provides detailed error messages

### 4. Main Orchestration (`src/index.ts`)

**Purpose**: Coordinates the entire pipeline execution

**Pipeline Steps**:

1. **Database Connection Test**
   - Authenticates with MySQL
   - Verifies database accessibility
   - Exits on connection failure

2. **Kaggle Download**
   - Initializes KaggleDownloader
   - Executes login and download
   - Returns CSV file path

3. **CSV Parsing & Storage**
   - Initializes CsvParser
   - Parses downloaded CSV
   - Stores records in database
   - Returns record count

4. **HubSpot Connection Test**
   - Initializes HubspotSync
   - Tests API connectivity
   - Validates access token

5. **Data Synchronization**
   - Syncs unsynced records to HubSpot
   - Processes in batches of 50
   - Returns synced count

6. **Cleanup**
   - Closes database connection
   - Displays summary statistics
   - Exits with appropriate status code

**Error Handling**:
- Try-catch wrapper around entire pipeline
- Detailed error logging with stack traces
- Graceful cleanup in finally block
- Non-zero exit code on failure

### 5. Utility Layer (`src/utils/`)

#### `logger.ts`
**Purpose**: Provides consistent logging interface

**Methods**:
- `info()`: Informational messages
- `error()`: Error messages with optional error object
- `warn()`: Warning messages
- `success()`: Success messages

**Features**:
- Timestamp prefixing
- Log level indicators
- Consistent formatting

## 🔄 Data Flow

```
1. Kaggle Website
   ↓ (Playwright automation)
2. CSV File (downloads/)
   ↓ (csv-parser streaming)
3. In-Memory Processing
   ↓ (Deduplication & validation)
4. MySQL Database (baby_names table)
   ↓ (Batch fetching)
5. HubSpot API
   ↓ (Contact creation)
6. HubSpot CRM (Contacts)
```

## 🎯 Design Patterns Used

### 1. **Service Layer Pattern**
- Separates business logic into dedicated service classes
- Each service has a single responsibility
- Easy to test and maintain

### 2. **Repository Pattern**
- Sequelize ORM acts as repository
- Abstracts database operations
- Provides clean data access layer

### 3. **Factory Pattern**
- Model initialization in Sequelize
- Browser context creation in Playwright

### 4. **Batch Processing Pattern**
- Database inserts in batches of 1000
- HubSpot syncs in batches of 10
- Optimizes performance and respects rate limits

### 5. **Error Handling Pattern**
- Try-catch blocks at service boundaries
- Graceful degradation on failures
- Detailed error logging

## 🔐 Security Considerations

### 1. **Credential Management**
- All sensitive data in `.env` file
- Environment variables never committed
- `.env.example` provides template

### 2. **SQL Injection Prevention**
- Sequelize ORM uses parameterized queries
- No raw SQL string concatenation
- Built-in input sanitization

### 3. **API Security**
- HubSpot access token in environment variable
- Token never logged or exposed
- Secure HTTPS communication

## ⚡ Performance Optimizations

### 1. **Streaming CSV Parsing**
- Uses `csv-parser` with streams
- Processes large files without loading entire file into memory
- Memory-efficient for datasets with millions of rows

### 2. **Batch Database Operations**
- `bulkCreate()` for inserting 1000 records at once
- Reduces database round trips
- Significantly faster than individual inserts

### 3. **Database Indexing**
- Indexes on frequently queried columns
- Speeds up lookups and filtering
- Optimizes sync status checks

### 4. **Connection Pooling**
- Reuses database connections
- Reduces connection overhead
- Configurable pool size

### 5. **Duplicate Prevention**
- Uses Map for O(1) duplicate checking
- Prevents duplicate inserts
- Reduces database load

## 🧪 Testing Approach

### Unit Testing Strategy
- Mock external dependencies (Playwright, HubSpot API)
- Test individual methods in isolation
- Verify error handling paths

### Integration Testing Strategy
- Use Testcontainers for MySQL
- Test database operations end-to-end
- Verify data integrity

### E2E Testing Strategy
- Test complete pipeline with sample data
- Verify all components work together
- Use test HubSpot account

## 📊 Monitoring Points

### Key Metrics to Track
1. **Pipeline Execution Time**: Total time from start to finish
2. **Records Processed**: Count of records stored in database
3. **Sync Success Rate**: Percentage of successful HubSpot syncs
4. **Error Rate**: Number of errors per execution
5. **API Response Time**: HubSpot API latency
6. **Database Query Time**: Time for database operations

### Log Levels
- **INFO**: Normal operation messages
- **WARN**: Non-critical issues
- **ERROR**: Failures requiring attention
- **SUCCESS**: Successful completions

## 🔧 Configuration Options

### Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| KAGGLE_EMAIL | Kaggle login email | Yes | - |
| KAGGLE_PASSWORD | Kaggle login password | Yes | - |
| DB_HOST | MySQL host | Yes | localhost |
| DB_PORT | MySQL port | No | 3306 |
| DB_NAME | Database name | Yes | kaggle_hubspot_db |
| DB_USER | Database user | Yes | root |
| DB_PASSWORD | Database password | Yes | - |
| HUBSPOT_ACCESS_TOKEN | HubSpot API token | Yes | - |
| DOWNLOAD_PATH | CSV download directory | No | ./downloads |
| HEADLESS | Run browser in headless mode | No | true |

## 🚀 Extensibility

### Adding New Data Sources
1. Create new service class (e.g., `DataSourceDownloader.ts`)
2. Implement download method
3. Update main orchestration in `index.ts`

### Adding New Destinations
1. Create new service class (e.g., `SalesforceSync.ts`)
2. Implement sync methods
3. Add to pipeline in `index.ts`

### Custom Data Transformations
1. Add transformation logic in `CsvParser.ts`
2. Update model if new fields needed
3. Create migration for schema changes

## 📝 Code Quality Standards

- **TypeScript**: Strict mode enabled
- **Linting**: ESLint with recommended rules
- **Formatting**: Prettier for consistent style
- **Comments**: JSDoc for public methods
- **Naming**: Descriptive variable and function names
- **Error Messages**: Clear and actionable

## 🎓 Learning Resources

- [Playwright Documentation](https://playwright.dev/)
- [Sequelize ORM Guide](https://sequelize.org/)
- [HubSpot API Reference](https://developers.hubspot.com/docs/api/crm/contacts)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)
