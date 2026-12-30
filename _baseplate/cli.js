#!/usr/bin/env node

const { execFileSync } = require('child_process');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');

const REPO = 'https://github.com/lunaroyster/baseplate';

function git(args, cwd) {
  execFileSync('git', args, { stdio: 'inherit', cwd });
}

function edit(file, change) {
  fs.writeFileSync(file, change(fs.readFileSync(file, 'utf8')));
}

// Turns a folder name into a valid package name: "My App" -> "my-app"
function toPackageName(folder) {
  const name = folder.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
  return name || 'baseplate-project';
}

function cloneBaseplate(targetDir) {
  console.log(`Cloning baseplate into ${targetDir}...`);
  git(['clone', '--quiet', '--depth', '1', REPO, targetDir]);

  // Neither the template's history nor this CLI belong in the new project
  fs.rmSync(path.join(targetDir, '.git'), { recursive: true, force: true });
  fs.rmSync(path.join(targetDir, '_baseplate'), { recursive: true, force: true });
}

function nameProject(targetDir, name) {
  edit(path.join(targetDir, 'package.json'), (json) => {
    const { bin, author, ...pkg } = JSON.parse(json);
    return JSON.stringify({ ...pkg, name }, null, 2) + '\n';
  });

  // Otherwise every project would share one database container
  edit(path.join(targetDir, 'next', 'start-database.sh'), (script) =>
    script.replace('baseplate-app-postgres', `${name}-postgres`)
  );
}

function createEnv(targetDir) {
  const secret = crypto.randomBytes(32).toString('base64');
  fs.copyFileSync(path.join(targetDir, '.env.example'), path.join(targetDir, '.env'));
  edit(path.join(targetDir, '.env'), (env) =>
    env.replace('BETTER_AUTH_SECRET=""', `BETTER_AUTH_SECRET="${secret}"`)
  );
}

function gitInit(targetDir) {
  git(['init', '--quiet'], targetDir);
  git(['add', '.'], targetDir);
  git(['commit', '--quiet', '-m', 'Initial commit'], targetDir);
}

function main() {
  const target = process.argv[2] || '.';
  const fullpath = path.resolve(target);

  if (fs.existsSync(fullpath) && fs.readdirSync(fullpath).length > 0) {
    console.error(`Target directory ${target} is not empty!`);
    process.exit(1);
  }

  try {
    cloneBaseplate(fullpath);
    nameProject(fullpath, toPackageName(path.basename(fullpath)));
    createEnv(fullpath);
    gitInit(fullpath);
  } catch (error) {
    console.error('Failed to create the project:', error.message);
    process.exit(1);
  }

  console.log(`\nCreated ${fullpath}\n\nNext steps:`);
  if (target !== '.') console.log(`  cd "${target}"`);
  console.log('  pnpm install\n  pnpm next:dev');
}

main();
