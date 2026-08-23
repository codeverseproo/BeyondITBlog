import { execSync } from 'child_process';

console.log('🚀 Starting Performance Analysis...');

try {
    // 1. Bundle Analysis
    console.log('\n📦 Running Bundle Analysis...');
    console.log('   (This will open visual reports in your browser)');
    execSync('cross-env ANALYZE=true npm run build -- --webpack', { stdio: 'inherit' });

    // 2. Lighthouse CI
    console.log('\n💡 Running Lighthouse CI...');
    execSync('npm run perf:lhci', { stdio: 'inherit' });

    console.log('\n✅ Analysis Complete!');
} catch (error) {
    console.error('\n❌ Analysis Failed:', error.message);
    process.exit(1);
}
