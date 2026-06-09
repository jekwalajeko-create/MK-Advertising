// Prints a snippet to run in the browser console during Vite dev to apply the local seed.
console.log('\nRun this snippet in the browser console while the dev server is running:\n');
console.log("(async ()=>{ const m = await import('/src/seed.ts'); m.applySeed(); })();\n");
console.log('This will populate localStorage with demo users, settings and projects.');
