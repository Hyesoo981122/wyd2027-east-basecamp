import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const apiDir = path.join(rootDir, 'src', 'app', 'api');
const backupDir = path.join(rootDir, '.gh-pages-api-backup');
const nextDir = path.join(rootDir, '.next');
const outDir = path.join(rootDir, 'out');

let movedApi = false;

function restoreApiDir() {
  if (movedApi && fs.existsSync(backupDir)) {
    fs.renameSync(backupDir, apiDir);
    movedApi = false;
  }
}

process.on('SIGINT', () => {
  restoreApiDir();
  process.exit(130);
});

process.on('SIGTERM', () => {
  restoreApiDir();
  process.exit(143);
});

try {
  if (fs.existsSync(nextDir)) {
    fs.rmSync(nextDir, { recursive: true, force: true });
  }
  if (fs.existsSync(outDir)) {
    fs.rmSync(outDir, { recursive: true, force: true });
  }

  if (fs.existsSync(apiDir)) {
    if (fs.existsSync(backupDir)) {
      fs.rmSync(backupDir, { recursive: true, force: true });
    }
    fs.renameSync(apiDir, backupDir);
    movedApi = true;
  }

  execSync('npm run build', {
    cwd: rootDir,
    stdio: 'inherit',
    env: {
      ...process.env,
      GITHUB_PAGES: 'true',
      GITHUB_PAGES_BASE_PATH: process.env.GITHUB_PAGES_BASE_PATH || '/wyd-2027',
    },
  });

  if (fs.existsSync(outDir)) {
    fs.writeFileSync(path.join(outDir, '.nojekyll'), '');
  }
} finally {
  restoreApiDir();
}
