// Puts app/site (privacy policy, account deletion page, app-ads.txt) online at https://<project id>.web.app
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const gs = path.join(root, 'android', 'app', 'google-services.json');
if (!fs.existsSync(gs)) { console.error('Put google-services.json in android/app first.'); process.exit(1); }
const id = JSON.parse(fs.readFileSync(gs, 'utf8')).project_info.project_id;
if (!/^[a-z0-9-]+$/.test(id)) { console.error('Unexpected Firebase project id.'); process.exit(1); }
const run = args => spawnSync('npx -y firebase-tools ' + args, { cwd: root, stdio: 'inherit', shell: true }).status;
if (run('login')) process.exit(1);
if (run(`deploy --only hosting --project ${id}`)) process.exit(1);
console.log(`\nPrivacy policy:  https://${id}.web.app/privacy.html\nDelete account:  https://${id}.web.app/delete-account.html\nWebsite:         https://${id}.web.app`);
