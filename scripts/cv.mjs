/** Rebuild the reader images and the assistant's CV passages from the supplied public PDF. */
import { execFileSync } from 'node:child_process';
import { extractDocuments, root } from './ask-ai/documents.mjs';

const args = ['scripts/documents.mjs', 'public-cv'];
if (process.argv.includes('--force')) args.push('--force');
execFileSync(process.execPath, args, { cwd: root, stdio: 'inherit' });
extractDocuments({ onlyCv: true });
