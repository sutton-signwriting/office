import adapter from '@sveltejs/adapter-static';

const output = process.env.OFFICE_TEST ? 'work/test-build' : 'build';

export default {
  kit: {
    adapter: adapter({ pages: output, assets: output })
  }
};
