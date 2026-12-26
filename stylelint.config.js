export default {
  rules: {
    'color-no-invalid-hex': true,
    'declaration-block-no-duplicate-properties': [true, {ignore: ['consecutive-duplicates-with-different-values']}],
    'property-no-unknown': [true, {checkPrefixed: false}],
    'unit-no-unknown': true,
  },
};
