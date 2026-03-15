#!/usr/bin/env node
// This script creates placeholder PNG assets if they don't exist
// Run once: node create-assets.js
const fs = require('fs');
const path = require('path');

const assetsDir = path.join(__dirname, 'assets');
if (!fs.existsSync(assetsDir)) fs.mkdirSync(assetsDir, { recursive: true });

// Create minimal valid 1x1 transparent PNG
const minimalPng = Buffer.from(
  '89504e470d0a1a0a0000000d494844520000000100000001080200000090' +
  '77533800000000c494441540789c626001000000020001e221bc330000000' +
  '0000049454e44ae426082',
  'hex'
);

['icon.png', 'splash.png', 'adaptive-icon.png', 'favicon.png'].forEach((name) => {
  const filePath = path.join(assetsDir, name);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, minimalPng);
    console.log(`Created ${name}`);
  }
});
console.log('Assets ready!');
