import { readFile } from 'node:fs';
import { createServer } from 'node:http';
import sirv from 'sirv';

const testing = process.argv.includes('--test');
const port = testing ? 17045 : 7045;
const hosts = ['127.0.0.1'];
if (!testing && process.env.OFFICE_LAN_IP) hosts.push(process.env.OFFICE_LAN_IP);

const directory = testing ? 'work/test-build' : 'build';

for (const host of hosts) {
  const serve = sirv(directory, {
    dev: true,
    onNoMatch(_request, response) {
      readFile(`${directory}/404.html`, (error, document) => {
        response.writeHead(error ? 503 : 404, { 'Content-Type': 'text/html; charset=utf-8' });
        response.end(error ? 'Build unavailable' : document);
      });
    }
  });
  createServer((request, response) => serve(request, response)).listen(port, host, () => {
    console.log(`Serving http://${host}:${port}/`);
  });
}
