import adapter from '@sveltejs/adapter-static';

const output = process.env.OFFICE_TEST ? 'work/test-build' : 'build';

export default {
  kit: {
    paths: { relative: false },
    adapter: adapter({ pages: output, assets: output })
  }
};
