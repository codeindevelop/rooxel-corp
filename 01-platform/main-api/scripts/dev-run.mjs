#!/usr/bin/env node
/**
 * ROOXEL Main API — Development Launcher
 * 
 * This script starts the complete development environment for ROOXEL Main API.
 * It performs safety checks before launching Docker Compose.
 * 
 * Usage: npm run dev:run
 */

import { spawn, execFile } from 'child_process';
import { promises as fs } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// ─── Configuration ────────────────────────────────────────────────────────

const PROJECT_ROOT = resolve(__dirname, '..');
const DEPLOY_DIR = resolve(PROJECT_ROOT, 'deploy/development');
const COMPOSE_FILE = resolve(DEPLOY_DIR, 'compose.yaml');
const ENV_FILE = resolve(DEPLOY_DIR, '.env');
const ENV_EXAMPLE_FILE = resolve(DEPLOY_DIR, '.env.example');

const NETWORK_NAME = 'main-api-dev-network';
const COMPOSE_PROJECT_NAME = 'rooxel-main-api-dev';

const REQUIRED_DOCKER_VERSION = '20.0.0';
const REQUIRED_COMPOSE_VERSION = '2.0.0';

// ─── Colors ───────────────────────────────────────────────────────────────

const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m',
};

function colorize(color, text) {
  return `${color}${text}${colors.reset}`;
}

function logInfo(message) { console.log(colorize(colors.blue, 'ℹ ') + message); }
function logSuccess(message) { console.log(colorize(colors.green, '✓ ') + message); }
function logWarn(message) { console.log(colorize(colors.yellow, '⚠ ') + message); }
function logError(message) { console.error(colorize(colors.red, '✗ ') + message); }
function logStep(message) { console.log(colorize(colors.cyan, '▶ ') + colorize(colors.bright, message)); }

// ─── Utility Functions ────────────────────────────────────────────────────

function runCommand(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      stdio: options.stdio ?? 'pipe',
      cwd: options.cwd ?? PROJECT_ROOT,
      env: { ...process.env, ...options.env },
    });

    let stdout = '';
    let stderr = '';

    if (child.stdout) {
      child.stdout.on('data', (data) => { stdout += data.toString(); });
    }
    if (child.stderr) {
      child.stderr.on('data', (data) => { stderr += data.toString(); });
    }

    child.on('close', (code) => {
      if (code === 0) {
        resolve({ stdout, stderr, code });
      } else {
        reject(new Error(`Command failed with code ${code}: ${stderr || stdout}`));
      }
    });

    child.on('error', (err) => {
      reject(new Error(`Failed to spawn command: ${err.message}`));
    });
  });
}

async function checkFileExists(path) {
  try {
    await fs.access(path);
    return true;
  } catch {
    return false;
  }
}

async function readJsonFile(path) {
  const content = await fs.readFile(path, 'utf-8');
  return JSON.parse(content);
}

// ─── Validation Steps ────────────────────────────────────────────────────

async function step1_ResolveProjectRoot() {
  logStep('Step 1: Resolving project root');
  logInfo(`Project root: ${PROJECT_ROOT}`);
  logInfo(`Deploy directory: ${DEPLOY_DIR}`);
  logSuccess('Project root resolved');
}

async function step2_VerifyDockerCLI() {
  logStep('Step 2: Verifying Docker CLI');
  
  try {
    const { stdout } = await runCommand('docker', ['version', '--format', '{{.Server.Version}}']);
    const version = stdout.trim();
    logInfo(`Docker version: ${version}`);
    
    // Parse version
    const versionParts = version.split('.').map(Number);
    const requiredParts = REQUIRED_DOCKER_VERSION.split('.').map(Number);
    
    let meetsRequirement = false;
    for (let i = 0; i < Math.max(versionParts.length, requiredParts.length); i++) {
      const v = versionParts[i] ?? 0;
      const r = requiredParts[i] ?? 0;
      if (v > r) { meetsRequirement = true; break; }
      if (v < r) { meetsRequirement = false; break; }
    }
    
    if (!meetsRequirement) {
      logWarn(`Docker version ${version} may be older than recommended ${REQUIRED_DOCKER_VERSION}`);
    } else {
      logSuccess(`Docker CLI available (version ${version})`);
    }
  } catch (error) {
    logError('Docker CLI not found or not executable');
    logError('Please install Docker Desktop or Docker Engine');
    logError('Visit: https://docs.docker.com/get-docker/');
    process.exit(1);
  }
}

async function step3_VerifyDockerDaemon() {
  logStep('Step 3: Verifying Docker daemon');
  
  try {
    await runCommand('docker', ['info'], { stdio: 'ignore' });
    logSuccess('Docker daemon is running');
  } catch (error) {
    logError('Docker daemon is not running');
    logError('Please start Docker Desktop or Docker Engine');
    logError('On macOS: Open Docker Desktop application');
    logError('On Linux: sudo systemctl start docker');
    process.exit(1);
  }
}

