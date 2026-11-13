
require('dotenv').config();

const { spawnSync } = require('child_process');

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is missing!');
  process.exit(1);
}

const result = spawnSync(
  'pg_restore',
  [
    '--no-owner',
    '--no-acl',
    '--verbose',
    '-d',
    process.env.DATABASE_URL,
    'unicore_backup.dump',
  ],
  { stdio: 'inherit' }
);

if (result.status === 0) {
  console.log('UniCore database restored successfully!');
} else {
  console.error('Restore failed:', result.status);
}
