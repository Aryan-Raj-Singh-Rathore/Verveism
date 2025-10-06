// Copy-Paste Auth Sync Script
// Run this in browser console to copy auth from one app to another

// STEP 1: Run this in the app where you're LOGGED IN
function copyAuth() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (!token) {
        console.log('❌ No auth token found. Please login first!');
        return;
    }
    
    const authData = {
        token: token,
        user: user
    };
    
    console.log('✅ Auth data copied!');
    console.log('📋 Copy this and paste in the other app:');
    console.log('---START---');
    console.log(JSON.stringify(authData));
    console.log('---END---');
    
    return authData;
}

// STEP 2: Run this in the app where you want to LOGIN
function pasteAuth(authDataString) {
    try {
        const authData = JSON.parse(authDataString);
        
        if (!authData.token) {
            console.log('❌ Invalid auth data');
            return;
        }
        
        localStorage.setItem('token', authData.token);
        if (authData.user) {
            localStorage.setItem('user', authData.user);
        }
        
        console.log('✅ Auth data pasted! Refresh the page.');
        console.log('🔄 Refreshing in 2 seconds...');
        
        setTimeout(() => {
            window.location.reload();
        }, 2000);
    } catch (e) {
        console.log('❌ Error:', e.message);
    }
}

// Instructions
console.log('=== AUTH SYNC SCRIPT ===');
console.log('');
console.log('To copy auth FROM this app:');
console.log('  copyAuth()');
console.log('');
console.log('To paste auth TO this app:');
console.log('  pasteAuth("paste-the-json-here")');
console.log('');
console.log('========================');
