import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  // A placeholder, which the app stores don't accept. Choose the real one before
  // publishing, or before keeping real records: a new ID is a new, empty app.
  // It is also in the android and ios folders (see README.md).
  appId: 'com.example.babytracker',
  appName: 'Baby Tracker',
  webDir: 'dist',
  plugins: {
    CapacitorSQLite: {
      // The database is readable, so it must stay out of iCloud and computer
      // backups (P7). Android's rules are in data_extraction_rules.xml.
      iosDatabaseLocation: 'Library/CapacitorDatabase',
      iosExcludeFromBackup: true,
      iosIsEncryption: false,
      androidIsEncryption: false,
    },
  },
}

export default config
