import { createServer } from 'node:http';
import sirv from 'sirv';

const testing = process.argv.includes('--test');
const port = testing ? 17045 : 7045;
const hosts = ['127.0.0.1'];
if (!testing && process.env.OFFICE_LAN_IP) hosts.push(process.env.OFFICE_LAN_IP);

for (const host of hosts) {
  const serve = sirv(testing ? 'work/test-build' : 'build', { dev: true });
  createServer((request, response) => serve(request, response)).listen(port, host, () => {
    console.log(`Serving http://${host}:${port}/`);
  });
}