async function step4_VerifyCompose() {
  logStep('Step 4: Verifying Docker Compose');
  
  try {
    const { stdout } = await runCommand('docker', ['compose', 'version', '--short']);
    const version = stdout.trim();
    logInfo(`Docker Compose version: ${version}`);
    
    // Check if it's v2+
    if (version.startsWith('v1.')) {
      logError('Docker Compose v1 is not supported. Please upgrade to v2+');
      process.exit(1);
    }
    
    logSuccess('Docker Compose v2+ available');
  } catch (error) {
    logError('Docker Compose not available');
    logError('Please install Docker Compose v2+ (included in Docker Desktop)');
    process.exit(1);
  }
}

async function step5_ValidateEnvFile() {
  logStep('Step 5: Validating environment file');
  
  const envExists = await checkFileExists(ENV_FILE);
  const envExampleExists = await checkFileExists(ENV_EXAMPLE_FILE);
  
  if (!envExists) {
    if (envExampleExists) {
      logWarn('Development .env file not found');
      logInfo('Create it from the example:');
      logInfo(`  cp ${ENV_EXAMPLE_FILE} ${ENV_FILE}`);
      logInfo('Then edit .env with your local configuration');
      logError('Environment file is required to continue');
      process.exit(1);
    } else {
      logError('Neither .env nor .env.example found in deploy/development/');
      process.exit(1);
    }
  }
  
  // Validate required variables
  const envContent = await fs.readFile(ENV_FILE, 'utf-8');
  const requiredVars = [
    'POSTGRES_PASSWORD',
    'REDIS_PASSWORD',
    'JWT_SECRET',
    'JWT_REFRESH_SECRET',
    'SESSION_SECRET',
    'ADMIN_SECRET',
  ];
  
  const missingVars = [];
  for (const varName of requiredVars) {
    const regex = new RegExp(`^${varName}=`, 'm');
    if (!regex.test(envContent)) {
      missingVars.push(varName);
    }
  }
  
  if (missingVars.length > 0) {
    logWarn(`Missing required environment variables: ${missingVars.join(', ')}`);
    logInfo('Please add them to your .env file');
  }
  
  logSuccess('Environment file validated');
}

async function step6_VerifyNetwork() {
  logStep('Step 6: Verifying Docker network');
  
  try {
    const { stdout } = await runCommand('docker', ['network', 'inspect', NETWORK_NAME], { stdio: ['ignore', 'pipe', 'ignore'] });
    const networks = JSON.parse(stdout);
    
    if (networks.length > 0) {
      const network = networks[0];
      logInfo(`Network "${NETWORK_NAME}" exists (ID: ${network.Id.slice(0, 12)})`);
      
      // Verify it's a bridge network
      if (network.Driver !== 'bridge') {
        logWarn(`Network uses driver "${network.Driver}" instead of "bridge"`);
      }
      
      logSuccess('Development network verified');
      return;
    }
  } catch (error) {
    // Network doesn't exist, will create it
  }
  
  // Create network
  logInfo(`Creating network "${NETWORK_NAME}"...`);
  try {
    await runCommand('docker', ['network', 'create', '--driver', 'bridge', NETWORK_NAME]);
    logSuccess(`Network "${NETWORK_NAME}" created`);
  } catch (error) {
    // Check if it was created concurrently
    try {
      await runCommand('docker', ['network', 'inspect', NETWORK_NAME], { stdio: 'ignore' });
      logSuccess(`Network "${NETWORK_NAME}" already exists (concurrent creation)`);
    } catch {
      logError(`Failed to create network: ${error.message}`);
      process.exit(1);
    }
  }
}

async function step7_StartEnvironment() {
  logStep('Step 7: Starting development environment');
  
  logInfo('Starting containers with Docker Compose...');
  logInfo(`Project: ${COMPOSE_PROJECT_NAME}`);
  logInfo(`Compose file: ${COMPOSE_FILE}`);
  logInfo(`Env file: ${ENV_FILE}`);
  
  try {
    const composeArgs = [
      'compose',
      '--project-name', COMPOSE_PROJECT_NAME,
      '--env-file', ENV_FILE,
      '-f', COMPOSE_FILE,
      '--profile', 'development',
      'up', '-d', '--build',
    ];
    
    // Use inherit stdio to show build output
    await runCommand('docker', composeArgs, { stdio: 'inherit' });
    
    logSuccess('Development environment started');
  } catch (error) {
    logError(`Failed to start environment: ${error.message}`);
    process.exit(1);
  }
}

