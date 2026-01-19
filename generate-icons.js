const fs = require('fs');
const zlib = require('zlib');

function createPNG(size) {
  // Create image data (RGBA)
  const pixels = [];
  const centerX = size / 2;
  const centerY = size / 2;
  const radius = size / 2;

  for (let y = 0; y < size; y++) {
    const row = [0]; // Filter byte (none)
    for (let x = 0; x < size; x++) {
      const dx = x - centerX + 0.5;
      const dy = y - centerY + 0.5;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist <= radius) {
        // Inside circle - Twitter blue
        const r = 0x1d, g = 0x9b, b = 0xf0, a = 255;

        // Draw diagonal red line (slash)
        const lineWidth = size * 0.08;
        const distToLine = Math.abs(dx + dy) / Math.sqrt(2);
        const onLine = distToLine < lineWidth && dx > -radius * 0.7 && dx < radius * 0.7;

        // Draw video icon shape
        const inVideoRect = x >= size * 0.18 && x <= size * 0.62 &&
                           y >= size * 0.28 && y <= size * 0.72;
        const inPlayTriangle = x >= size * 0.68 && x <= size * 0.82 &&
                               y >= size * 0.35 && y <= size * 0.65 &&
                               (x - size * 0.68) >= Math.abs(y - size * 0.5) * 0.7;

        if (onLine) {
          // Red slash
          row.push(0xff, 0x44, 0x44, 255);
        } else if (inVideoRect || inPlayTriangle) {
          // White video icon
          row.push(255, 255, 255, 255);
        } else {
          // Blue background
          row.push(r, g, b, a);
        }
      } else {
        // Outside circle - transparent
        row.push(0, 0, 0, 0);
      }
    }
    pixels.push(Buffer.from(row));
  }

  const rawData = Buffer.concat(pixels);
  const compressed = zlib.deflateSync(rawData, { level: 9 });

  // Build PNG file
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  function createChunk(type, data) {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const typeBuffer = Buffer.from(type);
    const crcData = Buffer.concat([typeBuffer, data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(crcData) >>> 0);
    return Buffer.concat([length, typeBuffer, data, crc]);
  }

  // IHDR chunk
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);  // width
  ihdr.writeUInt32BE(size, 4);  // height
  ihdr.writeUInt8(8, 8);        // bit depth
  ihdr.writeUInt8(6, 9);        // color type (RGBA)
  ihdr.writeUInt8(0, 10);       // compression
  ihdr.writeUInt8(0, 11);       // filter
  ihdr.writeUInt8(0, 12);       // interlace

  // IDAT chunk
  const idat = compressed;

  // IEND chunk
  const iend = Buffer.alloc(0);

  return Buffer.concat([
    signature,
    createChunk('IHDR', ihdr),
    createChunk('IDAT', idat),
    createChunk('IEND', iend)
  ]);
}

// CRC32 implementation
function crc32(buf) {
  let crc = 0xffffffff;
  const table = [];
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c;
  }
  for (let i = 0; i < buf.length; i++) {
    crc = table[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return crc ^ 0xffffffff;
}

// Generate icons
const sizes = [16, 48, 128];
const iconDir = __dirname + '/icons';

sizes.forEach(size => {
  const png = createPNG(size);
  const filename = `${iconDir}/icon${size}.png`;
  fs.writeFileSync(filename, png);
  console.log(`Created ${filename}`);
});

console.log('Done! Icons generated successfully.');
