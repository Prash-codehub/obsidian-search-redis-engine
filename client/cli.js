const net = require('net');

const client = net.createConnection({ port: 6380 }, () => {
  console.log('Connected to Redis server on port 6380');
  console.log('Type commands: SET key value, GET key, DEL key, KEYS *, SUBSCRIBE channel, PUBLISH channel message');
  console.log('---');

  process.stdin.on('data', (data) => {
    client.write(data.toString());
  });
});

client.on('data', (data) => {
  console.log('Response:', data.toString().trim());
});

client.on('end', () => {
  console.log('Disconnected from server');
});

client.on('error', (err) => {
  console.error('Connection error:', err.message);
  process.exit(1);
});
