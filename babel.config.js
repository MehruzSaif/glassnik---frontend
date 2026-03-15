module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      'react-native-reanimated/plugin',
      [
        'module-resolver',
        {
          root: ['.'],
          alias: {
            '@': '.',
            '@/components': './src/components',
            '@/screens': './src/screens',
            '@/store': './src/store',
            '@/services': './src/services',
            '@/types': './src/types',
            '@/theme': './src/theme',
            '@/hooks': './src/hooks',
            '@/utils': './src/utils',
          },
        },
      ],
    ],
  };
};
