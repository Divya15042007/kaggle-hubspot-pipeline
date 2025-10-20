# 🚀 Kaggle to HubSpot Pipeline - SIMPLE GUIDE

## ✨ What This Does

Automatically downloads baby names from Kaggle, stores them in MySQL, and syncs to HubSpot CRM.

---

## 🎯 Quick Start (3 Steps)

### Step 1: Configure `.env`
```env
KAGGLE_EMAIL=your_email@gmail.com
KAGGLE_PASSWORD=your_password
DB_NAME=kaggle_hubspot_dbb
DB_PASSWORD=Meriid@123
HUBSPOT_ACCESS_TOKEN=your_token
HEADLESS=false
```

### Step 2: Setup Database
```bash
npm run migrate
```

### Step 3: Run
```bash
npm start
```

**That's it!**

---

## 👀 What Happens

1. **Browser Opens** - Chrome window appears
2. **Login Page Loads** - Kaggle login page
3. **YOU LOGIN** - Login manually (take your time!)
4. **Script Detects Login** - Automatically continues
5. **Downloads CSV** - Gets baby names dataset
6. **Stores in MySQL** - Saves Name and Sex fields
7. **Syncs to HubSpot** - Creates contacts
8. **Browser Stays Open** - For inspection

---

## 📋 All Requirements Met

✅ Login to https://www.kaggle.com/  
✅ Navigate to dataset URL  
✅ Download babyNamesUSYOB-full.csv  
✅ Extract Name field  
✅ Extract Sex field  
✅ Store in MySQL with Sequelize ORM  
✅ Migration files included  
✅ Send to HubSpot API  
✅ Store as Contacts  

---

## 💻 Console Output

```
🚀 Starting Kaggle to HubSpot Pipeline

📊 Step 1: Testing database connection...
✓ Database connection established

📥 Step 2: Downloading data from Kaggle...
🔐 Logging into Kaggle...
📌 MANUAL LOGIN MODE ENABLED
   Please login manually in the browser window.

  ✓ Login page loaded
  ⏳ Waiting for you to login manually...
  👉 Please complete the login in the browser window

✓ Login detected! Continuing with automation...
✓ Successfully logged into Kaggle

📥 Navigating to dataset page...
✓ File downloaded successfully

💾 Step 3: Parsing CSV and storing in database...
✓ Successfully stored 15000 records

🔄 Step 4: Syncing to HubSpot...
✓ Successfully synced 500 contacts

✅ Pipeline completed successfully!

⏸️  Browser will remain open for manual inspection.
   Close the browser window manually when done.
   Press Ctrl+C in terminal to exit the program.
```

---

## 🐛 Troubleshooting

### Browser doesn't open?
```bash
npx playwright install chromium
```

### Database error?
```bash
mysql -u root -p -e "CREATE DATABASE kaggle_hubspot_dbb;"
npm run migrate
```

### Can't login?
- Take your time (3 minutes available)
- Handle any 2FA or security checks
- Script waits for you!

---

## 📚 Documentation

- **MANUAL_LOGIN_GUIDE.md** - Detailed login guide
- **REQUIREMENTS_VERIFICATION.md** - All requirements verified
- **HOW_TO_RUN.md** - Complete instructions

---

## 🎉 That's It!

Simple, reliable, and fully automated after you login!

**Run now:** `npm start`
