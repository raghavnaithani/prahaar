module.exports = function (api) {
  api.cache(true)
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        'module-resolver',
        {
          root: ['./'],
          alias: {
            '@': './',
            '@src': './src',
            '@screens': './src/screens',
            '@store': './src/store',
            '@mocks': './src/mocks',
            '@types': './src/types',
            '@components': './src/components',
            '@services': './src/services',
            '@hooks': './hooks',
            '@lib': './lib'
          },
        },
      ],
    ],
  }
}
