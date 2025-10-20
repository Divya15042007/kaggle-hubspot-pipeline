# 🚀 How to Run - Simple Guide

## ⚡ Quick Start (3 Steps)

### Step 1: Configure Environment

Edit your `.env` file:

```env
# Kaggle Credentials
KAGGLE_EMAIL=your_kaggle_email@example.com
KAGGLE_PASSWORD=your_kaggle_password

# MySQL Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=kaggle_hubspot_dbb
DB_USER=root
DB_PASSWORD=your_mysql_password

# HubSpot API
HUBSPOT_ACCESS_TOKEN=your_hubspot_token

# Application Settings
DOWNLOAD_PATH=./downloads
HEADLESS=false  # Set to false to SEE the browser!
```

### Step 2: Setup Database

```bash
# Create database
mysql -u root -p -e "CREATE DATABASE kaggle_hubspot_dbb;"

# Run migrations
npm run migrate
```

### Step 3: Run the Pipeline

```bash
# Build the project
npm run build

# Run it!
npm start
```

**You'll see the browser open and watch it work!**

---

## 📊 What Happens

1. ✅ Browser opens (if HEADLESS=false)
2. ✅ Navigates to Kaggle login page
3. ✅ Enters your credentials automatically
4. ✅ Downloads the CSV file
5. ✅ Parses and stores data in MySQL
6. ✅ Syncs contacts to HubSpot

---

## 🐛 Troubleshooting

### Browser Closes Immediately?
- Check your Kaggle credentials in `.env`
- Make sure your Kaggle account doesn't have 2FA enabled
- Look at the screenshot files created (kaggle-*.png)

### Database Connection Error?
```bash
# Make sure MySQL is running
net start MySQL80

# Check database exists
mysql -u root -p -e "SHOW DATABASES;"
```

### HubSpot Error?
- Verify your HubSpot access token
- Check token has correct permissions:
  - crm.objects.contacts.read
  - crm.objects.contacts.write

---

## 📝 Commands

```bash
# Build
npm run build

# Run
npm start

# Database migrations
npm run migrate
npm run migrate:undo
```

---

## 🎯 Success!

When it works, you'll see:
- ✅ Database connection established
- ✅ Browser opens and logs in
- ✅ CSV file downloaded
- ✅ Records stored in database
- ✅ Contacts synced to HubSpot

---

## 📸 Screenshots

The system saves screenshots for debugging:
- `kaggle-page-loaded.png` - Login page
- `kaggle-before-submit.png` - Before clicking submit
- `kaggle-login-error.png` - If login fails

Check these if something goes wrong!

---

**🎉 That's it! Your pipeline is ready to run!**
