import { spawn } from 'node:child_process';
import { createPreview } from './server.mjs';

const arg = process.argv.indexOf('--port');
const port = Number(arg === -1 ? process.env.PORT || 4173 : process.argv[arg + 1]);
if (!Number.isInteger(port) || port < 0 || port > 65535) {
  throw new Error('Pass a valid port, for example npm run dev -- --port 4174');
}
const server = await createPreview();
server.on('error', error => {
  if (error.code === 'EADDRINUSE' && port !== 0) {
    server.listen(0, '127.0.0.1');
    return;
  }
  console.error(error.message);
  process.exitCode = 1;
});
server.once('listening', () => {
  const address = 'http://127.0.0.1:' + server.address().port + '/';
  console.log('Open ' + address + ' to preview your portfolio.');
  console.log('Keep this window open. Press Ctrl+C to stop the preview.');
  if (process.platform === 'win32' && process.argv.includes('--open')) {
    const browser = spawn('explorer.exe', [address], { stdio: 'ignore' });
    browser.on('error', () => console.log('Open the link above in your browser.'));
    browser.unref();
  }
});
server.listen(port, '127.0.0.1');
