import dotenv from 'dotenv';
import client from '../config/redis.js';

dotenv.config();

// All counter keys written before the `stats:` prefix existed.
// Service caches never match these patterns (they end in an entity name,
// never `:created/:updated/:deleted/:logged-in/:login/:user/:<date>`).
const PATTERNS = [
  'user:*:created:*',
  'user:*:updated:*',
  'user:*:deleted:*',
  'user:*:logged-in:*',
  'user:*:login:*',
  'user:*:user:*',
];

const commit = process.argv.includes('--commit');

async function main() {
  if (!client.isOpen) await client.connect();

  const keys = new Set<string>();
  for (const pattern of PATTERNS) {
    for await (const key of client.scanIterator({ MATCH: pattern, COUNT: 100 })) {
      if (Array.isArray(key)) {
        key.forEach((k) => keys.add(k));
      } else {
        keys.add(key as string);
      }
    }
  }

  const all = [...keys];
  if (all.length === 0) {
    console.log('No legacy counter keys found.');
  } else {
    console.log(`Found ${all.length} legacy counter key(s):`);
    all.forEach((k) => console.log(`  ${k}`));
    if (commit) {
      for (const key of all) {
        await client.del(key);
      }
      console.log(`Deleted ${all.length} key(s).`);
    } else {
      console.log('Dry run - re-run with --commit to delete.');
    }
  }

  await client.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
