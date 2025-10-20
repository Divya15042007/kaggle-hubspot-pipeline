import * as fs from 'fs';
import csvParser from 'csv-parser';
import BabyName, { BabyNameAttributes } from '../models/BabyName';

export interface CsvRow {
  Name?: string;
  name?: string;
  Sex?: string;
  sex?: string;
  Gender?: string;
  gender?: string;
  [key: string]: any;
}

export class CsvParser {
  async parseAndStore(filePath: string): Promise<number> {
    console.log('📊 Parsing CSV file and storing in database...');
    
    if (!fs.existsSync(filePath)) {
      throw new Error(`File not found: ${filePath}`);
    }

    const records: BabyNameAttributes[] = [];
    const uniqueRecords = new Map<string, BabyNameAttributes>();

    return new Promise((resolve, reject) => {
      let rowCount = 0;

      fs.createReadStream(filePath)
        .pipe(csvParser())
        .on('data', (row: CsvRow) => {
          rowCount++;

          // Extract name (try different possible column names)
          const name = row.Name || row.name || row.NAME;
          
          // Extract sex (try different possible column names)
          let sex = row.Sex || row.sex || row.SEX || row.Gender || row.gender || row.GENDER;
          
          if (name && sex) {
            // Normalize sex to 'M' or 'F'
            sex = sex.toString().toUpperCase().trim();
            if (sex === 'MALE' || sex === 'M') {
              sex = 'M';
            } else if (sex === 'FEMALE' || sex === 'F') {
              sex = 'F';
            } else {
              // Skip invalid sex values
              return;
            }

            // Create a unique key to avoid duplicates
            const key = `${name.trim()}-${sex}`;
            
            if (!uniqueRecords.has(key)) {
              uniqueRecords.set(key, {
                name: name.trim(),
                sex: sex as 'M' | 'F',
                syncedToHubspot: false,
              });
            }
          }

          // Log progress every 10000 rows
          if (rowCount % 10000 === 0) {
            console.log(`  ⏳ Processed ${rowCount} rows...`);
          }
        })
        .on('end', async () => {
          console.log(`  ✓ CSV parsing complete. Total rows: ${rowCount}`);
          console.log(`  ✓ Unique name-sex combinations: ${uniqueRecords.size}`);

          try {
            // Convert map to array
            const recordsArray = Array.from(uniqueRecords.values());

            // Store in database in batches
            const batchSize = 1000;
            let storedCount = 0;

            for (let i = 0; i < recordsArray.length; i += batchSize) {
              const batch = recordsArray.slice(i, i + batchSize);
              
              await BabyName.bulkCreate(batch, {
                ignoreDuplicates: true,
                validate: true,
              });

              storedCount += batch.length;
              console.log(`  ⏳ Stored ${storedCount}/${recordsArray.length} records...`);
            }

            console.log(`✓ Successfully stored ${storedCount} records in database`);
            resolve(storedCount);
          } catch (error) {
            console.error('❌ Error storing records in database:', error);
            reject(error);
          }
        })
        .on('error', (error: any) => {
          console.error('❌ Error parsing CSV:', error);
          reject(error);
        });
    });
  }

  async getUnsyncedRecords(limit: number = 100): Promise<BabyName[]> {
    return await BabyName.findAll({
      where: {
        syncedToHubspot: false,
      },
      limit: limit,
    });
  }

  async markAsSynced(id: number, hubspotContactId: string): Promise<void> {
    await BabyName.update(
      {
        syncedToHubspot: true,
        hubspotContactId: hubspotContactId,
      },
      {
        where: { id },
      }
    );
  }
}
