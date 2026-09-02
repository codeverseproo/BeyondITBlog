// pnpm overrides for security vulnerabilities
module.exports = {
  hooks: {
    readPackage(pkg) {
      // dompurify - fixed in 3.4.13+
      if (pkg.dependencies?.dompurify) {
        pkg.dependencies.dompurify = '>=3.4.13';
      }
      if (pkg.devDependencies?.dompurify) {
        pkg.devDependencies.dompurify = '>=3.4.13';
      }
      // esbuild - fixed in 0.25.0+
      if (pkg.dependencies?.esbuild) {
        pkg.dependencies.esbuild = '>=0.25.0';
      }
      if (pkg.devDependencies?.esbuild) {
        pkg.devDependencies.esbuild = '>=0.25.0';
      }
      // serialize-javascript - fixed in 7.0.5+
      if (pkg.dependencies?.['serialize-javascript']) {
        pkg.dependencies['serialize-javascript'] = '>=7.0.5';
      }
      if (pkg.devDependencies?.['serialize-javascript']) {
        pkg.devDependencies['serialize-javascript'] = '>=7.0.5';
      }
      // sharp - fixed in 0.35.0+
      if (pkg.dependencies?.sharp) {
        pkg.dependencies.sharp = '>=0.35.0';
      }
      if (pkg.devDependencies?.sharp) {
        pkg.devDependencies.sharp = '>=0.35.0';
      }
      return pkg;
    }
  }
};
