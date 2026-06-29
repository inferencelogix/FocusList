const mongoose = require('mongoose');
const dns = require('dns');
const { promisify } = require('util');

const resolveSrv = promisify(dns.resolveSrv);

const resolveSrvWithGoogle = (hostname) => {
  return new Promise((resolve, reject) => {
    const Resolver = new dns.Resolver();
    Resolver.setServers(['8.8.8.8', '8.8.4.4']);
    Resolver.resolveSrv(`_mongodb._tcp.${hostname}`, (err, records) => {
      if (err) reject(err);
      else resolve(records);
    });
  });
};

const connectDB = async () => {
  try {
    let uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/FocusList';

    if (uri.startsWith('mongodb+srv://')) {
      const match = uri.match(/^mongodb\+srv:\/\/(.+?)@(.+?)\/(.+?)(\?.*)?$/);
      if (match) {
        const [, creds, hostname, dbName, query] = match;
        try {
          const records = await resolveSrv(`_mongodb._tcp.${hostname}`);
          const hosts = records.map(r => `${r.name}:${r.port}`).join(',');
          const baseQuery = 'ssl=true&authSource=admin&retryWrites=true&w=majority';
          uri = `mongodb://${creds}@${hosts}/${dbName}?${baseQuery}`;
          console.log('Resolved Atlas SRV via system DNS');
        } catch {
          console.warn('System DNS SRV lookup failed, trying Google DNS...');
          const records = await resolveSrvWithGoogle(hostname);
          const hosts = records.map(r => `${r.name}:${r.port}`).join(',');
          const baseQuery = 'ssl=true&authSource=admin&retryWrites=true&w=majority';
          uri = `mongodb://${creds}@${hosts}/${dbName}?${baseQuery}`;
          console.log('Resolved Atlas SRV via Google DNS');
        }
      }
    }

    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error(`MongoDB connection error: ${err.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
