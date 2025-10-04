
// Import the Firebase Admin SDK
const admin = require('firebase-admin');

// Initialize the Firebase Admin SDK.
// In the Firebase Studio environment, this automatically finds the project credentials.
try {
  admin.initializeApp();
  console.log("Firebase Admin SDK initialized successfully.");
} catch (error) {
  console.error("Error initializing Firebase Admin SDK:", error);
  process.exit(1); // Exit if initialization fails
}

// The UID of the user to make a superadmin.
const uid = 'f6HHWAwCDuSvrwVnLJZZW1ONFL72';

// The claim to set.
const claims = { role: 'superadmin' };

// Set the custom claim for the user.
admin.auth().setCustomUserClaims(uid, claims)
  .then(() => {
    console.log(`\n✅ Successfully set 'superadmin' role for user ${uid}.`);
    // Verify the claim was set
    return admin.auth().getUser(uid);
  })
  .then((userRecord) => {
    console.log('\nVerifying claims for user:');
    console.log(JSON.stringify(userRecord.customClaims, null, 2));
    console.log('\nMission accomplished. You are now the superadmin. Please log out and log back into the application to see the changes.');
    process.exit(0); // Success
  })
  .catch((error) => {
    console.error('\n❌ Error setting custom claims:', error);
    process.exit(1); // Failure
  });

