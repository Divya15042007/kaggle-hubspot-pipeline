# Quick Start Guide

Get the Kaggle to HubSpot pipeline running in 10 minutes!

## ⚡ Fast Setup (10 Minutes)

### 1. Install Prerequisites (3 min)

**Node.js:**
```bash
# Download and install from nodejs.org
node --version  # Should be v16+
```

**MySQL:**
```bash
# Download and install from mysql.com
mysql --version  # Should be v8.0+
```

### 2. Install Dependencies (2 min)

```bash
cd kaggle-hubspot-pipeline
npm install
npx playwright install chromium
```

### 3. Configure Environment (2 min)

```bash
# Copy template
copy .env.example .env

# Edit .env with your credentials:
# - KAGGLE_EMAIL
# - KAGGLE_PASSWORD
# - DB_PASSWORD
# - HUBSPOT_ACCESS_TOKEN
```

**Get HubSpot Token:**
1. Go to [HubSpot Settings](https://app.hubspot.com/settings) → Integrations → Private Apps
2. Create app with `crm.objects.contacts.read` and `crm.objects.contacts.write` scopes
3. Copy access token to `.env`

### 4. Setup Database (1 min)

```bash
mysql -u root -p -e "CREATE DATABASE kaggle_hubspot_db;"
npm run migrate
```

### 5. Run Pipeline (2 min)

```bash
npm run build
npm start
```

## 🎯 Expected Output

```
🚀 Starting Kaggle to HubSpot Pipeline
✓ Database connection established
✓ File downloaded successfully
✓ Successfully stored 15000 records
✓ HubSpot API connection successful
✓ Successfully synced 50 contacts
✅ Pipeline completed successfully!
```

## 🔧 Troubleshooting

| Issue | Quick Fix |
|-------|-----------|
| MySQL connection error | Check MySQL is running: `net start MySQL80` |
| Kaggle login fails | Verify credentials in `.env` |
| HubSpot 401 error | Check access token and permissions |
| Module not found | Run `npm install` again |

## 📚 Next Steps

- Read [README.md](./README.md) for detailed overview
- Check [SETUP_GUIDE.md](./SETUP_GUIDE.md) for comprehensive setup
- Review [CODE_DESCRIPTION.md](./CODE_DESCRIPTION.md) to understand the code
- See [PRODUCTION_RECOMMENDATIONS.md](./PRODUCTION_RECOMMENDATIONS.md) for deployment

## 💡 Tips

- Use `HEADLESS=false` in `.env` to see browser in action
- Check `downloads/` folder for CSV files
- View contacts in HubSpot dashboard after sync
- Run multiple times safely - it's idempotent!

## ✅ Success Checklist

- [ ] Node.js and MySQL installed
- [ ] Dependencies installed (`npm install`)
- [ ] `.env` file configured with all credentials
- [ ] Database created and migrated
- [ ] Pipeline runs without errors
- [ ] Contacts visible in HubSpot

---

**Need help?** Check the full [SETUP_GUIDE.md](./SETUP_GUIDE.md) for detailed instructions.