async function step8_ReportStatus() {
  logStep('Step 8: Reporting status');
  
  try {
    // Wait a moment for containers to initialize
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const { stdout } = await runCommand('docker', [
      'compose',
      '--project-name', COMPOSE_PROJECT_NAME,
      '--env-file', ENV_FILE,
      '-f', COMPOSE_FILE,
      '--profile', 'development',
      'ps', '--format', 'json'
    ]);
    
    const lines = stdout.trim().split('\n').filter(l => l);
    const containers = lines.map(l => JSON.parse(l));
    
    console.log('\n' + colorize(colors.bright, '📦 Container Status:'));
    console.log('─'.repeat(80));
    
    for (const container of containers) {
      const health = container.Health || 'unknown';
      const statusColor = container.State === 'running' ? colors.green : colors.red;
      const healthColor = health === 'healthy' ? colors.green : health === 'unhealthy' ? colors.red : colors.yellow;
      
      console.log(
        colorize(statusColor, `  ${container.Name.padEnd(40)}`) +
        `  ${colorize(statusColor, container.State.padEnd(10))}` +
        `  ${colorize(healthColor, health)}`
      );
    }
    
    console.log('─'.repeat(80));
    
    // Check volumes
    const { stdout: volumesOut } = await runCommand('docker', ['volume', 'ls', '--filter', `name=rooxel_main_api_development`, '--format', 'json']);
    const volumeLines = volumesOut.trim().split('\n').filter(l => l);
    
    if (volumeLines.length > 0) {
      console.log('\n' + colorize(colors.bright, '💾 Named Volumes:'));
      for (const line of volumeLines) {
        const vol = JSON.parse(line);
        console.log(`  ${vol.Name}`);
      }
    }
    
    // Network info
    console.log('\n' + colorize(colors.bright, '🌐 Network:'));
    console.log(`  ${NETWORK_NAME} (bridge)`);
    
    // Useful commands
    console.log('\n' + colorize(colors.bright, '🔧 Useful Commands:'));
    console.log(colorize(colors.gray, '  View logs:'));
    console.log(`    docker compose -p ${COMPOSE_PROJECT_NAME} --env-file ${ENV_FILE} -f ${COMPOSE_FILE} --profile development logs -f`);
    console.log(colorize(colors.gray, '  View specific service logs:'));
    console.log(`    docker compose -p ${COMPOSE_PROJECT_NAME} --env-file ${ENV_FILE} -f ${COMPOSE_FILE} --profile development logs -f postgres-dev`);
    console.log(`    docker compose -p ${COMPOSE_PROJECT_NAME} --env-file ${ENV_FILE} -f ${COMPOSE_FILE} --profile development logs -f redis-dev`);
    console.log(`    docker compose -p ${COMPOSE_PROJECT_NAME} --env-file ${ENV_FILE} -f ${COMPOSE_FILE} --profile development logs -f mailhog-dev`);
    console.log(`    docker compose -p ${COMPOSE_PROJECT_NAME} --env-file ${ENV_FILE} -f ${COMPOSE_FILE} --profile development logs -f minio-dev`);
    console.log(colorize(colors.gray, '  Stop environment (preserves volumes):'));
    console.log(`    docker compose -p ${COMPOSE_PROJECT_NAME} --env-file ${ENV_FILE} -f ${COMPOSE_FILE} --profile development stop`);
    console.log(colorize(colors.gray, '  Restart a service:'));
    console.log(`    docker compose -p ${COMPOSE_PROJECT_NAME} --env-file ${ENV_FILE} -f ${COMPOSE_FILE} --profile development restart postgres-dev`);
    console.log(`    docker compose -p ${COMPOSE_PROJECT_NAME} --env-file ${ENV_FILE} -f ${COMPOSE_FILE} --profile development restart redis-dev`);
    console.log(colorize(colors.gray, '  Start Main API on host (separate terminal):'));
    console.log(`    npm run start:dev`);
    
    // API URLs
    console.log('\n' + colorize(colors.bright, '🔗 API Endpoints:'));
    console.log('  ROOXEL Main API:     http://localhost:5001 (run: npm run start:dev)');
    console.log('  Health Check:        http://localhost:5001/health');
    console.log('  API Docs:            http://localhost:5001/api/docs');
    console.log('  OIDC Discovery:      http://localhost:5001/.well-known/openid-configuration');
    console.log('  JWKS:                http://localhost:5001/auth/jwks');
    console.log('  MailHog Web UI:      http://localhost:8025');
    console.log('  MinIO Console:       http://localhost:9001');
    
    console.log('\n' + colorize(colors.green, '✅ Development environment is ready!'));
    
  } catch (error) {
    logWarn(`Could not fetch detailed status: ${error.message}`);
    logInfo('Run `docker compose ps` to check container status manually');
  }
}

// ─── Main ────────────────────────────────────────────────────────────────

async function main() {
  console.log(colorize(colors.bright, '\n╔══════════════════════════════════════════════════════════════╗'));
  console.log(colorize(colors.bright, '║  ROOXEL Main API — Development Launcher                        ║'));
  console.log(colorize(colors.bright, '╚══════════════════════════════════════════════════════════════╝\n'));

  const startTime = Date.now();

  try {
    await step1_ResolveProjectRoot();
    await step2_VerifyDockerCLI();
    await step3_VerifyDockerDaemon();
    await step4_VerifyCompose();
    await step5_ValidateEnvFile();
    await step6_VerifyNetwork();
    await step7_StartEnvironment();
    await step8_ReportStatus();
  } catch (error) {
    logError(`Launcher failed: ${error.message}`);
    process.exit(1);
  }

  const duration = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(colorize(colors.gray, `\nCompleted in ${duration}s\n`));
}

main();