const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.resolver.alias = {
  '@': __dirname,
  '@/components': `${__dirname}/src/components`,
  '@/screens': `${__dirname}/src/screens`,
  '@/store': `${__dirname}/src/store`,
  '@/services': `${__dirname}/src/services`,
  '@/types': `${__dirname}/src/types`,
  '@/theme': `${__dirname}/src/theme`,
  '@/hooks': `${__dirname}/src/hooks`,
  '@/utils': `${__dirname}/src/utils`,
};

module.exports = config;
