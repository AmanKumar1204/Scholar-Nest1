import { Octokit } from '@octokit/rest';
import * as fs from 'fs';
import * as path from 'path';

let connectionSettings: any;

async function getAccessToken() {
  if (connectionSettings && connectionSettings.settings.expires_at && new Date(connectionSettings.settings.expires_at).getTime() > Date.now()) {
    return connectionSettings.settings.access_token;
  }
  
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=github',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  const accessToken = connectionSettings?.settings?.access_token || connectionSettings.settings?.oauth?.credentials?.access_token;

  if (!connectionSettings || !accessToken) {
    throw new Error('GitHub not connected');
  }
  return accessToken;
}

async function getUncachableGitHubClient() {
  const accessToken = await getAccessToken();
  return new Octokit({ auth: accessToken });
}

const REPO_OWNER = 'AmanKumar1204';
const REPO_NAME = 'scholar-nest';

const ignorePatterns = [
  'node_modules',
  '.next',
  '.git',
  '.env',
  '.env.local',
  '.env.development.local',
  '.env.test.local',
  '.env.production.local',
  'coverage',
  '.pnp',
  '.yarn',
  'out',
  'build',
  '.DS_Store',
  '*.pem',
  'npm-debug.log',
  'yarn-debug.log',
  'yarn-error.log',
  '.pnpm-debug.log',
  '.vercel',
  '*.tsbuildinfo',
  'scripts/push-to-github.ts',
  '.cache',
  '.local',
  '.config',
  '.upm',
  'attached_assets',
  'replit.md',
  '.replit',
  'replit.nix',
];

function shouldIgnore(filePath: string): boolean {
  const normalizedPath = filePath.replace(/\\/g, '/');
  
  for (const pattern of ignorePatterns) {
    if (pattern.startsWith('*')) {
      const ext = pattern.slice(1);
      if (normalizedPath.endsWith(ext)) return true;
    } else if (normalizedPath.includes(pattern)) {
      return true;
    }
  }
  return false;
}

function getAllFiles(dirPath: string, arrayOfFiles: string[] = []): string[] {
  const files = fs.readdirSync(dirPath);

  files.forEach((file) => {
    const fullPath = path.join(dirPath, file);
    const relativePath = path.relative('.', fullPath);
    
    if (shouldIgnore(relativePath)) {
      return;
    }

    if (fs.statSync(fullPath).isDirectory()) {
      getAllFiles(fullPath, arrayOfFiles);
    } else {
      arrayOfFiles.push(relativePath);
    }
  });

  return arrayOfFiles;
}

function isBinaryFile(filePath: string): boolean {
  const binaryExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.ico', '.pdf', '.woff', '.woff2', '.ttf', '.eot', '.mp3', '.mp4', '.webp', '.svg'];
  const ext = path.extname(filePath).toLowerCase();
  return binaryExtensions.includes(ext);
}

async function main() {
  console.log('Starting GitHub push...\n');
  
  try {
    const octokit = await getUncachableGitHubClient();
    console.log('Connected to GitHub\n');

    const files = getAllFiles('.');
    console.log(`Found ${files.length} files to upload\n`);

    console.log('Creating file blobs...');
    const blobs: { path: string; sha: string; mode: string; type: string }[] = [];
    
    for (const file of files) {
      try {
        const content = fs.readFileSync(file);
        const isBinary = isBinaryFile(file);
        
        const blobResponse = await octokit.git.createBlob({
          owner: REPO_OWNER,
          repo: REPO_NAME,
          content: isBinary ? content.toString('base64') : content.toString('utf8'),
          encoding: isBinary ? 'base64' : 'utf-8',
        });

        blobs.push({
          path: file.replace(/\\/g, '/'),
          sha: blobResponse.data.sha,
          mode: '100644',
          type: 'blob',
        });
        
        process.stdout.write('.');
      } catch (error: any) {
        console.error(`\nError uploading ${file}:`, error.message);
      }
    }
    
    console.log('\n\nAll blobs created\n');

    console.log('Creating tree...');
    const treeResponse = await octokit.git.createTree({
      owner: REPO_OWNER,
      repo: REPO_NAME,
      tree: blobs as any,
    });
    console.log('Tree created\n');

    console.log('Creating commit...');
    const commitResponse = await octokit.git.createCommit({
      owner: REPO_OWNER,
      repo: REPO_NAME,
      message: 'Add forgot password functionality with secure email-based password reset',
      tree: treeResponse.data.sha,
      parents: [],
    });
    console.log('Commit created\n');

    console.log('Updating main branch...');
    await octokit.git.updateRef({
      owner: REPO_OWNER,
      repo: REPO_NAME,
      ref: 'heads/main',
      sha: commitResponse.data.sha,
      force: true,
    });
    
    console.log('\nSuccessfully pushed to GitHub!');
    console.log(`View your repo: https://github.com/${REPO_OWNER}/${REPO_NAME}`);
    
  } catch (error: any) {
    console.error('Error:', error.message);
    if (error.status === 404) {
      console.log('\nMake sure the repository exists and you have write access.');
    }
  }
}

main();
